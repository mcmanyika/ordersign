import { Suspense } from "react";

import { PickupForm } from "@/components/kiosk/pickup-form";

export default function KioskPage() {
  return (
    <Suspense fallback={<div className="flex min-h-dvh items-center justify-center bg-zinc-950 text-zinc-200">Loading…</div>}>
      <PickupForm mode="kiosk" />
    </Suspense>
  );
}
