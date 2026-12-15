import React, { createContext, useContext, useEffect, useState } from 'react';
import { client } from '../lib/client';

interface User {
  id: string;
  email: string;
  name?: string;
  image?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: () => void;
  logout: () => void;
  showLoginModal: boolean;
  setShowLoginModal: (show: boolean) => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  login: () => {},
  logout: () => {},
  showLoginModal: false,
  setShowLoginModal: () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [showLoginModal, setShowLoginModal] = useState(false);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const { data } = await client.auth.getSession();
        setUser(data?.user as User || null);
      } catch (e) {
        console.error('Session check failed', e);
      } finally {
        setLoading(false);
      }
    };
    checkSession();
  }, []);

  const login = () => {
    setShowLoginModal(true);
  };

  const logout = async () => {
    await client.auth.signOut();
    setUser(null);
    window.location.reload();
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, showLoginModal, setShowLoginModal }}>
      {children}
    </AuthContext.Provider>
  );
};
