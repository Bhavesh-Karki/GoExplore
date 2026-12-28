import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, setStoredToken } from '../services/api';

const AuthContext = createContext({
  user: null,
  role: 'GUEST',
  isLoading: true,
  isAuthenticated: false,
  isAdmin: false,
  isClient: false,
  isGuest: true,
  login: async () => {},
  register: async () => {},
  logout: async () => {},
  continueAsGuest: () => {},
  refreshUser: async () => {},
});

const GUEST_FLAG = 'ge_guest_mode';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState('GUEST');
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const data = await apiRequest('/auth/me');
      setUser(data.user || null);
      setRole(data.role || 'GUEST');
    } catch {
      setUser(null);
      setRole('GUEST');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(async ({ email, password }) => {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    if (data.token) setStoredToken(data.token);
    localStorage.removeItem(GUEST_FLAG);
    setUser(data.user);
    setRole(data.role);
    return data;
  }, []);

  const register = useCallback(async ({ name, email, password, accountType, adminCode }) => {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: { name, email, password, accountType, adminCode },
    });
    if (data.token) setStoredToken(data.token);
    localStorage.removeItem(GUEST_FLAG);
    setUser(data.user);
    setRole(data.role);
    return data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch {
      // Clear local session even if server is offline
    }
    setStoredToken(null);
    localStorage.removeItem(GUEST_FLAG);
    setUser(null);
    setRole('GUEST');
  }, []);

  const continueAsGuest = useCallback(() => {
    setStoredToken(null);
    localStorage.setItem(GUEST_FLAG, 'true');
    setUser(null);
    setRole('GUEST');
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isLoading,
        isAuthenticated: Boolean(user),
        isAdmin: role === 'ADMIN',
        isClient: role === 'CLIENT',
        isGuest: role === 'GUEST',
        login,
        register,
        logout,
        continueAsGuest,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
