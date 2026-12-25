// Next.js 16 renamed the `middleware.ts` convention to `proxy.ts`. This is the exam's "middleware".
import { type NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { CORRELATION_HEADER, logger } from "@/lib/logger";

// Only plain characters, so a caller cannot put anything odd into our logs or headers.
const VALID_ID = /^[\w.-]{1,100}$/;

export async function proxy(req: NextRequest) {
  const incoming = req.headers.get(CORRELATION_HEADER);
  const correlationId = incoming && VALID_ID.test(incoming) ? incoming : crypto.randomUUID();
  const { pathname, search } = req.nextUrl;
  logger.info({ correlationId, method: req.method, path: pathname }, "request received");

  const respond = (res: NextResponse) => {
    res.headers.set(CORRELATION_HEADER, correlationId);
    return res;
  };

  const isUnder = (base: string) => pathname === base || pathname.startsWith(`${base}/`);
  if (isUnder("/dashboard") || isUnder("/staff")) {
    const token = await getToken({ req });
    if (!token) {
      const login = new URL("/login", req.url);
      login.searchParams.set("callbackUrl", pathname + search);
      logger.info({ correlationId, path: pathname }, "redirected to login");
      return respond(NextResponse.redirect(login));
    }
    if (isUnder("/staff") && token.role !== "staff") {
      logger.warn({ correlationId, path: pathname, role: token.role }, "role not allowed");
      return respond(NextResponse.redirect(new URL("/dashboard?denied=staff", req.url)));
    }
  }

  const headers = new Headers(req.headers);
  headers.set(CORRELATION_HEADER, correlationId);
  return respond(NextResponse.next({ request: { headers } }));
}

export const config = { matcher: ["/((?!_next/|icon.svg).*)"] };
