import { apiBaseUrl } from "@/lib/api";
import { CORRELATION_HEADER } from "@/lib/logger";
import { handle } from "@/lib/server";

export const dynamic = "force-dynamic";

export const GET = (req: Request) =>
  handle(req, async ({ correlationId, log }) => {
    const started = Date.now();
    const up = await Promise.resolve()
      .then(() =>
        fetch(`${apiBaseUrl()}/health`, {
          cache: "no-store",
          headers: { [CORRELATION_HEADER]: correlationId },
          signal: AbortSignal.timeout(5000),
        }),
      )
      .then((r) => r.ok, () => false);
    log[up ? "info" : "error"]({ dependency: "api", state: up ? "up" : "down", ms: Date.now() - started }, "dependency checked");

    return Response.json(
      {
        status: up ? "ok" : "degraded",
        uptime: Math.round(process.uptime()),
        timestamp: new Date().toISOString(),
        dependencies: { api: up ? "up" : "down" },
      },
      { status: up ? 200 : 503, headers: { "cache-control": "no-store" } },
    );
  });
