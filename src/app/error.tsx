"use client";

import { EmptyHook } from "@/components/EmptyHook";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <EmptyHook kind="power" title="The equipment service is not responding">
      <p className="max-w-[40ch] text-xl">Your loans are safe. Wait a minute, then try again.</p>
      <button type="button" onClick={() => { reset(); window.location.reload(); }} className="btn btn-board">Try again</button>
    </EmptyHook>
  );
}
