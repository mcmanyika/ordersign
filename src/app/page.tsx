import Link from "next/link";

import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function Home() {
  return (
    <div className="relative isolate min-h-dvh overflow-hidden bg-gradient-to-br from-zinc-950 via-zinc-900 to-emerald-950 text-white">
      <div className="pointer-events-none absolute inset-0 opacity-40">
        <div className="absolute -left-32 top-10 h-72 w-72 rounded-full bg-emerald-500/40 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-teal-400/30 blur-3xl" />
      </div>
      <div className="relative mx-auto flex min-h-dvh w-full max-w-6xl flex-col px-6 py-10 lg:px-10">
        <header className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-emerald-300">ToraOrder</p>
            <p className="text-sm text-zinc-400">Restaurant-grade pickup logging</p>
          </div>
          <ThemeToggle className="text-white hover:bg-white/10" />
        </header>

        <main className="mt-16 flex flex-1 flex-col gap-10 lg:flex-row lg:items-center">
          <div className="flex-1 space-y-6">
            <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
              Digitize every delivery pickup without the clipboard chaos.
            </h1>
            <p className="max-w-2xl text-lg text-zinc-300">
              A calm, touch-first kiosk for drivers plus a secure admin workspace with live Firestore sync, CSV export,
              analytics, and multi-store controls.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/kiosk">
                <Button size="lg" className="rounded-2xl px-6">
                  Launch kiosk
                </Button>
              </Link>
              <Link href="/pickup">
                <Button size="lg" variant="secondary" className="rounded-2xl px-6">
                  Mobile pickup link
                </Button>
              </Link>
              <Link href="/admin/login">
                <Button size="lg" variant="ghost" className="rounded-2xl px-6 text-white hover:bg-white/10">
                  Admin login
                </Button>
              </Link>
            </div>
          </div>

          <div className="flex w-full max-w-md flex-1 flex-col gap-4">
            <Card className="border-white/10 bg-white/5 p-6 text-left text-zinc-100 shadow-2xl shadow-emerald-900/40 backdrop-blur">
              <p className="text-sm font-semibold text-emerald-200">Live operations</p>
              <p className="mt-2 text-2xl font-semibold">Built for the rush</p>
              <ul className="mt-4 space-y-3 text-sm text-zinc-200">
                <li>• Instant success animations for drivers</li>
                <li>• QR phone flow for driver pickup</li>
                <li>• Admin search, filters, pagination, CSV</li>
                <li>• Offline indicator with automatic recovery</li>
              </ul>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
