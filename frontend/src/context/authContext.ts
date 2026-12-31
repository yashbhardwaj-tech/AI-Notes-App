import { createContext } from 'react';
import type { User } from '../types';

export interface AuthContextValue {
  user: User | null;
  /** true while we check a saved token on page load */
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  /**
   * Opens a new demo account with sample notes.
   * goTo runs together with the login, so the login page can't redirect to "/" first.
   */
  demo: (goTo: () => void) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
