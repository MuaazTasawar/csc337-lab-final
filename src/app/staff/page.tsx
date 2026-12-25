import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { StaffDesk } from "@/components/StaffDesk";
import { api } from "@/lib/api";
import { CORRELATION_HEADER } from "@/lib/logger";
import { currentUser } from "@/lib/server";
import type { Booking } from "@/lib/types";

export const metadata: Metadata = { title: "Staff desk" };

// SSR: every student's loans, so this must never be cached.
export const dynamic = "force-dynamic";

export default async function StaffPage() {
  // Second role check. proxy.ts already redirects non-staff, but this page must hold on its own.
  const user = await currentUser();
  if (!user) redirect("/login?callbackUrl=/staff");
  if (user.role !== "staff") redirect("/dashboard?denied=staff");

  const correlationId = (await headers()).get(CORRELATION_HEADER) ?? undefined;
  const { data } = await api<{ data: Booking[] }>("/bookings", { token: user.accessToken, correlationId });

  return (
    <div className="wrap flex-1 py-10 lg:py-14">
      <h1 className="mb-10 text-[clamp(2rem,4.5vw,3.5rem)]">Staff desk</h1>
      <StaffDesk initial={data} />
    </div>
  );
}
