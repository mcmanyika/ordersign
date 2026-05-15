"use client";

import { eachDayOfInterval, endOfDay, format, startOfDay, subDays } from "date-fns";
import { useMemo, useState, useEffect } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { usePickupLogs } from "@/hooks/use-pickup-logs";
import { listStores } from "@/services/stores";
import type { Store } from "@/types/models";

export function AnalyticsView() {
  const [rangeDays, setRangeDays] = useState(14);
  const [storeId, setStoreId] = useState("");
  const [stores, setStores] = useState<Store[]>([]);

  const end = useMemo(() => endOfDay(new Date()), []);
  const start = useMemo(() => startOfDay(subDays(end, rangeDays - 1)), [end, rangeDays]);

  const { logs, loading, error } = usePickupLogs({ storeId: storeId || undefined, start, end });

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const rows = await listStores();
        if (!cancelled) setStores(rows);
      } catch {
        if (!cancelled) setStores([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const chartData = useMemo(() => {
    const days = eachDayOfInterval({ start, end });
    const counts = new Map<string, number>();
    for (const day of days) {
      counts.set(format(day, "yyyy-MM-dd"), 0);
    }
    for (const log of logs) {
      const key = format(log.createdAt.toDate(), "yyyy-MM-dd");
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return days.map((day) => ({
      day: format(day, "MMM d"),
      pickups: counts.get(format(day, "yyyy-MM-dd")) ?? 0,
    }));
  }, [end, logs, start]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Pickup trends</CardTitle>
          <CardDescription>Daily volume for the selected window.</CardDescription>
        </CardHeader>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2 md:col-span-2">
            <Label>Range</Label>
            <Select value={String(rangeDays)} onChange={(e) => setRangeDays(Number(e.target.value))}>
              <option value={7}>Last 7 days</option>
              <option value={14}>Last 14 days</option>
              <option value={30}>Last 30 days</option>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Store</Label>
            <Select value={storeId} onChange={(e) => setStoreId(e.target.value)}>
              <option value="">All stores</option>
              {stores.map((store) => (
                <option key={store.id} value={store.id}>
                  {store.name}
                </option>
              ))}
            </Select>
          </div>
        </div>
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <div className="mt-6 h-80 w-full">
          {loading ? (
            <div className="flex h-full items-center justify-center text-sm text-zinc-500">Loading chart…</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-zinc-200 dark:stroke-zinc-800" />
                <XAxis dataKey="day" tick={{ fill: "#71717a", fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fill: "#71717a", fontSize: 12 }} />
                <Tooltip
                  cursor={{ fill: "rgba(16, 185, 129, 0.08)" }}
                  contentStyle={{ borderRadius: 12, borderColor: "#e4e4e7" }}
                />
                <Bar dataKey="pickups" fill="#10b981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>
    </div>
  );
}
