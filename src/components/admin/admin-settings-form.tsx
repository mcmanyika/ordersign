"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/auth-context";
import type { User } from "firebase/auth";

function AdminSettingsFormInner({ user }: { user: User }) {
  const { updateDisplayName } = useAuth();
  const [name, setName] = useState(user.displayName ?? "");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      await updateDisplayName(name);
      setMessage("Profile updated");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to update profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Admin profile</CardTitle>
          <CardDescription>Update how your name appears across the OrderSign console.</CardDescription>
        </CardHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" value={user.email ?? ""} disabled />
          </div>
          <div className="space-y-2">
            <Label htmlFor="displayName">Display name</Label>
            <Input id="displayName" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          {message ? <p className="text-sm text-emerald-600">{message}</p> : null}
          <Button variant="secondary" disabled={saving} onClick={() => void save()}>
            Save profile
          </Button>
        </div>
      </Card>
    </div>
  );
}

export function AdminSettingsForm() {
  const { user } = useAuth();
  if (!user) {
    return null;
  }
  return <AdminSettingsFormInner key={user.uid} user={user} />;
}
