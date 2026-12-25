import Link from "next/link";
import { EmptyHook } from "@/components/EmptyHook";

export default function ResourceNotFound() {
  return (
    <EmptyHook kind="oscilloscope" title="Nothing hangs on this hook">
      <p className="max-w-[40ch] text-xl">404: there is no equipment with this number. It may have been removed, or the link may be wrong.</p>
      <Link href="/resources" className="btn btn-board">See all equipment</Link>
    </EmptyHook>
  );
}
