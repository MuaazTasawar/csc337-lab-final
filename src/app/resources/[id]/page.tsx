import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Tool } from "@/components/Tool";
import { Units, stockText } from "@/components/Units";
import { ApiError, api, listResources } from "@/lib/api";
import type { Resource } from "@/lib/types";

// ISR: served from cache, rebuilt at most once a minute. Making or closing a loan also
// refreshes the page at once (revalidatePath in the booking Route Handlers).
export const revalidate = 60;

export async function generateStaticParams() {
  try {
    const { data } = await listResources({ limit: 50 }, { revalidate });
    return data.map((r) => ({ id: String(r.id) }));
  } catch {
    return []; // API down during the build: pages are built on first visit instead
  }
}

const getResource = cache(async (id: string) => {
  if (!/^\d{1,9}$/.test(id)) notFound();
  try {
    return (await api<{ data: Resource }>(`/resources/${id}`, { revalidate })).data;
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  }
});

export async function generateMetadata({ params }: PageProps<"/resources/[id]">): Promise<Metadata> {
  const r = await getResource((await params).id);
  return { title: r.name, description: r.description };
}

export default async function ResourcePage({ params }: PageProps<"/resources/[id]">) {
  const r = await getResource((await params).id);
  const out = r.availableQuantity === 0;

  return (
    <div className="grid flex-1 lg:grid-cols-2">
      <div className="board group flex flex-col items-center justify-center px-6 py-14">
        <Tool kind={r.kind} present={!out} hung className="hang mt-8 w-full max-w-[min(420px,70vw)]" />
      </div>

      <div className="flex max-w-2xl flex-col items-start gap-7 px-[clamp(16px,4vw,64px)] py-12 lg:py-16">
        <Link href="/resources" className="flex min-h-11 items-center font-semibold underline decoration-board decoration-4 underline-offset-4">All equipment</Link>
        <div>
          <h1 className="text-[clamp(2.1rem,4.4vw,3.5rem)]">{r.name}</h1>
          <p className="mt-4 text-lg leading-relaxed">{r.description}</p>
        </div>
        <dl className="grid w-full grid-cols-[auto_1fr] gap-x-8 gap-y-3 border-y-2 border-line py-5">
          <dt className="text-muted">Collect from</dt><dd className="font-semibold">{r.location}</dd>
          <dt className="text-muted">Type</dt><dd className="font-semibold">{r.category}</dd>
          <dt className="text-muted">Details</dt>
          <dd><ul className="font-semibold">{r.specs.map((s) => <li key={s}>{s}</li>)}</ul></dd>
        </dl>
        <div className="w-full rounded-lg bg-board p-5 text-black">
          <p className="mb-3 text-xl font-bold">{stockText(r.availableQuantity, r.totalQuantity)}</p>
          <Units kind={r.kind} available={r.availableQuantity} total={r.totalQuantity} size="w-11" />
        </div>
        {out ? (
          <p className="text-lg">Check back once someone returns one.</p>
        ) : (
          <Link href={`/dashboard?resource=${r.id}`} className="btn text-lg">Borrow this</Link>
        )}
      </div>
    </div>
  );
}
