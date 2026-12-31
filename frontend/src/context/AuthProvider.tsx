import { startTransition, useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { demoRequest, loginRequest, meRequest, signupRequest } from '../api/auth.api';
import { tokenStorage } from '../api/client';
import { notesCache } from '../api/notesCache';
import type { User } from '../types';
import { AuthContext } from './authContext';

/** Holds the logged-in user for the whole app. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  // Only "loading" if there is a saved token to check
  const [loading, setLoading] = useState(() => tokenStorage.get() !== null);

  // On page load: if a token is saved, ask the backend who it belongs to.
  useEffect(() => {
    if (!tokenStorage.get()) return;
    meRequest()
      .then(({ user }) => setUser(user))
      .catch(() => tokenStorage.clear()) // expired or invalid token
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const { user, token } = await loginRequest(email, password);
    notesCache.clear();
    tokenStorage.set(token);
    setUser(user);
  }, []);

  const signup = useCallback(async (name: string, email: string, password: string) => {
    const { user, token } = await signupRequest(name, email, password);
    notesCache.clear();
    tokenStorage.set(token);
    setUser(user);
  }, []);

  const demo = useCallback(async (goTo: () => void) => {
    const { user, token } = await demoRequest();
    notesCache.clear();
    tokenStorage.set(token);
    // React Router navigates in a transition; putting setUser in the same transition
    // makes React show both in one render, so the login page never redirects to "/" first
    startTransition(() => {
      goTo();
      setUser(user);
    });
  }, []);

  const logout = useCallback(() => {
    notesCache.clear();
    tokenStorage.clear();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, signup, demo, logout }),
    [user, loading, login, signup, demo, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
