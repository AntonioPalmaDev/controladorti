import { useState, useEffect } from 'react';
import { AuthState } from '@/types/payment';

const AUTH_KEY = 'ti-payments-auth';
const VALID_TOKEN = 'SiHd9edROSA6ePHZhlliBRxmEhe27SZkfa2PfaODUsufsCUabVtLzqvS3MYMk55x'; 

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
