import type { AccountUser } from '@cocartheadless/sdk';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type PropsWithChildren,
} from 'react';

import { cocartClient, ensureSessionRestored } from '../../lib/cocart-client';
import { useCart } from './cart-provider';

interface AuthContextValue {
  user: AccountUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const { refreshCart } = useCart();
  const [user, setUser] = useState<AccountUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    try {
      const response = await cocartClient.account().getProfile();
      setUser(response.toObject().user);
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    (async () => {
      await ensureSessionRestored();
      if (cocartClient.isAuthenticated()) {
        if (cocartClient.jwt().isTokenExpired()) {
          try {
            await cocartClient.jwt().refresh();
          } catch {
            await cocartClient.jwt().clearTokens();
            setIsLoading(false);
            return;
          }
        }
        await loadProfile();
      }
      setIsLoading(false);
    })();
  }, [loadProfile]);

  const login = useCallback(
    async (username: string, password: string) => {
      setError(null);
      setIsLoading(true);
      try {
        await cocartClient.login(username, password);
        await loadProfile();
        await refreshCart();
      } catch (err) {
        // CoCart 2FA plugin support is out of scope, same as next-woo.
        if (err instanceof Error && err.name === 'TwoFactorAuthRequiredError') {
          setError('Two-factor authentication is not supported yet.');
        } else {
          setError(err instanceof Error ? err.message : 'Login failed.');
        }
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [loadProfile, refreshCart],
  );

  const logout = useCallback(async () => {
    await cocartClient.logout();
    setUser(null);
    await refreshCart();
  }, [refreshCart]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        isLoading,
        error,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
