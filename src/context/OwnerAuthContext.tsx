import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleProvider, OWNER_EMAIL } from '../lib/firebase';

interface OwnerAuthContextValue {
  authReady: boolean;
  user: User | null;
  isSoleOwner: boolean;
  accessDeniedEmail: string | null;
  authError: string | null;
  signingIn: boolean;
  signInAsOwner: () => Promise<void>;
  signOutOwner: () => Promise<void>;
  getOwnerToken: () => Promise<string>;
}

const OwnerAuthContext = createContext<OwnerAuthContextValue | null>(null);

export function OwnerAuthProvider({ children }: { children: ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [accessDeniedEmail, setAccessDeniedEmail] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setAuthReady(true);
        return;
      }

      const email = (firebaseUser.email ?? '').toLowerCase();
      if (email !== OWNER_EMAIL || !firebaseUser.emailVerified) {
        setAccessDeniedEmail(firebaseUser.email || 'Unverified Google account');
        setUser(null);
        setAuthReady(true);
        try {
          await signOut(auth);
        } catch {
          // Ignore sign-out errors during enforcement
        }
        return;
      }

      setAccessDeniedEmail(null);
      setAuthError(null);
      setUser(firebaseUser);
      setAuthReady(true);
    });

    return unsubscribe;
  }, []);

  async function signInAsOwner(): Promise<void> {
    setSigningIn(true);
    setAuthError(null);
    setAccessDeniedEmail(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const email = (result.user.email ?? '').toLowerCase();
      if (email !== OWNER_EMAIL || !result.user.emailVerified) {
        setAccessDeniedEmail(result.user.email || 'Unverified Google account');
        await signOut(auth);
        setUser(null);
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Google sign-in could not be completed.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
    } finally {
      setSigningIn(false);
    }
  }

  async function signOutOwner(): Promise<void> {
    setAccessDeniedEmail(null);
    setAuthError(null);
    await signOut(auth);
  }

  async function getOwnerToken(): Promise<string> {
    if (!auth.currentUser) {
      throw new Error('Sign in as the sole owner before performing this action.');
    }
    const email = (auth.currentUser.email ?? '').toLowerCase();
    if (email !== OWNER_EMAIL || !auth.currentUser.emailVerified) {
      throw new Error(`Access denied. Only verified owner ${OWNER_EMAIL} is permitted.`);
    }
    return auth.currentUser.getIdToken();
  }

  const isSoleOwner = Boolean(
    user && (user.email ?? '').toLowerCase() === OWNER_EMAIL && user.emailVerified,
  );

  return (
    <OwnerAuthContext.Provider
      value={{
        authReady,
        user,
        isSoleOwner,
        accessDeniedEmail,
        authError,
        signingIn,
        signInAsOwner,
        signOutOwner,
        getOwnerToken,
      }}
    >
      {children}
    </OwnerAuthContext.Provider>
  );
}

export function useOwnerAuth(): OwnerAuthContextValue {
  const ctx = useContext(OwnerAuthContext);
  if (!ctx) {
    throw new Error('useOwnerAuth must be used inside OwnerAuthProvider.');
  }
  return ctx;
}
