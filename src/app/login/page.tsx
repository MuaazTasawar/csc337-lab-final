import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/LoginForm";
import { Tool } from "@/components/Tool";
import type { ToolKind } from "@/lib/types";

export const metadata: Metadata = { title: "Sign in" };

const KINDS: ToolKind[] = ["generator", "calipers", "raspberry", "logic", "oscilloscope", "soldering", "multimeter", "power", "microscope"];

// SSG: the page is the same for everyone. The form itself is a Client Component.
export default function LoginPage() {
  return (
    <div className="grid flex-1 lg:grid-cols-2">
      <div className="board hidden items-center justify-center p-12 lg:flex">
        <div className="grid w-full max-w-lg grid-cols-3 gap-8">
          {KINDS.map((k) => <Tool key={k} kind={k} present={k !== "logic" && k !== "oscilloscope"} />)}
        </div>
      </div>
      <div className="mx-auto flex w-full max-w-md flex-col justify-center px-4 py-14">
        <Suspense><LoginForm /></Suspense>
      </div>
    </div>
  );
}
