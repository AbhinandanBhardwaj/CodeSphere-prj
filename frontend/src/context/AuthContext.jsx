import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

/**
 * Manages the currently signed-in user session for the entire React tree.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore any existing server session on initial page load.
  useEffect(() => {
    let active = true;

    api
      .get('/api/auth/me')
      .then(({ data }) => {
        if (active) setUser(data.user);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,

      async login(identifier, password) {
        const { data } = await api.post('/api/auth/login', { identifier, password });
        setUser(data.user);
        return data;
      },

      async signup(username, email, password) {
        const { data } = await api.post('/api/auth/signup', { username, email, password });
        return data;
      },

      async logout() {
        await api.post('/api/auth/logout');
        setUser(null);
      },

      async refreshUser() {
        const { data } = await api.get('/api/auth/me');
        setUser(data.user);
        return data.user;
      },
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Custom hook to access authentication state and login/logout actions.
 */
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return value;
}
