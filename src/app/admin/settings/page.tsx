import { AdminSettingsForm } from "@/components/admin/admin-settings-form";

export default function AdminSettingsPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-white">Admin settings</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Keep your profile aligned with your team roster.</p>
      </div>
      <AdminSettingsForm />
    </div>
  );
}
