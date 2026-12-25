import { api } from "@/lib/api";
import { handle, requireUser } from "@/lib/server";
import type { Booking } from "@/lib/types";

export const GET = (req: Request) =>
  handle(req, async ({ correlationId }) => {
    const { accessToken: token } = await requireUser("staff");
    return Response.json(await api<{ data: Booking[] }>("/bookings", { token, correlationId }));
  });
