import Link from "next/link";
import { EmptyHook } from "@/components/EmptyHook";

export default function NotFound() {
  return (
    <EmptyHook kind="calipers" title="This page is not on the board">
      <p className="max-w-[40ch] text-xl">404: check the address, or start again from the equipment list.</p>
      <Link href="/resources" className="btn btn-board">See all equipment</Link>
    </EmptyHook>
  );
}
