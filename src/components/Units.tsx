import type { ToolKind } from "@/lib/types";
import { Tool } from "./Tool";

export const stockText = (available: number, total: number) =>
  available === 0 ? "All units are out on loan" : `${available} of ${total} available`;

type Props = { kind: ToolKind; available: number; total: number; asking?: number; size?: string };

/** One drawing per unit owned. Units on loan show as bare silhouettes; `asking` marks the ones you would take. */
export function Units({ kind, available, total, asking = 0, size = "w-7" }: Props) {
  return (
    <div className="flex flex-wrap gap-1" role="img" aria-label={stockText(available, total)}>
      {Array.from({ length: total }, (_, i) => {
        const taking = i < available && i >= available - asking;
        return (
          <span key={i} className={`${size} rounded p-0.5 transition-colors ${taking ? "bg-white ring-2 ring-black" : ""}`}>
            <Tool kind={kind} present={i < available} />
          </span>
        );
      })}
    </div>
  );
}
