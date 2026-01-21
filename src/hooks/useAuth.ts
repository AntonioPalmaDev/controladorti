import { useState, useEffect } from 'react';
import { AuthState } from '@/types/payment';

const AUTH_KEY = 'ti-payments-auth';
const VALID_TOKEN = '5XsflECT8RmCmKdxHuMFBtgJmqi1bzzBgDJDZK7hcBhoyRV9s2eOVyA6lqJQ74v1'; 

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    token: null,
  });

  useEffect(() => {
    const stored = localStorage.getItem(AUTH_KEY);
    if (stored === VALID_TOKEN) {
      setAuthState({ isAuthenticated: true, token: stored });
    }
  }, []);

  const login = (token: string): boolean => {
    if (token === VALID_TOKEN) {
      localStorage.setItem(AUTH_KEY, token);
      setAuthState({ isAuthenticated: true, token });
      return true;
    }
    return false;
  };

  const logout = () => {
    localStorage.removeItem(AUTH_KEY);
    setAuthState({ isAuthenticated: false, token: null });
  };

  return {
    isAuthenticated: authState.isAuthenticated,
    login,
    logout,
  };
}
