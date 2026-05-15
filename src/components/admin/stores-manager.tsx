"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createStore, deleteStore, listStores, updateStore } from "@/services/stores";
import type { Store } from "@/types/models";

export function StoresManager() {
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [address, setAddress] = useState("");

  const reload = async () => {
    setLoading(true);
    try {
      const rows = await listStores();
      setStores(rows);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load stores");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const rows = await listStores();
        if (cancelled) return;
        setStores(rows);
        setError(null);
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : "Unable to load stores");
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await createStore({ name, slug: slug || name, address });
      setName("");
      setSlug("");
      setAddress("");
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create store");
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Add store</CardTitle>
          <CardDescription>Each store can have its own kiosk QR and reporting filters.</CardDescription>
        </CardHeader>
        <form className="grid gap-4 md:grid-cols-2" onSubmit={handleCreate}>
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="slug">Slug</Label>
            <Input id="slug" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="auto from name" />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="address">Address (optional)</Label>
            <Input id="address" value={address} onChange={(e) => setAddress(e.target.value)} />
          </div>
          {error ? <p className="text-sm text-red-600 md:col-span-2">{error}</p> : null}
          <Button type="submit" className="md:col-span-2">
            Save store
          </Button>
        </form>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Existing stores</CardTitle>
          <CardDescription>{loading ? "Loading…" : `${stores.length} configured`}</CardDescription>
        </CardHeader>
        <div className="space-y-4">
          {stores.map((store) => (
            <StoreRow key={store.id} store={store} onChanged={reload} />
          ))}
          {!loading && stores.length === 0 ? (
            <p className="text-sm text-zinc-500">No stores yet — create one above.</p>
          ) : null}
        </div>
      </Card>
    </div>
  );
}

function StoreRow({ store, onChanged }: { store: Store; onChanged: () => Promise<void> }) {
  const [name, setName] = useState(store.name);
  const [slug, setSlug] = useState(store.slug);
  const [address, setAddress] = useState(store.address ?? "");
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await updateStore(store.id, { name, slug, address });
      await onChanged();
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!window.confirm(`Delete ${store.name}? This cannot be undone.`)) return;
    setSaving(true);
    try {
      await deleteStore(store.id);
      await onChanged();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800">
      <div className="grid gap-3 md:grid-cols-3">
        <div className="space-y-2">
          <Label>Name</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Slug</Label>
          <Input value={slug} onChange={(e) => setSlug(e.target.value)} />
        </div>
        <div className="space-y-2 md:col-span-3">
          <Label>Address</Label>
          <Input value={address} onChange={(e) => setAddress(e.target.value)} />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="md" variant="secondary" disabled={saving} onClick={() => void save()}>
          Save changes
        </Button>
        <Button size="md" variant="danger" disabled={saving} onClick={() => void remove()}>
          Delete
        </Button>
      </div>
    </div>
  );
}
