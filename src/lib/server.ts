import "server-only";
import type { NextRequest } from "next/server";
import { cookies, headers } from "next/headers";
import { getToken } from "next-auth/jwt";
import type { Logger } from "pino";
import { ApiError } from "./api";
import { CORRELATION_HEADER, logger } from "./logger";
import type { Role } from "./types";

/** The signed-in user, read from the encrypted session cookie. Server only: it holds the access token. */
export async function currentUser() {
  const [h, c] = [await headers(), await cookies()];
  return getToken({
    req: {
      headers: Object.fromEntries(h),
      cookies: Object.fromEntries(c.getAll().map(({ name, value }) => [name, value])),
    } as unknown as NextRequest,
  });
}

/** Checks login and role on the server. Never trusts that the proxy already did it. */
export async function requireUser(role: Role) {
  const user = await currentUser();
  if (!user) throw new ApiError(401, "Sign in to continue.");
  if (user.role !== role) throw new ApiError(403, `Only ${role === "staff" ? "staff" : "students"} can do this.`);
  return user;
}

type Context = { correlationId: string; log: Logger };

/** Wraps a Route Handler: one correlation ID, one closing log line, one error shape. */
export async function handle(req: Request, run: (ctx: Context) => Promise<Response>): Promise<Response> {
  const started = Date.now();
  const correlationId = req.headers.get(CORRELATION_HEADER) ?? crypto.randomUUID();
  const log = logger.child({ correlationId, method: req.method, path: new URL(req.url).pathname });
  let res: Response;
  try {
    res = await run({ correlationId, log });
  } catch (err) {
    if (err instanceof ApiError) {
      res = Response.json({ error: { message: err.message } }, { status: err.status });
    } else {
      log.error({ err }, "unexpected error");
      res = Response.json({ error: { message: "Something went wrong on our side." } }, { status: 500 });
    }
  }
  log.info({ status: res.status, ms: Date.now() - started }, "request completed");
  return res;
}
