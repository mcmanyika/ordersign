import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";

import { getFirebaseDb } from "@/lib/firebase/client";
import type { Store, StoreInput } from "@/types/models";

const STORES = "stores";

export async function listStores(): Promise<Store[]> {
  const db = getFirebaseDb();
  const q = query(collection(db, STORES), orderBy("name", "asc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      name: data.name as string,
      slug: data.slug as string,
      address: data.address as string | undefined,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    };
  });
}

export async function createStore(input: StoreInput): Promise<string> {
  const db = getFirebaseDb();
  const name = input.name.trim();
  const slugSource = input.slug?.trim() || name;
  const ref = await addDoc(collection(db, STORES), {
    name,
    slug: slugSource.toLowerCase().replace(/\s+/g, "-"),
    address: input.address?.trim() || "",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateStore(id: string, input: Partial<StoreInput>): Promise<void> {
  const db = getFirebaseDb();
  await updateDoc(doc(db, STORES, id), {
    ...(input.name !== undefined ? { name: input.name.trim() } : {}),
    ...(input.slug !== undefined
      ? { slug: input.slug.trim().toLowerCase().replace(/\s+/g, "-") }
      : {}),
    ...(input.address !== undefined ? { address: input.address.trim() } : {}),
    updatedAt: serverTimestamp(),
  });
}

export async function deleteStore(id: string): Promise<void> {
  await deleteDoc(doc(getFirebaseDb(), STORES, id));
}
