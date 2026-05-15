"use client";

import { useEffect, useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { getPublicSiteUrl } from "@/lib/site-url";
import { listStores } from "@/services/stores";
import type { Store } from "@/types/models";

export function QrGenerator() {
  const [stores, setStores] = useState<Store[]>([]);
  const [storeId, setStoreId] = useState("");

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const rows = await listStores();
        if (!cancelled) {
          setStores(rows);
        }
      } catch {
        if (!cancelled) setStores([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const selectedStoreId = storeId || stores[0]?.id || "";

  const url = useMemo(() => {
    if (!selectedStoreId) return "";
    const base = getPublicSiteUrl();
    if (!base) return "";
    return `${base}/pickup?store=${encodeURIComponent(selectedStoreId)}`;
  }, [selectedStoreId]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Driver QR codes</CardTitle>
        <CardDescription>
          Print or display this QR so drivers can log pickups on their own phones. It opens the mobile-friendly pickup
          form with the store pre-selected.
        </CardDescription>
      </CardHeader>
      <div className="grid gap-6 md:grid-cols-2 md:items-center">
        <div className="space-y-2">
          <Label htmlFor="qr-store">Store</Label>
          <Select
            id="qr-store"
            value={selectedStoreId}
            onChange={(e) => setStoreId(e.target.value)}
          >
            {stores.length === 0 ? <option value="">No stores yet</option> : null}
            {stores.map((store) => (
              <option key={store.id} value={store.id}>
                {store.name}
              </option>
            ))}
          </Select>
          <p className="break-all text-xs text-zinc-500">{url || "Add a store to generate a link."}</p>
        </div>
        <div className="flex justify-center rounded-2xl border border-dashed border-emerald-500/40 bg-white p-6 dark:bg-zinc-950">
          {url ? <QRCodeSVG value={url} size={220} includeMargin /> : <p className="text-sm text-zinc-500">Loading…</p>}
        </div>
      </div>
    </Card>
  );
}
