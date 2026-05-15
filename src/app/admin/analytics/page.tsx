import { AnalyticsView } from "@/components/admin/analytics-view";

export default function AdminAnalyticsPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-white">Analytics</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Visualize pickup cadence across stores.</p>
      </div>
      <AnalyticsView />
    </div>
  );
}
