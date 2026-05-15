import { PickupLogsDashboard } from "@/components/admin/pickup-logs-dashboard";

export default function AdminHomePage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-white">Operations dashboard</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Monitor pickups in real time, filter by store, and export compliance-ready CSV snapshots.
        </p>
      </div>
      <PickupLogsDashboard />
    </div>
  );
}
