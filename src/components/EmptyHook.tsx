import type { ReactNode } from "react";
import type { ToolKind } from "@/lib/types";
import { Tool } from "./Tool";

/** Full-page message beside a bare silhouette: used for 404s and errors. */
export function EmptyHook({ kind, title, children }: { kind: ToolKind; title: string; children: ReactNode }) {
  return (
    <div className="board on-board flex flex-1 items-center">
      <div className="wrap grid items-center gap-10 py-14 md:grid-cols-2">
        <div className="flex flex-col items-center">
          <Tool kind={kind} present={false} hung className="mt-8 w-full max-w-[min(360px,60vw)]" />
        </div>
        <div className="flex flex-col items-start gap-5 bg-board">
          <h1 className="text-[clamp(2.2rem,5vw,4rem)]">{title}</h1>
          {children}
        </div>
      </div>
    </div>
  );
}
