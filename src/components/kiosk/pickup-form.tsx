"use client";

import { Timestamp } from "firebase/firestore";
import { useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { SuccessSplash } from "@/components/kiosk/success-splash";
import { ThemeToggle } from "@/components/theme-toggle";
import { SyncStatusPill } from "@/components/sync-status-pill";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { DELIVERY_COMPANIES, type DeliveryCompany } from "@/constants/companies";
import { useKioskAuth } from "@/hooks/use-kiosk-auth";
import { useLiveClock } from "@/hooks/use-live-clock";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { formatPickupTimestamp } from "@/lib/utils/export";
import { createPickupLog } from "@/services/pickupLogs";
import { listStores } from "@/services/stores";
import type { Store } from "@/types/models";

type LayoutMode = "kiosk" | "mobile";

export function PickupForm({ mode }: { mode: LayoutMode }) {
  const searchParams = useSearchParams();
  const paramStore = searchParams.get("store");

  const { ready, error: kioskAuthError } = useKioskAuth();
  const online = useOnlineStatus();

  const [stores, setStores] = useState<Store[]>([]);
  const [storesError, setStoresError] = useState<string | null>(null);
  const [storeId, setStoreId] = useState<string>("");
  const [driverName, setDriverName] = useState("");
  const [company, setCompany] = useState<DeliveryCompany | string>(DELIVERY_COMPANIES[0]);
  const [customerName, setCustomerName] = useState("");
  const [storeLocation, setStoreLocation] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successOpen, setSuccessOpen] = useState(false);
  const storeIdRef = useRef(storeId);

  useLayoutEffect(() => {
    storeIdRef.current = storeId;
  }, [storeId]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const rows = await listStores();
        if (cancelled) return;
        setStores(rows);

        let preferred = "";
        if (paramStore && rows.some((s) => s.id === paramStore)) {
          preferred = paramStore;
        } else if (storeIdRef.current && rows.some((s) => s.id === storeIdRef.current)) {
          preferred = storeIdRef.current;
        } else if (rows.length === 1) {
          preferred = rows[0].id;
        } else if (rows.length > 0) {
          preferred = rows[0].id;
        }

        setStoreId(preferred);
        const row = rows.find((r) => r.id === preferred);
        if (row) {
          setStoreLocation((loc) => (loc.trim() ? loc : row.name));
        }
      } catch (e) {
        if (!cancelled) {
          setStoresError(e instanceof Error ? e.message : "Unable to load stores");
        }
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [paramStore]);

  const liveNow = useLiveClock();
  const nowLabel = liveNow.toLocaleString();

  const reset = () => {
    setDriverName("");
    setCompany(DELIVERY_COMPANIES[0]);
    setCustomerName("");
    const row = stores.find((s) => s.id === storeId);
    setStoreLocation(row?.name ?? "");
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!storeId) {
      setFormError("Store could not be determined. Ask an administrator to configure stores.");
      return;
    }
    if (!driverName.trim() || !customerName.trim() || !storeLocation.trim()) {
      setFormError("Please complete all required fields.");
      return;
    }

    const createdAt = Timestamp.now();
    const date = createdAt.toDate();
    const stamps = formatPickupTimestamp(date);

    setSubmitting(true);
    try {
      await createPickupLog({
        storeId,
        driverName: driverName.trim(),
        company,
        customerName: customerName.trim(),
        orderNumber: "",
        storeLocation: storeLocation.trim(),
        signature: null,
        createdAt,
        formattedDate: stamps.formattedDate,
        formattedTime: stamps.formattedTime,
      });
      setSuccessOpen(true);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Unable to save pickup");
    } finally {
      setSubmitting(false);
    }
  };

  const kioskShell =
    mode === "kiosk"
      ? "min-h-dvh bg-gradient-to-b from-zinc-50 via-white to-emerald-50/40 px-4 py-8 dark:from-zinc-950 dark:via-zinc-950 dark:to-emerald-950/30"
      : "min-h-dvh bg-gradient-to-b from-zinc-50 via-white to-zinc-100 px-4 py-8 dark:from-zinc-950 dark:via-zinc-950 dark:to-zinc-900";

  if (kioskAuthError) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-zinc-950 px-6 text-center text-zinc-50">
        <div className="max-w-md space-y-3">
          <p className="text-lg font-semibold">Kiosk session unavailable</p>
          <p className="text-sm text-zinc-300">{kioskAuthError}</p>
          <p className="text-xs text-zinc-400">
            Enable Anonymous sign-in in Firebase Authentication, then reload this page.
          </p>
        </div>
      </div>
    );
  }

  if (!ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-zinc-950 text-sm text-zinc-200">
        Preparing secure session…
      </div>
    );
  }

  return (
    <div className={kioskShell}>
      <SuccessSplash
        open={successOpen}
        onDone={() => {
          setSuccessOpen(false);
          reset();
        }}
      />
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
              ToraOrder
            </p>
            <h1 className="text-3xl font-semibold text-zinc-900 dark:text-white">
              {mode === "kiosk" ? "Driver pickup" : "Log your pickup"}
            </h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Confirm the order details below — timestamp is captured automatically.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <SyncStatusPill />
            <ThemeToggle />
          </div>
        </header>

        <Card className="border-zinc-200/80 shadow-lg shadow-emerald-900/5 dark:border-zinc-800">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <input type="hidden" name="storeId" value={storeId} readOnly aria-hidden />
            <input type="hidden" name="storeLocation" value={storeLocation} readOnly aria-hidden />

            <div className="grid gap-2 rounded-2xl border border-dashed border-emerald-500/30 bg-emerald-500/5 p-4 dark:border-emerald-500/20 dark:bg-emerald-500/10">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                    Timestamp
                  </p>
                  <p className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">{nowLabel}</p>
                </div>
                <div className="text-right text-xs text-zinc-500 dark:text-zinc-400">
                  {online ? "Connected to cloud log" : "You are offline — retry when connected"}
                </div>
              </div>
            </div>

            {storesError ? (
              <p className="text-sm text-red-600 dark:text-red-400">{storesError}</p>
            ) : null}
            {stores.length === 0 ? (
              <p className="text-sm text-amber-700 dark:text-amber-300">
                No stores configured — pickups cannot be saved until an administrator adds a store.
              </p>
            ) : null}

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="driverName">Driver name</Label>
                <Input
                  id="driverName"
                  value={driverName}
                  onChange={(e) => setDriverName(e.target.value)}
                  autoComplete="name"
                  className={mode === "kiosk" ? "min-h-14 text-lg" : ""}
                  required
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="company">Delivery company</Label>
                <Select
                  id="company"
                  value={company}
                  onChange={(e) => setCompany(e.target.value as DeliveryCompany)}
                  className={mode === "kiosk" ? "min-h-14 text-lg" : ""}
                >
                  {DELIVERY_COMPANIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="customerName">Customer name</Label>
                <Input
                  id="customerName"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  autoComplete="name"
                  className={mode === "kiosk" ? "min-h-14 text-lg" : ""}
                  required
                />
              </div>
            </div>

            {formError ? <p className="text-sm text-red-600 dark:text-red-400">{formError}</p> : null}

            <Button
              type="submit"
              size={mode === "kiosk" ? "xl" : "lg"}
              className="w-full rounded-2xl text-lg shadow-lg shadow-emerald-600/25"
              disabled={submitting || !online || !storeId}
            >
              {submitting ? "Saving…" : "Submit pickup log"}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
