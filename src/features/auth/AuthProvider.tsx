import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { loadOrCreateProfile, signOut as serviceSignOut, subscribeToAuth } from '../../services/auth';
import { friendlyError } from '../../services/errors';
import type { UserProfile } from './types';

type AuthState =
  | { status: 'loading' }
  | { status: 'signedOut' }
  | { status: 'signedIn'; profile: UserProfile };

interface AuthContextValue {
  state: AuthState;
  /** Message to show on the sign-in screen after a rejected or failed login. */
  error: string | null;
  setError: (message: string | null) => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: 'loading' });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const unsubscribe = subscribeToAuth(async (user) => {
      if (!user) {
        if (active) setState({ status: 'signedOut' });
        return;
      }
      setState({ status: 'loading' });
      try {
        const profile = await loadOrCreateProfile();
        if (active) {
          setError(null);
          setState({ status: 'signedIn', profile });
        }
      } catch (e) {
        if (active) setError(friendlyError(e, 'We could not load your account. Please try again.'));
        await serviceSignOut().catch(() => undefined);
      }
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const signOut = useCallback(async () => {
    await serviceSignOut();
  }, []);

  return <AuthContext.Provider value={{ state, error, setError, signOut }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

/** Profile of the signed-in user. Only use inside the signed-in part of the app. */
export function useProfile(): UserProfile {
  const { state } = useAuth();
  if (state.status !== 'signedIn') throw new Error('useProfile used while signed out');
  return state.profile;
}
