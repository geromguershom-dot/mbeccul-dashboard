import { createContext, useContext, useState } from 'react';
import { seedData } from '../data/seed';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const s = localStorage.getItem('mbeccul_user');
    return s ? JSON.parse(s) : null;
  });

  const login = (email, password) => {
    const found = seedData.users.find(
      u => u.email === email && u.password === password
    );
    if (found) {
      const { password: _, ...safeUser } = found;
      setUser(safeUser);
      localStorage.setItem('mbeccul_user', JSON.stringify(safeUser));
      return safeUser;
    }
    return null;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('mbeccul_user');
  };

  const isAdmin   = user?.role === 'admin';
  const isManager = user?.role === 'manager';
  const isClient  = user?.role === 'client';

  return (
    <AuthContext.Provider value={{
      user, login, logout,
      isAuthenticated: !!user,
      isAdmin, isManager, isClient,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}