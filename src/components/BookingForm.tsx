"use client";

import { type FormEvent, useState } from "react";
import { type RequestError, useCreateBooking } from "@/lib/queries";
import { type Resource, bookingInput } from "@/lib/types";
import { Units, stockText } from "./Units";

type Errors = { resourceId?: string; quantity?: string };

export function BookingForm({ resources, initialResourceId = "" }: { resources: Resource[]; initialResourceId?: string }) {
  const [resourceId, setResourceId] = useState(initialResourceId);
  const [quantity, setQuantity] = useState("1");
  const [errors, setErrors] = useState<Errors>({});
  const create = useCreateBooking();
  const chosen = resources.find((r) => String(r.id) === resourceId);
  const asking = Math.max(0, Math.floor(Number(quantity)) || 0);

  function submit(e: FormEvent) {
    e.preventDefault();
    const input = bookingInput.safeParse({
      resourceId: chosen?.id,
      quantity: quantity.trim() === "" ? undefined : Number(quantity),
    });
    if (!input.success) {
      const found: Errors = {};
      for (const { path, message } of input.error.issues) found[path[0] as keyof Errors] ??= message;
      setErrors(found);
      create.reset();
      return;
    }
    setErrors({});
    // Asking for more than the stock is allowed through: the API owns that rule and answers 409.
    create.mutate(input.data, { onSuccess: () => setQuantity("1") });
  }

  const step = (by: number) => setQuantity(String(Math.max(1, asking + by)));
  const failure = create.error as RequestError | null;

  return (
    <form onSubmit={submit} noValidate aria-labelledby="borrow" className="flex flex-col gap-5">
      <h2 id="borrow" className="text-2xl">Borrow equipment</h2>

      <div className="flex flex-col gap-2">
        <label htmlFor="resource" className="font-semibold">Equipment</label>
        <select id="resource" className="field" value={resourceId} onChange={(e) => { setResourceId(e.target.value); create.reset(); }}
          aria-invalid={!!errors.resourceId} aria-describedby={errors.resourceId ? "resource-error" : undefined}>
          <option value="">Choose equipment</option>
          {resources.map((r) => (
            <option key={r.id} value={r.id}>{r.name} ({stockText(r.availableQuantity, r.totalQuantity)})</option>
          ))}
        </select>
        {errors.resourceId && <p id="resource-error" role="alert" className="font-semibold text-alert">{errors.resourceId}</p>}
      </div>

      {chosen && (
        <div className="rounded-lg bg-board p-4 text-black">
          <p className="mb-2.5 font-semibold">{stockText(chosen.availableQuantity, chosen.totalQuantity)}</p>
          <Units kind={chosen.kind} available={chosen.availableQuantity} total={chosen.totalQuantity} asking={asking} size="w-11" />
        </div>
      )}

      <div className="flex flex-col gap-2">
        <label htmlFor="quantity" className="font-semibold">Units</label>
        <div className="flex gap-2">
          <button type="button" aria-label="One fewer" onClick={() => step(-1)} className="btn btn-line px-5 text-xl">&minus;</button>
          <input id="quantity" type="number" inputMode="numeric" min={1} className="field text-center font-semibold" value={quantity} onChange={(e) => setQuantity(e.target.value)}
            aria-invalid={!!errors.quantity} aria-describedby={errors.quantity ? "quantity-error" : undefined} />
          <button type="button" aria-label="One more" onClick={() => step(1)} className="btn btn-line px-5 text-xl">+</button>
        </div>
        {errors.quantity && <p id="quantity-error" role="alert" className="font-semibold text-alert">{errors.quantity}</p>}
      </div>

      <button className="btn text-lg" disabled={create.isPending}>{create.isPending ? "Sending" : "Request loan"}</button>

      {failure && (
        <div role="alert" className="rounded-lg border-2 border-alert bg-alert-soft p-4">
          <p className="text-lg font-bold text-alert">{failure.status === 409 ? "Your loan was not made" : "That did not work"}</p>
          <p className="mt-1">{failure.message}</p>
          {failure.status === 401 && <a href="/login?callbackUrl=/dashboard" className="mt-2 inline-block font-semibold underline">Sign in again</a>}
        </div>
      )}
      <p role="status" className="font-semibold empty:hidden">{create.isSuccess ? "Loan requested. Staff will confirm it." : ""}</p>
    </form>
  );
}
