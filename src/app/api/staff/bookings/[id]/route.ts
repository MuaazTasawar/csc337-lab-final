import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ApiError, api } from "@/lib/api";
import { handle, requireUser } from "@/lib/server";
import type { Booking } from "@/lib/types";

const input = z.object({ status: z.enum(["confirmed", "completed", "cancelled"]) });

export const PATCH = (req: Request, { params }: { params: Promise<{ id: string }> }) =>
  handle(req, async ({ correlationId, log }) => {
    const { accessToken: token } = await requireUser("staff");
    const { id } = await params;
    const body = input.safeParse(await req.json().catch(() => null));
    if (!body.success) throw new ApiError(422, "Unknown loan status.");

    const path = `/bookings/${encodeURIComponent(id)}/status`;
    const updated = await api<{ data: Booking }>(path, { method: "PATCH", body: body.data, token, correlationId });
    log.info({ bookingId: updated.data.id, status: updated.data.status }, "booking status changed");
    revalidatePath(`/resources/${updated.data.resourceId}`);
    return Response.json(updated);
  });
