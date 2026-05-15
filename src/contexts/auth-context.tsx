"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";

import { getFirebaseAuth } from "@/lib/firebase/client";
import { isAdminUser } from "@/services/admin";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  adminVerified: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  refreshAdmin: () => Promise<void>;
  updateDisplayName: (name: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [adminVerified, setAdminVerified] = useState(false);

  const refreshAdmin = useCallback(async () => {
    const auth = getFirebaseAuth();
    const current = auth.currentUser;
    if (!current || current.isAnonymous) {
      setAdminVerified(false);
      return;
    }
    const ok = await isAdminUser(current.uid);
    setAdminVerified(ok);
  }, []);

  useEffect(() => {
    const auth = getFirebaseAuth();
    const unsub = onAuthStateChanged(auth, async (next) => {
      setUser(next);
      if (!next || next.isAnonymous) {
        setAdminVerified(false);
        setLoading(false);
        return;
      }
      const ok = await isAdminUser(next.uid);
      setAdminVerified(ok);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const auth = getFirebaseAuth();
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    const auth = getFirebaseAuth();
    await createUserWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const signOutUser = useCallback(async () => {
    const auth = getFirebaseAuth();
    await signOut(auth);
  }, []);

  const updateDisplayName = useCallback(async (name: string) => {
    const auth = getFirebaseAuth();
    const current = auth.currentUser;
    if (!current) throw new Error("Not signed in");
    await updateProfile(current, { displayName: name.trim() });
    await current.reload();
    setUser(auth.currentUser);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      adminVerified,
      signIn,
      signUp,
      signOutUser,
      refreshAdmin,
      updateDisplayName,
    }),
    [user, loading, adminVerified, signIn, signUp, signOutUser, refreshAdmin, updateDisplayName],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
