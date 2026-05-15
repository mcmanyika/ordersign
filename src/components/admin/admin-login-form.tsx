"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/auth-context";

export function AdminLoginForm() {
  const router = useRouter();
  const { signIn, user, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loadingForm, setLoadingForm] = useState(false);

  useEffect(() => {
    if (!loading && user && !user.isAnonymous) {
      router.replace("/admin");
    }
  }, [loading, router, user]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingForm(true);
    setError(null);
    try {
      await signIn(email, password);
      router.replace("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in");
    } finally {
      setLoadingForm(false);
    }
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-gradient-to-br from-zinc-950 via-zinc-900 to-emerald-950 px-4 py-10">
      <Card className="w-full max-w-md border-zinc-800 bg-zinc-900/80 shadow-2xl shadow-emerald-900/30">
        <CardHeader>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-400">OrderSign</p>
          <CardTitle className="text-2xl text-white">Admin sign in</CardTitle>
          <CardDescription className="text-zinc-400">
            Use the email + password configured in Firebase Authentication.
          </CardDescription>
        </CardHeader>
        <form className="space-y-4" onSubmit={submit}>
          <div className="space-y-2">
            <Label htmlFor="email" className="text-zinc-200">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="border-zinc-700 bg-zinc-950 text-white"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="text-zinc-200">
              Password
            </Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="border-zinc-700 bg-zinc-950 text-white"
            />
          </div>
          {error ? <p className="text-sm text-red-400">{error}</p> : null}
          <Button type="submit" className="w-full" disabled={loadingForm}>
            {loadingForm ? "Signing in…" : "Continue"}
          </Button>
          <p className="text-center text-sm text-zinc-400">
            New to OrderSign?{" "}
            <Link className="font-semibold text-emerald-300 hover:text-emerald-200" href="/admin/signup">
              Create an admin account
            </Link>
          </p>
          <p className="text-center text-sm text-zinc-400">
            Need the kiosk instead?{" "}
            <Link className="font-semibold text-emerald-300 hover:text-emerald-200" href="/kiosk">
              Open pickup kiosk
            </Link>
          </p>
        </form>
      </Card>
    </div>
  );
}
