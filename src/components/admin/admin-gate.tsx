"use client";

import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";

import { AdminShell } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/contexts/auth-context";

export function AdminGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, adminVerified, signOutUser } = useAuth();

  const isPublicAuth =
    (pathname?.startsWith("/admin/login") ?? false) || (pathname?.startsWith("/admin/signup") ?? false);

  useEffect(() => {
    if (isPublicAuth || loading) return;
    if (!user || user.isAnonymous) {
      router.replace("/admin/login");
    }
  }, [isPublicAuth, loading, router, user]);

  if (isPublicAuth) {
    return <>{children}</>;
  }

  if (loading || !user || user.isAnonymous) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-zinc-950 text-sm text-zinc-200">
        Checking admin session…
      </div>
    );
  }

  if (!adminVerified) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-zinc-950 px-6 text-zinc-50">
        <Card className="max-w-lg border-zinc-800 bg-zinc-900 text-center">
          <h1 className="text-xl font-semibold">Access not enabled</h1>
          <p className="mt-3 text-sm text-zinc-400">
            Your account is signed in, but it is not linked to an administrator profile yet. Ask the project owner to
            create a document at{" "}
            <code className="rounded bg-zinc-800 px-1 py-0.5 text-xs">adminUsers/{user.uid}</code> in Firestore, or
            enable open registration (see README: <code className="text-xs">siteConfig/app</code>) and use{" "}
            <span className="font-semibold text-zinc-200">Create an admin account</span> after signing out.
          </p>
          <Button className="mt-6" variant="secondary" onClick={() => void signOutUser()}>
            Sign out
          </Button>
        </Card>
      </div>
    );
  }

  return <AdminShell>{children}</AdminShell>;
}
