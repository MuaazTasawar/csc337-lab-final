import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Providers } from "@/components/Providers";
import { student } from "@/lib/site";
import "./globals.css";

const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });

export const metadata: Metadata = {
  title: { default: "Shadowboard: CUI lab equipment loans", template: "%s | Shadowboard" },
  description: "See which lab equipment is on the shelf at COMSATS University Islamabad, and borrow it.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${archivo.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="btn fixed left-4 top-4 z-50 -translate-y-24 focus:translate-y-0">Skip to content</a>
        <Providers>
          <header className="border-b border-line">
            <div className="wrap flex flex-wrap items-center justify-between gap-x-6 py-2.5">
              <Link href="/" className="flex min-h-11 items-center gap-2.5 text-xl font-extrabold tracking-tight [font-stretch:118%]">
                <span aria-hidden="true" className="flex h-7 w-7 items-end justify-center gap-0.5 rounded-md bg-board p-1">
                  <span className="h-4 w-2 bg-shadow" /><span className="h-5 w-2 bg-black" />
                </span>
                Shadowboard
              </Link>
              <Nav />
            </div>
          </header>
          <main id="main" className="flex flex-1 flex-col">{children}</main>
        </Providers>
        <footer className="border-t border-line bg-black text-white">
          <div className="wrap flex flex-wrap items-center justify-between gap-x-10 gap-y-2 py-7">
            <p className="text-lg font-bold">{student.name}, {student.regNo}</p>
            <p className="text-[15px] text-[#c9c5b8]">CSC337 Advanced Web Technologies, COMSATS University Islamabad</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
