import { revalidatePath } from "next/cache";
import { ApiError, api } from "@/lib/api";
import { handle, requireUser } from "@/lib/server";
import { type Booking, bookingInput } from "@/lib/types";

export const GET = (req: Request) =>
  handle(req, async ({ correlationId }) => {
    const { accessToken: token } = await requireUser("student");
    return Response.json(await api<{ data: Booking[] }>("/bookings/mine", { token, correlationId }));
  });

export const POST = (req: Request) =>
  handle(req, async ({ correlationId, log }) => {
    const { accessToken: token } = await requireUser("student");
    const input = bookingInput.safeParse(await req.json().catch(() => null));
    if (!input.success) throw new ApiError(422, input.error.issues[0].message);

    const created = await api<{ data: Booking }>("/bookings", { method: "POST", body: input.data, token, correlationId });
    log.info({ bookingId: created.data.id, resourceId: created.data.resourceId }, "booking created");
    revalidatePath(`/resources/${created.data.resourceId}`); // the stock on that ISR page just changed
    return Response.json(created, { status: 201 });
  });
