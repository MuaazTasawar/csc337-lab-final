"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Booking, BookingInput, BookingStatus, Page, Resource } from "./types";

/** Carries the API's own message and status to the component that shows it. */
export class RequestError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, init);
  } catch {
    throw new RequestError(0, "You seem to be offline. Check your connection and try again.");
  }
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new RequestError(res.status, body?.error?.message ?? "Something went wrong. Try again.");
  return body as T;
}
const send = <T,>(url: string, method: string, body: unknown) =>
  request<T>(url, { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

const MINE = ["bookings", "mine"];
const ALL = ["bookings", "all"];
const RESOURCES = ["resources"];

/** A loan the API has not confirmed yet carries a negative id. */
export const isSending = (b: Booking) => b.id < 0;

export const useResources = () =>
  useQuery({ queryKey: RESOURCES, queryFn: async () => (await request<Page<Resource>>("/api/resources")).data });

export const useMyBookings = () =>
  useQuery({ queryKey: MINE, queryFn: async () => (await request<{ data: Booking[] }>("/api/bookings")).data });

export const useAllBookings = (initialData: Booking[]) =>
  useQuery({
    queryKey: ALL,
    queryFn: async () => (await request<{ data: Booking[] }>("/api/staff/bookings")).data,
    initialData,
    refetchInterval: 15_000,
  });

export function useCreateBooking() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (input: BookingInput) => (await send<{ data: Booking }>("/api/bookings", "POST", input)).data,

    // 1. Show the loan before the server has answered.
    onMutate: async (input) => {
      await client.cancelQueries({ queryKey: MINE }); // a slow refetch must not overwrite it
      const previous = client.getQueryData<Booking[]>(MINE);
      const resource = client.getQueryData<Resource[]>(RESOURCES)?.find((r) => r.id === input.resourceId);
      const now = new Date().toISOString();
      const draft: Booking = {
        id: -Date.now(),
        resourceId: input.resourceId,
        resourceName: resource?.name ?? "Equipment",
        resourceKind: resource?.kind ?? "multimeter",
        userId: 0,
        userName: "",
        quantity: input.quantity,
        status: "pending",
        createdAt: now,
        updatedAt: now,
      };
      client.setQueryData<Booking[]>(MINE, (old = []) => [draft, ...old]);
      return { previous, draftId: draft.id };
    },
    // 2a. Refused (409, 422, offline): put the list back as it was.
    onError: (_err, _input, context) => {
      if (context) client.setQueryData(MINE, context.previous);
    },
    // 2b. Accepted: swap the draft for the real loan.
    onSuccess: (booking, _input, { draftId }) => {
      client.setQueryData<Booking[]>(MINE, (old = []) => old.map((b) => (b.id === draftId ? booking : b)));
    },
    // 3. Either way, make sure list and stock match the server.
    onSettled: () => Promise.all([
      client.invalidateQueries({ queryKey: MINE }),
      client.invalidateQueries({ queryKey: RESOURCES }),
    ]),
  });
}

export function useChangeStatus() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: BookingStatus }) =>
      send<{ data: Booking }>(`/api/staff/bookings/${id}`, "PATCH", { status }),
    onSettled: () => client.invalidateQueries({ queryKey: ALL }),
  });
}
