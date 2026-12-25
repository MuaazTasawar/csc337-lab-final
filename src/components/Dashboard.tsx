"use client";

import Link from "next/link";
import { useMyBookings, useResources } from "@/lib/queries";
import { BookingForm } from "./BookingForm";
import { LoanTag } from "./LoanTag";
import { Tool } from "./Tool";

function Problem({ message, retry }: { message: string; retry: () => void }) {
  return (
    <div role="alert" className="rounded-lg border-2 border-alert bg-alert-soft p-5">
      <p>{message}</p>
      <button type="button" onClick={retry} className="btn btn-line mt-4">Try again</button>
    </div>
  );
}

const Loading = ({ label, rows }: { label: string; rows: number }) => (
  <div role="status" aria-label={label} className="flex flex-col gap-4">
    {Array.from({ length: rows }, (_, i) => <div key={i} className="tag shimmer h-24 bg-panel" />)}
  </div>
);

export function Dashboard({ initialResourceId }: { initialResourceId?: string }) {
  const bookings = useMyBookings();
  const resources = useResources();

  return (
    <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] lg:gap-16">
      <div className="lg:sticky lg:top-6">
        {resources.data ? <BookingForm resources={resources.data} initialResourceId={initialResourceId} />
          : resources.isError ? <Problem message={resources.error.message} retry={() => resources.refetch()} />
          : <Loading label="Loading equipment" rows={3} />}
      </div>

      <section aria-labelledby="loans">
        <h2 id="loans" className="mb-5 text-2xl">Your loans</h2>
        {bookings.data ? (
          bookings.data.length === 0 ? (
            <div className="board flex flex-col items-center gap-5 rounded-lg px-6 py-12 text-center">
              <Tool kind="multimeter" present={false} className="w-28" />
              <p className="bg-board text-lg font-semibold">You have not borrowed anything yet.</p>
              <Link href="/resources" className="btn btn-board">Browse equipment</Link>
            </div>
          ) : (
            <ul className="flex flex-col gap-4">
              {bookings.data.map((b) => <li key={b.id}><LoanTag booking={b} /></li>)}
            </ul>
          )
        ) : bookings.isError ? <Problem message={bookings.error.message} retry={() => bookings.refetch()} />
          : <Loading label="Loading your loans" rows={4} />}
      </section>
    </div>
  );
}
