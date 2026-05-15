import { QrGenerator } from "@/components/admin/qr-generator";

export default function AdminQrPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-white">QR codes</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Give drivers a frictionless path to log pickups.</p>
      </div>
      <QrGenerator />
    </div>
  );
}
