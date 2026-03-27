import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { publicAnonKey } from '/utils/supabase/info';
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
  accessToken: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  changePassword: (newPassword: string) => Promise<void>;
  getAccessToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  const getSessionUserName = (sessionUser: any): string | null => {
    const raw = sessionUser?.user_metadata?.name;
    return typeof raw === 'string' && raw.trim() ? raw.trim() : null;
  };

  const fetchMe = async (token: string): Promise<{ isAdmin: boolean; name: string | null }> => {
    try {
      const response = await fetchFunctionApi('/auth/me', {
        headers: {
          apikey: publicAnonKey,
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const details = await response.text().catch(() => '');
        // If this fails, it's typically a deployment/config/CORS issue (e.g. function `verify_jwt` + preflight),
        // not "user is not admin". Bubble up a clear error so we don't mislead the user.
        throw new Error(
          `Kunne ikke verifisere admin-tilgang (HTTP ${response.status}). ${details}`.trim(),
        );
      }

      const data = await response.json().catch(() => ({} as any));
      return {
        isAdmin: Boolean((data as any)?.isAdmin),
        name: typeof (data as any)?.name === 'string' ? (data as any).name : null,
      };
    } catch (error) {
      console.error('Error checking admin status:', error);
      throw error;
    }
  };

  useEffect(() => {
    // Check for existing session
    const checkSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          let hasAdminAccess = false;
          let name: string | null = getSessionUserName(session.user);
          try {
            const me = await fetchMe(session.access_token);
            hasAdminAccess = me.isAdmin;
            name = name ?? me.name;
          } catch (error) {
            // Keep the user session but treat admin access as unknown/false until verification succeeds.
            console.error('Admin verification failed for existing session:', error);
          }
          setUser({
            id: session.user.id,
            email: session.user.email || '',
            name,
          });
          setAccessToken(session.access_token);
          setIsAdmin(hasAdminAccess);
        } else {
          setIsAdmin(false);
        }
      } catch (error) {
        console.error('Error checking session:', error);
      } finally {
        setLoading(false);
      }
    };

    checkSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session?.user) {
          let hasAdminAccess = false;
          let name: string | null = getSessionUserName(session.user);
          try {
            const me = await fetchMe(session.access_token);
            hasAdminAccess = me.isAdmin;
            name = name ?? me.name;
          } catch (error) {
            console.error('Admin verification failed after auth state change:', error);
          }
          setUser({
            id: session.user.id,
            email: session.user.email || '',
            name,
          });
          setAccessToken(session.access_token);
          setIsAdmin(hasAdminAccess);
        } else {
          setUser(null);
          setAccessToken(null);
          setIsAdmin(false);
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        throw new Error(error.message);
      }

      if (data.user) {
        const token = data.session?.access_token;
        if (!token) {
          throw new Error('Innlogging mangler tilgangstoken. Prøv igjen.');
        }

        const me = await fetchMe(token);
        if (!me.isAdmin) {
          await supabase.auth.signOut();
          setUser(null);
          setAccessToken(null);
          setIsAdmin(false);
          throw new Error('Denne brukeren har ikke admin-tilgang.');
        }

        const name = getSessionUserName(data.user) ?? me.name;
        setUser({
          id: data.user.id,
          email: data.user.email || '',
          name,
        });
        setAccessToken(token);
        setIsAdmin(true);
      }
    } catch (error: any) {
      console.error('Sign in error:', error);
      throw error;
    }
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
      setAccessToken(null);
      setIsAdmin(false);
    } catch (error) {
      console.error('Sign out error:', error);
      throw error;
    }
  };

  const changePassword = async (newPassword: string) => {
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        throw new Error(error.message);
      }
    } catch (error: any) {
      console.error('Change password error:', error);
      throw error;
    }
  };

  const getAccessToken = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      return session?.access_token || null;
    } catch (error) {
      console.error('Error getting access token:', error);
      return null;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        loading,
        accessToken,
        signIn,
        signOut,
        changePassword,
        getAccessToken,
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
