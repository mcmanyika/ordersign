import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";

import { getFirebaseDb } from "@/lib/firebase/client";

const ADMIN_USERS = "adminUsers";
const SITE_CONFIG = "siteConfig";
const APP_CONFIG = "app";

export async function isAdminUser(uid: string): Promise<boolean> {
  const snap = await getDoc(doc(getFirebaseDb(), ADMIN_USERS, uid));
  return snap.exists();
}

/** When `siteConfig/app` is missing, sign-up stays enabled (greenfield). Set `openAdminSignup: false` to lock it down. */
export async function getAdminSignupOpen(): Promise<boolean> {
  const snap = await getDoc(doc(getFirebaseDb(), SITE_CONFIG, APP_CONFIG));
  if (!snap.exists()) {
    return true;
  }
  const data = snap.data() as Record<string, unknown>;
  return data.openAdminSignup === true;
}

export async function createAdminProfile(uid: string): Promise<void> {
  await setDoc(doc(getFirebaseDb(), ADMIN_USERS, uid), {
    role: "admin",
    createdAt: serverTimestamp(),
  });
}
