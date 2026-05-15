"use client";

import { deleteUser, updateProfile } from "firebase/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/auth-context";
import { getFirebaseAuth } from "@/lib/firebase/client";
import { createAdminProfile, getAdminSignupOpen } from "@/services/admin";

export function AdminSignupForm() {
  const router = useRouter();
  const { signUp, user, loading, refreshAdmin } = useAuth();
  const [signupOpen, setSignupOpen] = useState<boolean | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const open = await getAdminSignupOpen();
        if (!cancelled) setSignupOpen(open);
      } catch {
        if (!cancelled) setSignupOpen(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!loading && user && !user.isAnonymous) {
      router.replace("/admin");
    }
  }, [loading, router, user]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    const open = await getAdminSignupOpen();
    if (!open) {
      setError("New admin registration is closed for this project.");
      return;
    }

    setBusy(true);
    const auth = getFirebaseAuth();
    try {
      await signUp(email, password);
      const u = auth.currentUser;
      if (!u || u.isAnonymous) {
        throw new Error("Account was not created.");
      }
      if (displayName.trim()) {
        await updateProfile(u, { displayName: displayName.trim() });
      }
      await createAdminProfile(u.uid);
      await refreshAdmin();
      router.replace("/admin");
    } catch (err) {
      const cur = auth.currentUser;
      if (cur && !cur.isAnonymous) {
        try {
          await deleteUser(cur);
        } catch {
          /* ignore rollback errors */
        }
      }
      setError(err instanceof Error ? err.message : "Unable to complete sign up");
    } finally {
      setBusy(false);
    }
  };

  if (signupOpen === null) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-gradient-to-br from-zinc-950 via-zinc-900 to-emerald-950 px-4 py-10 text-sm text-zinc-300">
        Checking registration settings…
      </div>
    );
  }

  if (!signupOpen) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-gradient-to-br from-zinc-950 via-zinc-900 to-emerald-950 px-4 py-10">
        <Card className="w-full max-w-md border-zinc-800 bg-zinc-900/80 text-center">
          <CardHeader>
            <CardTitle className="text-white">Registration closed</CardTitle>
            <CardDescription className="text-zinc-400">
              The owner has turned off public admin sign-up. Create <code className="text-xs">adminUsers/{"{uid}"}</code>{" "}
              manually in Firestore, or set <code className="text-xs">openAdminSignup: true</code> on{" "}
              <code className="text-xs">siteConfig/app</code> to open registration again.
            </CardDescription>
          </CardHeader>
          <Button variant="secondary" className="w-full" type="button" onClick={() => router.push("/admin/login")}>
            Back to sign in
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-gradient-to-br from-zinc-950 via-zinc-900 to-emerald-950 px-4 py-10">
      <Card className="w-full max-w-md border-zinc-800 bg-zinc-900/80 shadow-2xl shadow-emerald-900/30">
        <CardHeader>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-400">ToraOrder</p>
          <CardTitle className="text-2xl text-white">Create admin account</CardTitle>
          <CardDescription className="text-zinc-400">
            You will be able to sign in to the dashboard immediately after registration.
          </CardDescription>
        </CardHeader>
        <form className="space-y-4" onSubmit={submit}>
          <div className="space-y-2">
            <Label htmlFor="su-name" className="text-zinc-200">
              Display name (optional)
            </Label>
            <Input
              id="su-name"
              autoComplete="name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="border-zinc-700 bg-zinc-950 text-white"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="su-email" className="text-zinc-200">
              Email
            </Label>
            <Input
              id="su-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="border-zinc-700 bg-zinc-950 text-white"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="su-password" className="text-zinc-200">
              Password
            </Label>
            <Input
              id="su-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="border-zinc-700 bg-zinc-950 text-white"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="su-confirm" className="text-zinc-200">
              Confirm password
            </Label>
            <Input
              id="su-confirm"
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
              minLength={6}
              className="border-zinc-700 bg-zinc-950 text-white"
            />
          </div>
          {error ? <p className="text-sm text-red-400">{error}</p> : null}
          <Button type="submit" className="w-full" disabled={busy}>
            {busy ? "Creating account…" : "Create admin account"}
          </Button>
          <p className="text-center text-sm text-zinc-400">
            Already have access?{" "}
            <Link className="font-semibold text-emerald-300 hover:text-emerald-200" href="/admin/login">
              Sign in
            </Link>
          </p>
        </form>
      </Card>
    </div>
  );
}
