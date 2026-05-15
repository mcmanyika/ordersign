"use client";

import { useEffect, useState } from "react";

import { subscribePickupLogs, type PickupLogQuery } from "@/services/pickupLogs";
import type { PickupLog } from "@/types/models";

export function usePickupLogs(params: PickupLogQuery) {
  const [logs, setLogs] = useState<PickupLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const startMs = params.start.getTime();
  const endMs = params.end.getTime();

  useEffect(() => {
    // Firestore delivers the first snapshot synchronously; keeping loading state here mirrors remote sync status.
    /* eslint-disable react-hooks/set-state-in-effect -- subscription bootstrap */
    setLoading(true);
    setError(null);
    /* eslint-enable react-hooks/set-state-in-effect */
    const unsub = subscribePickupLogs(
      { storeId: params.storeId, start: new Date(startMs), end: new Date(endMs) },
      (next) => {
        setLogs(next);
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      },
    );
    return () => unsub();
  }, [endMs, params.storeId, startMs]);

  return { logs, loading, error };
}
