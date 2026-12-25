import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Dashboard } from "@/components/Dashboard";
import { currentUser } from "@/lib/server";

export const metadata: Metadata = { title: "My loans" };

// SSR shell (who is this?) around a Client Component that owns the loan data.
export const dynamic = "force-dynamic";

export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const user = await currentUser();
  if (!user) redirect("/login?callbackUrl=/dashboard");
  const { resource, denied } = await searchParams;

  return (
    <div className="wrap flex-1 py-10 lg:py-14">
      {denied === "staff" && user.role !== "staff" && (
        <p role="alert" className="mb-8 rounded-lg border-2 border-alert bg-alert-soft p-4 font-semibold">
          The staff desk is only open to staff accounts, so we brought you here.
        </p>
      )}
      <h1 className="mb-10 text-[clamp(2rem,4.5vw,3.5rem)]">Hello, {user.name}</h1>
      {user.role === "student" ? (
        <Dashboard initialResourceId={typeof resource === "string" ? resource : undefined} />
      ) : (
        <div className="flex flex-col items-start gap-5">
          <p className="max-w-[50ch] text-xl">Only student accounts can borrow equipment. You can approve and close loans from the staff desk.</p>
          <Link href="/staff" className="btn">Open the staff desk</Link>
        </div>
      )}
    </div>
  );
}
