"use client";

import { useAllBookings, useChangeStatus } from "@/lib/queries";
import type { Booking, BookingStatus } from "@/lib/types";
import { LoanTag } from "./LoanTag";

type Action = { status: BookingStatus; label: string };
const CANCEL: Action = { status: "cancelled", label: "Cancel loan" };
const LANES: { title: string; empty: string; holds: BookingStatus[]; actions: Action[] }[] = [
  { title: "To approve", empty: "No requests waiting.", holds: ["pending"], actions: [{ status: "confirmed", label: "Confirm" }, CANCEL] },
  { title: "Out on loan", empty: "Nothing is out.", holds: ["confirmed"], actions: [{ status: "completed", label: "Mark returned" }, CANCEL] },
  { title: "Closed", empty: "No closed loans yet.", holds: ["completed", "cancelled"], actions: [] },
];

export function StaffDesk({ initial }: { initial: Booking[] }) {
  const { data, error } = useAllBookings(initial);
  const change = useChangeStatus();
  const problem = change.error ?? error;

  return (
    <>
      {problem && <p role="alert" className="mb-6 rounded-lg border-2 border-alert bg-alert-soft p-4 font-semibold">{problem.message}</p>}
      <div className="grid items-start gap-10 xl:grid-cols-3 xl:gap-6">
        {LANES.map(({ title, empty, holds, actions }) => {
          const loans = data.filter((b) => holds.includes(b.status));
          return (
            <section key={title} aria-label={title}>
              <h2 className="mb-4 flex items-center justify-between border-b-4 border-board pb-3 text-2xl">
                {title} <span className="tabular-nums">{loans.length}</span>
              </h2>
              {loans.length === 0 && <p className="py-3 text-muted">{empty}</p>}
              <ul className="flex flex-col gap-4">
                {loans.map((b) => (
                  <li key={b.id}>
                    <LoanTag booking={b} showUser>
                      {actions.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {actions.map((a, i) => (
                            <button key={a.status} type="button" disabled={change.isPending && change.variables.id === b.id}
                              onClick={() => change.mutate({ id: b.id, status: a.status })}
                              className={`btn min-h-11 px-4 text-[15px] ${i > 0 ? "btn-line" : ""}`}>
                              {a.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </LoanTag>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
