import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { fetchFunctionApi } from '../lib/functionApi';

interface User {
  id: string;
  email: string;
  name?: string | null;
}

interface AuthContextType {
  user: User | null;
  isAdmin: boolean;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  changePassword: (newPassword: string) => Promise<void>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

async function fetchCurrentUser() {
  const response = await fetchFunctionApi('/auth/me');
  if (response.status === 401) {
    return null;
  }
  if (!response.ok) {
    const details = await response.text().catch(() => '');
    throw new Error(`Could not verify admin session (${response.status}). ${details}`.trim());
  }
  return response.json();
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const refreshSession = async () => {
    try {
      const current = await fetchCurrentUser();
      if (!current) {
        setUser(null);
        setIsAdmin(false);
        return;
      }

      setUser({
        id: current.id,
        email: current.email || '',
        name: current.name ?? null,
      });
      setIsAdmin(Boolean(current.isAdmin));
    } catch (error) {
      console.error('Error checking session:', error);
      setUser(null);
      setIsAdmin(false);
    }
  };

  useEffect(() => {
    const checkSession = async () => {
      try {
        await refreshSession();
      } finally {
        setLoading(false);
      }
    };

    checkSession();
  }, []);

  const signIn = async (email: string, password: string) => {
    const response = await fetchFunctionApi('/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        password,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error || 'Feil e-post eller passord.');
    }

    const current = await response.json();
    setUser({
      id: current.id,
      email: current.email || '',
      name: current.name ?? null,
    });
    setIsAdmin(Boolean(current.isAdmin));
  };

  const signOut = async () => {
    try {
      await fetchFunctionApi('/auth/logout', {
        method: 'POST',
      });
    } finally {
      setUser(null);
      setIsAdmin(false);
    }
  };

  const changePassword = async (newPassword: string) => {
    const response = await fetchFunctionApi('/auth/password', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        password: newPassword,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error || 'Could not update password.');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        loading,
        signIn,
        signOut,
        changePassword,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
