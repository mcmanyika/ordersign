import { StoresManager } from "@/components/admin/stores-manager";

export default function AdminStoresPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-white">Store settings</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Manage locations for kiosks, QR codes, and reporting.</p>
      </div>
      <StoresManager />
    </div>
  );
}
