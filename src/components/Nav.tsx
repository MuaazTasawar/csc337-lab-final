"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";

/** Reads the session in the browser, so the layout stays static and pages can be SSG or ISR. */
export function Nav() {
  const path = usePathname();
  const { data: session, status } = useSession();
  const links = [
    { href: "/resources", label: "Equipment" },
    session?.user.role === "staff" ? { href: "/staff", label: "Staff desk" } : { href: "/dashboard", label: "My loans" },
  ];

  return (
    <nav aria-label="Main" className="-mx-3 flex flex-wrap items-center gap-x-1 text-[15px] font-semibold sm:gap-x-2">
      {links.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={path.startsWith(href) ? "page" : undefined}
          className="flex min-h-11 items-center rounded-lg px-3 hover:bg-panel aria-[current=page]:bg-board aria-[current=page]:text-black"
        >
          {label}
        </Link>
      ))}
      {status === "authenticated" ? (
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/" })}
          title={`Signed in as ${session.user.name}`}
          className="min-h-11 rounded-lg px-3 hover:bg-panel"
        >
          Sign out
        </button>
      ) : (
        <Link href="/login" className={`flex min-h-11 items-center rounded-lg px-3 hover:bg-panel ${status === "loading" ? "invisible" : ""}`}>
          Sign in
        </Link>
      )}
    </nav>
  );
}
