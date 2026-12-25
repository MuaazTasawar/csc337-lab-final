import type { ReactNode } from "react";
import { isSending } from "@/lib/queries";
import type { Booking, BookingStatus } from "@/lib/types";
import { Tool } from "./Tool";

const STATUS: Record<BookingStatus, { label: string; chip: string }> = {
  pending: { label: "Pending", chip: "bg-board text-black" },
  confirmed: { label: "Confirmed", chip: "bg-ink text-paper" },
  completed: { label: "Completed", chip: "text-ink ring-2 ring-inset ring-line" },
  cancelled: { label: "Cancelled", chip: "text-muted line-through ring-2 ring-inset ring-line" },
};

const when = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Karachi",
});

/** A loan, drawn as the paper tag that would hang in the tool's place. */
export function LoanTag({ booking: b, showUser, children }: { booking: Booking; showUser?: boolean; children?: ReactNode }) {
  const sending = isSending(b);
  const { label, chip } = STATUS[b.status];
  return (
    <article className={`tag bg-panel py-4 pl-12 pr-4 sm:pr-5 ${sending ? "tag-new" : ""}`} aria-busy={sending}>
      <span aria-hidden="true" className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-paper" />
      <div className="flex items-center gap-4">
        <span className="w-16 shrink-0 rounded-md bg-board p-1.5">
          <Tool kind={b.resourceKind} />
        </span>
        <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div>
            <h3 className="text-lg">{b.resourceName}</h3>
            <p className="mt-1 text-[15px] text-muted">
              {b.quantity} {b.quantity === 1 ? "unit" : "units"}
              {showUser && <>, {b.userName}</>}
              {!sending && (
                <>
                  , <time dateTime={b.createdAt}>{when.format(new Date(b.createdAt))}</time>
                </>
              )}
            </p>
          </div>
          <span
            className={`shrink-0 rounded-full px-3 py-1 text-sm font-semibold ${sending ? "shimmer text-ink ring-2 ring-inset ring-ink" : chip}`}
          >
            {sending ? "Sending" : label}
          </span>
        </div>
      </div>
      {children}
    </article>
  );
}
