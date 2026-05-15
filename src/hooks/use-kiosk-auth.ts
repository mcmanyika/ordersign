"use client";

import { useEffect, useState } from "react";
import { signInAnonymously } from "firebase/auth";

import { getFirebaseAuth } from "@/lib/firebase/client";

export function useKioskAuth() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      try {
        const auth = getFirebaseAuth();
        if (!auth.currentUser) {
          await signInAnonymously(auth);
        }
        if (!cancelled) {
          setReady(true);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Unable to start kiosk session");
        }
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, []);

  return { ready, error };
}
