import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AuthContext, type AuthContextType, type AuthUser } from './AuthContext.ts';
import { DEV_AUTH_BYPASS, DEV_BYPASS_SUSPENDED_KEY } from './authConfig.ts';
import {
  devLogin,
  getCurrentUser,
  getStoredAccessToken,
  loginUser,
  logoutUser,
  registerUser,
  setStoredAccessToken,
} from '../api/apiClient.ts';
import type { TokenResponse } from '../types/index.ts';

const REDIRECT_STORAGE_KEY = 'secureshare_intended_path';

function isDevBypassActive(): boolean {
  if (!DEV_AUTH_BYPASS) return false;
  try {
    return sessionStorage.getItem(DEV_BYPASS_SUSPENDED_KEY) !== '1';
  } catch {
    return true;
  }
}

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(
    () => Boolean(getStoredAccessToken()) || isDevBypassActive()
  );
  const [error, setError] = useState<string | null>(null);
  const devLoginPromiseRef = useRef<Promise<TokenResponse> | null>(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const getAccessToken = useCallback(() => {
    return getStoredAccessToken();
  }, []);

  // Hydrate user profile on initial load if a session token exists, or
  // automatically sign in with the demo user in local dev bypass mode.
  useEffect(() => {
    let cancelled = false;
    const token = getStoredAccessToken();

    const hydrateProfile = async () => {
      const profile = await getCurrentUser();
      if (cancelled) return;
      setUser({
        id: profile.id,
        name: profile.name,
        email: profile.email,
        username: profile.username || profile.email,
      });
    };

    if (token) {
      hydrateProfile()
        .catch(() => {
          if (!cancelled) {
            setStoredAccessToken(null);
            setUser(null);
          }
        })
        .finally(() => {
          if (!cancelled) setIsLoading(false);
        });
      return () => {
        cancelled = true;
      };
    }

    if (!isDevBypassActive()) {
      setIsLoading(false);
      return;
    }

    if (!devLoginPromiseRef.current) {
      devLoginPromiseRef.current = devLogin();
    }

    devLoginPromiseRef.current
      .then(() => hydrateProfile())
      .catch(() => {
        if (!cancelled) {
          setStoredAccessToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(
    async (identifier: string, password: string, redirectPath?: string) => {
      setError(null);
      setIsLoading(true);
      try {
        const tokenRes = await loginUser({ identifier, password });
        setStoredAccessToken(tokenRes.access_token);
        sessionStorage.removeItem(DEV_BYPASS_SUSPENDED_KEY);

        // Fetch user profile
        const profile = await getCurrentUser();
        setUser({
          id: profile.id,
          name: profile.name,
          email: profile.email,
          username: profile.username || profile.email,
        });

        const target =
          redirectPath || sessionStorage.getItem(REDIRECT_STORAGE_KEY) || '/';
        sessionStorage.removeItem(REDIRECT_STORAGE_KEY);
        window.location.href = target;
      } catch (err: unknown) {
        const errObj = err as Error;
        setError(errObj.message || 'Login failed. Please verify your credentials.');
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const register = useCallback(
    async (name: string, email: string, password: string, redirectPath?: string) => {
      setError(null);
      setIsLoading(true);
      try {
        await registerUser({ name, email, password });
        // Automatically log in newly registered user
        await login(email, password, redirectPath);
      } catch (err: unknown) {
        const errObj = err as Error;
        setError(errObj.message || 'Registration failed. Please check input requirements.');
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [login]
  );

  const logout = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      await logoutUser();
    } finally {
      setStoredAccessToken(null);
      setUser(null);
      sessionStorage.removeItem(REDIRECT_STORAGE_KEY);
      // Let an explicit logout reach the login page even in dev auto-login mode.
      try {
        sessionStorage.setItem(DEV_BYPASS_SUSPENDED_KEY, '1');
      } catch {
        // Ignore storage errors
      }
      setIsLoading(false);
      window.location.href = '/login';
    }
  }, []);

  const updateUser = useCallback((updatedFields: Partial<AuthUser>) => {
    setUser((prev) => (prev ? { ...prev, ...updatedFields } : null));
  }, []);

  const contextValue = useMemo<AuthContextType>(
    () => ({
      isAuthenticated: Boolean(user && getStoredAccessToken()),
      user,
      isLoading,
      error,
      login,
      register,
      logout,
      getAccessToken,
      clearError,
      updateUser,
    }),
    [user, isLoading, error, login, register, logout, getAccessToken, clearError, updateUser]
  );

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
}
