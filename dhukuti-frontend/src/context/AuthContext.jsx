import { createContext, useContext, useState } from 'react';
import { DEMO_USERS } from '../data/seed';
import apiClient from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('dhukuti_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem('dhukuti_token') || null;
  });

  const [backendOffline, setBackendOffline] = useState(false);

  const login = async (email, password, rememberMe = true) => {
    const normalizedEmail = email.trim().toLowerCase();
    // Try backend login first; fall back seamlessly to demo seed if backend is offline
    try {
      const res = await apiClient.post('/login', { email: normalizedEmail, password });
      const { token: apiToken, user: apiUser } = res.data;
      setBackendOffline(false);
      setToken(apiToken);
      setUser(apiUser);
      localStorage.setItem('dhukuti_token', apiToken);
      localStorage.setItem('dhukuti_user', JSON.stringify(apiUser));
      if (!rememberMe) {
        sessionStorage.setItem('dhukuti_session', '1');
      }
      return { ok: true, user: apiUser };
    } catch (err) {
      // If server responded with 401/422, surface invalid credentials
      if (err.response && (err.response.status === 401 || err.response.status === 422)) {
        return {
          ok: false,
          message: err.response.data?.message || 'Invalid email or password.',
        };
      }
      // Network error -> backend offline, check demo seed accounts
      setBackendOffline(true);
      const matched = DEMO_USERS.find(
        (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
      );
      if (!matched) {
        return { ok: false, message: 'Invalid email or password.' };
      }
      const demoToken = `demo-token-${matched.role}`;
      const safeUser = {
        id: matched.id,
        name: matched.name,
        email: matched.email,
        role: matched.role,
        roleLabel: matched.roleLabel,
        memberId: matched.memberId || null,
        memberNo: matched.memberNo || null,
        collectorId: matched.collectorId || null,
        homePath: matched.homePath,
      };
      setToken(demoToken);
      setUser(safeUser);
      localStorage.setItem('dhukuti_token', demoToken);
      localStorage.setItem('dhukuti_user', JSON.stringify(safeUser));
      return { ok: true, user: safeUser, offline: true };
    }
  };

  const loginAsDemoRole = async (role) => {
    const target = DEMO_USERS.find((u) => u.role === role);
    if (!target) return { ok: false, message: 'Unknown demo role.' };
    return login(target.email, target.password, true);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('dhukuti_token');
    localStorage.removeItem('dhukuti_user');
    sessionStorage.removeItem('dhukuti_session');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        backendOffline,
        setBackendOffline,
        login,
        loginAsDemoRole,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
