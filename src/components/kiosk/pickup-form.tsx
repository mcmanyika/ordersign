"use client";

import { Timestamp } from "firebase/firestore";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { SuccessSplash } from "@/components/kiosk/success-splash";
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

const STEP_COUNT = 3;

const stepMeta = [
  { title: "Driver name", hint: "Who is picking up the order?" },
  { title: "Delivery company", hint: "Which platform is this pickup for?" },
  { title: "Customer name", hint: "Name on the order" },
] as const;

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
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successOpen, setSuccessOpen] = useState(false);
  const storeIdRef = useRef(storeId);
  const fieldRef = useRef<HTMLInputElement | HTMLSelectElement | null>(null);

  const touchClass = mode === "kiosk" ? "min-h-14 text-lg" : "";
  const isLastStep = step === STEP_COUNT - 1;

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

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      fieldRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(id);
  }, [step]);

  const liveNow = useLiveClock();
  const nowLabel = liveNow.toLocaleString();

  const reset = () => {
    setStep(0);
    setDriverName("");
    setCompany(DELIVERY_COMPANIES[0]);
    setCustomerName("");
    const row = stores.find((s) => s.id === storeId);
    setStoreLocation(row?.name ?? "");
    setFormError(null);
  };

  const validateStep = (index: number): string | null => {
    if (index === 0 && !driverName.trim()) {
      return "Enter the driver name to continue.";
    }
    if (index === 1 && !company) {
      return "Select a delivery company to continue.";
    }
    if (index === 2 && !customerName.trim()) {
      return "Enter the customer name to continue.";
    }
    return null;
  };

  const submitPickup = async () => {
    setFormError(null);
    if (!storeId) {
      setFormError("Store could not be determined. Ask an administrator to configure stores.");
      return;
    }

    const createdAt = Timestamp.now();
    const stamps = formatPickupTimestamp(createdAt.toDate());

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

  const goNext = () => {
    const err = validateStep(step);
    if (err) {
      setFormError(err);
      return;
    }
    setFormError(null);
    if (isLastStep) {
      void submitPickup();
    } else {
      setStep((s) => s + 1);
    }
  };

  const goBack = () => {
    setFormError(null);
    setStep((s) => Math.max(0, s - 1));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    goNext();
  };

  const kioskShell =
    mode === "kiosk"
      ? "flex min-h-dvh flex-col items-center justify-center bg-gradient-to-b from-zinc-50 via-white to-emerald-50/40 px-4 py-8 dark:from-zinc-950 dark:via-zinc-950 dark:to-emerald-950/30"
      : "flex min-h-dvh flex-col items-center justify-center bg-gradient-to-b from-zinc-50 via-white to-zinc-100 px-4 py-8 dark:from-zinc-950 dark:via-zinc-950 dark:to-zinc-900";

  if (kioskAuthError) {
    return (
      <motion.div className="flex min-h-dvh items-center justify-center bg-zinc-950 px-6 text-center text-zinc-50">
        <div className="max-w-md space-y-3">
          <p className="text-lg font-semibold">Kiosk session unavailable</p>
          <p className="text-sm text-zinc-300">{kioskAuthError}</p>
          <p className="text-xs text-zinc-400">
            Enable Anonymous sign-in in Firebase Authentication, then reload this page.
          </p>
        </div>
      </motion.div>
    );
  }

  if (!ready) {
    return (
      <motion.div className="flex min-h-dvh items-center justify-center bg-zinc-950 text-sm text-zinc-200">
        Preparing secure session…
      </motion.div>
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
      <div className="mx-auto flex w-full max-w-lg flex-col gap-6">
        <Card className="border-zinc-200/80 shadow-lg shadow-emerald-900/5 dark:border-zinc-800">
          <form className="space-y-6 p-1" onSubmit={handleFormSubmit}>
            <input type="hidden" name="storeId" value={storeId} readOnly aria-hidden />
            <input type="hidden" name="storeLocation" value={storeLocation} readOnly aria-hidden />

            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                <span>
                  Step {step + 1} of {STEP_COUNT}
                </span>
                <span className={online ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600"}>
                  {online ? nowLabel : "Offline"}
                </span>
              </div>
              <div className="flex gap-2">
                {Array.from({ length: STEP_COUNT }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-1.5 flex-1 rounded-full transition-colors ${
                      i <= step ? "bg-emerald-500" : "bg-zinc-200 dark:bg-zinc-700"
                    }`}
                  />
                ))}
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

            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.2 }}
                className="min-h-[140px] space-y-3"
              >
                <div>
                  <h2 className="text-2xl font-semibold text-zinc-900 dark:text-white">
                    {stepMeta[step].title}
                  </h2>
                  <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{stepMeta[step].hint}</p>
                </div>

                {step === 0 ? (
                  <div className="space-y-2">
                    <Label htmlFor="driverName" className="sr-only">
                      Driver name
                    </Label>
                    <Input
                      ref={fieldRef as React.RefObject<HTMLInputElement>}
                      id="driverName"
                      value={driverName}
                      onChange={(e) => setDriverName(e.target.value)}
                      autoComplete="name"
                      placeholder="e.g. Alex Rivera"
                      className={touchClass}
                    />
                  </div>
                ) : null}

                {step === 1 ? (
                  <div className="space-y-2">
                    <Label htmlFor="company" className="sr-only">
                      Delivery company
                    </Label>
                    <Select
                      ref={fieldRef as React.RefObject<HTMLSelectElement>}
                      id="company"
                      value={company}
                      onChange={(e) => setCompany(e.target.value as DeliveryCompany)}
                      className={touchClass}
                    >
                      {DELIVERY_COMPANIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </Select>
                  </div>
                ) : null}

                {step === 2 ? (
                  <div className="space-y-2">
                    <Label htmlFor="customerName" className="sr-only">
                      Customer name
                    </Label>
                    <Input
                      ref={fieldRef as React.RefObject<HTMLInputElement>}
                      id="customerName"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      autoComplete="name"
                      placeholder="e.g. Jamie Smith"
                      className={touchClass}
                    />
                  </div>
                ) : null}
              </motion.div>
            </AnimatePresence>

            {formError ? <p className="text-sm text-red-600 dark:text-red-400">{formError}</p> : null}

            <div className="flex gap-3">
              {step > 0 ? (
                <Button
                  type="button"
                  variant="secondary"
                  size={mode === "kiosk" ? "xl" : "lg"}
                  className="min-w-[120px] rounded-2xl"
                  onClick={goBack}
                  disabled={submitting}
                >
                  <ChevronLeft className="h-5 w-5" />
                  Back
                </Button>
              ) : null}
              <Button
                type="submit"
                size={mode === "kiosk" ? "xl" : "lg"}
                className="flex-1 rounded-2xl text-lg shadow-lg shadow-emerald-600/25"
                disabled={submitting || !online || !storeId}
              >
                {submitting ? "Saving…" : isLastStep ? "Submit pickup log" : "Continue"}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
