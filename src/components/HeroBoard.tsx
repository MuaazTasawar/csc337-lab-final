"use client";

import { useState } from "react";
import type { ToolKind } from "@/lib/types";
import { Tool } from "./Tool";

const HOOKS: { kind: ToolKind; name: string }[] = [
  { kind: "oscilloscope", name: "oscilloscope" },
  { kind: "multimeter", name: "multimeter" },
  { kind: "soldering", name: "soldering station" },
  { kind: "arduino", name: "Arduino kit" },
  { kind: "microscope", name: "microscope" },
  { kind: "power", name: "power supply" },
  { kind: "calipers", name: "calipers" },
  { kind: "printer", name: "3D printer" },
  { kind: "logic", name: "logic analyser" },
];

/** Illustration only: lifting a tool here does not create a loan. */
export function HeroBoard() {
  const [taken, setTaken] = useState<ToolKind[]>(["arduino"]);
  const toggle = (k: ToolKind) => setTaken((t) => (t.includes(k) ? t.filter((x) => x !== k) : [...t, k]));

  return (
    <div>
      <ul className="grid grid-cols-3 gap-x-4 gap-y-9 pt-3 sm:gap-x-8">
        {HOOKS.map(({ kind, name }, i) => {
          const gone = taken.includes(kind);
          return (
            <li key={kind} className="hang" style={{ animationDelay: `${i * 55}ms` }}>
              <button type="button" aria-pressed={gone} aria-label={`Take the ${name}`} onClick={() => toggle(kind)} className="group block w-full rounded-lg">
                <Tool kind={kind} present={!gone} hung className="w-full" />
              </button>
            </li>
          );
        })}
      </ul>
      <p className="plate mt-7 inline-block px-4 py-2 font-semibold" aria-live="polite">
        {HOOKS.length - taken.length} of {HOOKS.length} on the board. Tap a tool to take it or put it back.
      </p>
    </div>
  );
}
