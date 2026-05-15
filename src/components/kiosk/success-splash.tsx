"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { format } from "date-fns";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

export function SuccessSplash({ open, onDone }: { open: boolean; onDone: () => void }) {
  const onDoneRef = useRef(onDone);

  useLayoutEffect(() => {
    onDoneRef.current = onDone;
  });

  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => {
      onDoneRef.current();
    }, 1200);
    return () => window.clearTimeout(id);
  }, [open]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            role="status"
            aria-live="polite"
            className="mx-6 max-w-md rounded-3xl border border-emerald-500/30 bg-white p-10 text-center shadow-2xl dark:bg-zinc-900"
            initial={{ scale: 0.92, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 8 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
          >
            <motion.div
              initial={{ scale: 0.6, rotate: -8 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 18 }}
              className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
            >
              <CheckCircle2 className="h-12 w-12" strokeWidth={2} />
            </motion.div>
            <p className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">Pickup logged</p>
            <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
              Thank you — {format(new Date(), "h:mm a")}
            </p>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
