import type { Metadata } from "next";
import { headers } from "next/headers";
import Form from "next/form";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ResourceCard } from "@/components/ResourceCard";
import { listResources } from "@/lib/api";
import { CORRELATION_HEADER } from "@/lib/logger";

export const metadata: Metadata = { title: "Equipment" };

// SSR: stock changes with every loan, so each visit asks the API again.
export const dynamic = "force-dynamic";

const PER_PAGE = 6;
const href = (page: number, q: string) => `/resources?${new URLSearchParams({ ...(q && { q }), page: String(page) })}`;

export default async function ResourcesPage({ searchParams }: PageProps<"/resources">) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const page = Math.min(Math.max(1, Math.floor(Number(params.page)) || 1), 10_000);
  const correlationId = (await headers()).get(CORRELATION_HEADER) ?? undefined;
  const { data, meta } = await listResources({ page, limit: PER_PAGE, q }, { correlationId });
  if (page > 1 && page > meta.totalPages) redirect(href(Math.max(1, meta.totalPages), q));

  return (
    <div className="board on-board flex-1">
      <div className="wrap py-10 lg:py-14">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="bg-board">
            <h1 className="text-[clamp(2rem,4.5vw,3.5rem)]">Lab equipment</h1>
            <p className="mt-3 text-lg" role="status">
              {meta.total} {meta.total === 1 ? "item" : "items"}{q && <> matching &ldquo;{q}&rdquo;</>}
            </p>
          </div>
          <Form action="/resources" role="search" className="flex w-full max-w-md gap-2">
            <label htmlFor="q" className="sr-only">Search equipment</label>
            <input key={q} id="q" name="q" type="search" defaultValue={q} placeholder="Search by name or type" className="min-h-12 flex-1 rounded-lg border-2 border-black bg-white px-4 text-base text-black placeholder:text-[#5d594d]" />
            <button className="btn btn-board">Search</button>
          </Form>
        </div>

        {data.length === 0 ? (
          <div className="plate mt-12 max-w-lg p-7">
            <h2 className="text-2xl">Nothing on the board matches that</h2>
            <p className="mt-3">Try a shorter word such as &ldquo;supply&rdquo; or &ldquo;board&rdquo;.</p>
            <Link href="/resources" className="btn btn-board mt-5">Show all equipment</Link>
          </div>
        ) : (
          <ul className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {data.map((r) => <li key={r.id}><ResourceCard resource={r} /></li>)}
          </ul>
        )}

        {meta.totalPages > 1 && (
          <nav aria-label="Pages" className="mt-14 flex flex-wrap items-center gap-2 font-semibold">
            {page > 1 && <Link href={href(page - 1, q)} rel="prev" className="btn btn-line bg-board">Previous</Link>}
            {Array.from({ length: meta.totalPages }, (_, i) => i + 1).map((n) => (
              <Link key={n} href={href(n, q)} aria-label={`Page ${n}`} aria-current={n === page ? "page" : undefined}
                className="flex h-12 w-12 items-center justify-center rounded-lg bg-board hover:bg-white aria-[current=page]:bg-black aria-[current=page]:text-white">
                {n}
              </Link>
            ))}
            {page < meta.totalPages && <Link href={href(page + 1, q)} rel="next" className="btn btn-board">Next</Link>}
          </nav>
        )}
      </div>
    </div>
  );
}
