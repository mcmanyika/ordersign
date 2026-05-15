"use client";

import {
  endOfDay,
  endOfWeek,
  isWithinInterval,
  startOfDay,
  startOfWeek,
  subDays,
} from "date-fns";
import { Download, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { usePickupLogs } from "@/hooks/use-pickup-logs";
import { downloadTextFile, exportLogsToCsv } from "@/lib/utils/export";
import { listStores } from "@/services/stores";
import type { PickupLog, Store } from "@/types/models";

const PAGE_SIZE = 12;

function normalize(value: string) {
  return value.trim().toLowerCase();
}

function filterLogs(logs: PickupLog[], query: string) {
  if (!query) return logs;
  const q = normalize(query);
  return logs.filter((log) => {
    return (
      normalize(log.driverName).includes(q) ||
      normalize(log.customerName).includes(q) ||
      normalize(String(log.company)).includes(q) ||
      normalize(log.storeLocation).includes(q)
    );
  });
}

function summarize(logs: PickupLog[]) {
  const todayStart = startOfDay(new Date());
  const todayEnd = endOfDay(new Date());
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const weekEnd = endOfWeek(new Date(), { weekStartsOn: 1 });

  const today = logs.filter((l) =>
    isWithinInterval(l.createdAt.toDate(), { start: todayStart, end: todayEnd }),
  );
  const week = logs.filter((l) =>
    isWithinInterval(l.createdAt.toDate(), { start: weekStart, end: weekEnd }),
  );

  const counts = new Map<string, number>();
  for (const log of logs) {
    const key = String(log.company);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  let topCompany = "—";
  let topCount = 0;
  for (const [company, count] of counts.entries()) {
    if (count > topCount) {
      topCompany = company;
      topCount = count;
    }
  }

  return {
    todayCount: today.length,
    weekCount: week.length,
    topCompany,
    topCount,
  };
}

export function PickupLogsDashboard() {
  const [rangeDays, setRangeDays] = useState(7);
  const [storeId, setStoreId] = useState<string>("");
  const [stores, setStores] = useState<Store[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);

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

  const filtered = useMemo(() => filterLogs(logs, search), [logs, search]);
  const stats = useMemo(() => summarize(logs), [logs]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const pageLogs = filtered.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);

  const exportCsv = () => {
    const csv = exportLogsToCsv({
      headers: ["Driver", "Company", "Customer", "Store", "Date", "Time"],
      rows: filtered.map((log) => [
        log.driverName,
        log.company,
        log.customerName,
        log.storeLocation,
        log.formattedDate,
        log.formattedTime,
      ]),
    });
    downloadTextFile(`toraorder-pickups-${new Date().toISOString().slice(0, 10)}.csv`, csv);
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Pickups today</CardTitle>
            <CardDescription>Based on the device clock in this browser.</CardDescription>
          </CardHeader>
          <p className="text-4xl font-semibold text-emerald-700 dark:text-emerald-300">{stats.todayCount}</p>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Pickups this week</CardTitle>
            <CardDescription>Current calendar week (Monday–Sunday).</CardDescription>
          </CardHeader>
          <p className="text-4xl font-semibold text-zinc-900 dark:text-white">{stats.weekCount}</p>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Top platform</CardTitle>
            <CardDescription>Most frequent delivery company in the current dataset.</CardDescription>
          </CardHeader>
          <p className="text-2xl font-semibold text-zinc-900 dark:text-white">{stats.topCompany}</p>
          <p className="text-sm text-zinc-500">{stats.topCount ? `${stats.topCount} pickups` : "No data"}</p>
        </Card>
      </div>

      <Card>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
          <div className="grid flex-1 gap-4 md:grid-cols-3">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="search">Search</Label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <Input
                  id="search"
                  className="pl-10"
                  placeholder="Driver, customer, company, or store"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(0);
                  }}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Date range</Label>
              <Select
                value={String(rangeDays)}
                onChange={(e) => {
                  setRangeDays(Number(e.target.value));
                  setPage(0);
                }}
              >
                <option value={1}>Today</option>
                <option value={7}>Last 7 days</option>
                <option value={14}>Last 14 days</option>
                <option value={30}>Last 30 days</option>
              </Select>
            </div>
            <div className="space-y-2 md:col-span-3">
              <Label htmlFor="storeFilter">Store</Label>
              <Select
                id="storeFilter"
                value={storeId}
                onChange={(e) => {
                  setStoreId(e.target.value);
                  setPage(0);
                }}
              >
                <option value="">All stores</option>
                {stores.map((store) => (
                  <option key={store.id} value={store.id}>
                    {store.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <Button variant="secondary" className="lg:self-center" onClick={exportCsv}>
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        </div>
      </Card>

      <Card className="overflow-hidden p-0">
        <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">Pickup logs</h2>
            <p className="text-sm text-zinc-500">
              Live updates · {filtered.length} visible {loading ? "(loading)" : ""}
            </p>
          </div>
          <Badge>{error ? "Sync issue" : "Realtime"}</Badge>
        </div>
        {error ? (
          <p className="px-6 py-4 text-sm text-red-600 dark:text-red-400">{error}</p>
        ) : null}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-zinc-200 text-sm dark:divide-zinc-800">
            <thead className="bg-zinc-50 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:bg-zinc-900/60 dark:text-zinc-400">
              <tr>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Driver</th>
                <th className="px-4 py-3">Company</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Store</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {pageLogs.map((log) => (
                <tr key={log.id} className="hover:bg-zinc-50/80 dark:hover:bg-zinc-900/40">
                  <td className="whitespace-nowrap px-4 py-3 text-zinc-600 dark:text-zinc-300">
                    <div className="font-semibold text-zinc-900 dark:text-white">{log.formattedTime}</div>
                    <div className="text-xs text-zinc-500">{log.formattedDate}</div>
                  </td>
                  <td className="px-4 py-3 font-medium text-zinc-900 dark:text-white">{log.driverName}</td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-300">{log.company}</td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-300">{log.customerName}</td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-300">{log.storeLocation}</td>
                </tr>
              ))}
              {!loading && pageLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-sm text-zinc-500">
                    No pickups match your filters.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 px-4 py-3 text-sm dark:border-zinc-800">
          <p className="text-zinc-500">
            Page {safePage + 1} of {pageCount}
          </p>
          <div className="flex gap-2">
            <Button variant="secondary" size="md" disabled={safePage === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>
              Previous
            </Button>
            <Button
              variant="secondary"
              size="md"
              disabled={safePage >= pageCount - 1}
              onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
