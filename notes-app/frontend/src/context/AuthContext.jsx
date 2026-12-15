import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api, { clearToken, getToken, setToken } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getToken()));

  const logoutLocal = useCallback(() => {
    clearToken();
    setUser(null);
  }, []);

  useEffect(() => {
    if (!getToken()) return undefined;
    api
      .get('/auth/me')
      .then((r) => setUser(r.data.user))
      .catch(logoutLocal)
      .finally(() => setLoading(false));
    return undefined;
  }, [logoutLocal]);

  useEffect(() => {
    window.addEventListener('auth:logout', logoutLocal);
    return () => window.removeEventListener('auth:logout', logoutLocal);
  }, [logoutLocal]);

  const authenticate = async (path, payload) => {
    const { data } = await api.post(path, payload);
    setToken(data.token);
    setUser(data.user);
  };

  const value = useMemo(
    () => ({
      user,
      loading,
      login: (email, password) => authenticate('/auth/login', { email, password }),
      signup: (name, email, password) => authenticate('/auth/signup', { name, email, password }),
      logout: async () => {
        try {
          await api.post('/auth/logout');
        } finally {
          logoutLocal();
        }
      },
    }),
    [user, loading, logoutLocal]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
