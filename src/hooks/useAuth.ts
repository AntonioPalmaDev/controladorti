import { useState, useEffect } from 'react';
import { AuthState, UserRole } from '@/types/payment';

const AUTH_KEY = 'ti-payments-auth';

// Token configurations: token -> role mapping
const TOKEN_ROLES: Record<string, UserRole> = {
  'SiHd9edROSA6ePHZhlliBRxmEhe27SZkfa2PfaODUsufsCUabVtLzqvS3MYMk55x': 'master',
  'REGULAR-USER-TOKEN-2026': 'regular',
};

// List of valid tokens
const VALID_TOKENS = Object.keys(TOKEN_ROLES);

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    token: null,
    role: 'regular',
  });

  useEffect(() => {
    const stored = localStorage.getItem(AUTH_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed.token && VALID_TOKENS.includes(parsed.token)) {
          setAuthState({
            isAuthenticated: true,
            token: parsed.token,
            role: TOKEN_ROLES[parsed.token] || 'regular',
          });
        }
      } catch {
        // Fallback for old format (just the token string)
        if (VALID_TOKENS.includes(stored)) {
          const newState: AuthState = {
            isAuthenticated: true,
            token: stored,
            role: TOKEN_ROLES[stored] || 'regular',
          };
          setAuthState(newState);
          localStorage.setItem(AUTH_KEY, JSON.stringify(newState));
        } else {
          localStorage.removeItem(AUTH_KEY);
        }
      }
    }
  }, []);

  const login = (token: string): boolean => {
    if (VALID_TOKENS.includes(token)) {
      const role = TOKEN_ROLES[token] || 'regular';
      const newState: AuthState = { isAuthenticated: true, token, role };
      setAuthState(newState);
      localStorage.setItem(AUTH_KEY, JSON.stringify(newState));
      return true;
    }
    return false;
  };

  const logout = () => {
    setAuthState({ isAuthenticated: false, token: null, role: 'regular' });
    localStorage.removeItem(AUTH_KEY);
  };

  const isMaster = authState.role === 'master';

  return {
    ...authState,
    isMaster,
    login,
    logout,
  };
}
