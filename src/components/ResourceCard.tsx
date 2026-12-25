import Link from "next/link";
import type { Resource } from "@/lib/types";
import { Tool } from "./Tool";
import { Units, stockText } from "./Units";

/** One hook on the board: the instrument, and its label plate underneath. */
export function ResourceCard({ resource: r }: { resource: Resource }) {
  const out = r.availableQuantity === 0;
  return (
    <article className="group relative flex h-full flex-col items-center">
      <Tool kind={r.kind} present={!out} hung className="hang mt-3 w-40 sm:w-48" />
      <div className="plate mt-5 flex w-full flex-1 flex-col gap-3 p-5">
        <div>
          <h2 className="text-xl">
            <Link href={`/resources/${r.id}`} className="after:absolute after:inset-0">{r.name}</Link>
          </h2>
          <p className="mt-1.5 text-[15px] text-[#5d594d]">{r.location}</p>
        </div>
        <div className="mt-auto flex flex-col gap-2 border-t-2 border-[#ece9df] pt-3">
          <p className={`font-semibold ${out ? "text-signal" : ""}`}>{stockText(r.availableQuantity, r.totalQuantity)}</p>
          <Units kind={r.kind} available={r.availableQuantity} total={r.totalQuantity} size="w-[26px]" />
        </div>
      </div>
    </article>
  );
}
