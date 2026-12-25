import Link from "next/link";
import { HeroBoard } from "@/components/HeroBoard";

// SSG: built once, served as a file.
export const dynamic = "force-static";

const STAGES = [
  { name: "Pending", text: "You ask for units and they are held for you straight away." },
  { name: "Confirmed", text: "Lab staff approve the loan. Collect the equipment from its bay." },
  { name: "Completed", text: "You bring it back and the units return to the board for the next person." },
];

export default function Home() {
  return (
    <>
      <section className="board on-board">
        <div className="wrap grid items-center gap-12 py-12 lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:py-16">
          <div className="flex flex-col items-start gap-6">
            <h1 className="bg-board text-[clamp(2.4rem,5.2vw,4.4rem)]">If it&rsquo;s on the board, you can borrow it.</h1>
            <p className="max-w-[34ch] bg-board text-xl leading-snug">
              A workshop shadow board shows what&rsquo;s missing at a glance. This one does it for the lab equipment at
              COMSATS University Islamabad.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/resources" className="btn btn-board">Browse equipment</Link>
              <Link href="/dashboard" className="btn btn-line bg-board">See my loans</Link>
            </div>
          </div>
          <HeroBoard />
        </div>
      </section>

      <section className="wrap py-16 lg:py-24">
        <h2 className="max-w-[20ch] text-[clamp(1.8rem,3.4vw,2.8rem)]">A loan only moves forward</h2>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {STAGES.map((s, i) => (
            <li key={s.name} className={`tag py-8 pl-14 pr-6 ${["bg-board text-black", "bg-black text-white dark:bg-white dark:text-black", "bg-panel text-ink"][i]}`}>
              <span aria-hidden="true" className="absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-paper" />
              <h3 className="text-2xl">{s.name}</h3>
              <p className="mt-3 max-w-[36ch]">{s.text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-8 max-w-[62ch] text-lg text-muted">
          Staff can cancel a loan before it is completed, and its units go back on the board. Lab staff work from the{" "}
          <Link href="/staff" className="font-semibold text-ink underline decoration-board decoration-4 underline-offset-4">staff desk</Link>.
        </p>
      </section>
    </>
  );
}
