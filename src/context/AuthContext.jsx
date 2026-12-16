/**
 * AuthContext: who is signed in, plus the sign-in / sign-up / sign-out actions.
 * State is seeded synchronously from localStorage so a refresh never flashes the sign-in page.
 * All persistence goes through utils/storage.js.
 */
import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import * as storage from '../utils/storage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => storage.getSessionSync());

  const signIn = useCallback(async (credentials) => {
    const u = await storage.signIn(credentials);
    setUser(u);
    return u;
  }, []);

  // Sign-up creates a *pending* account; the user only becomes signed in after verifyCode().
  const signUp = useCallback((details) => storage.signUp(details), []);

  const verifyCode = useCallback(async (code) => {
    const result = await storage.verifyCode(code);
    if (result.user) setUser(result.user);
    return result;
  }, []);

  const signOut = useCallback(async () => {
    await storage.signOut();
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (patch) => {
    const u = await storage.updateProfile(patch);
    setUser(u);
    return u;
  }, []);

  const value = useMemo(
    () => ({ user, setUser, signIn, signUp, verifyCode, signOut, updateProfile }),
    [user, signIn, signUp, verifyCode, signOut, updateProfile],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
