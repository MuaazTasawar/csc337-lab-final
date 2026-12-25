import { listResources } from "@/lib/api";
import { handle } from "@/lib/server";

/** Everything on the board, for the loan form's equipment menu. */
export const GET = (req: Request) =>
  handle(req, async ({ correlationId }) => Response.json(await listResources({ limit: 50 }, { correlationId })));
