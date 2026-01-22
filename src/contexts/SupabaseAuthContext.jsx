import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';

const AuthContext = createContext(undefined);

export const AuthProvider = ({ children }) => {
  const { toast } = useToast();

  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  const handleSession = useCallback(async (currentSession) => {
    setSession(currentSession);
    setUser(currentSession?.user ?? null);
    setLoading(false);
  }, []);

  useEffect(() => {
    let mounted = true;

    const getSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
           throw error;
        }
        
        if (mounted) {
            handleSession(session);
        }
      } catch (error) {
        console.error("Error getting session:", error);
        
        // Specific handling for Invalid Refresh Token errors
        // This happens when the local token is stale or has been revoked
        const isRefreshTokenError = error.message && (
          error.message.includes("Invalid Refresh Token") || 
          error.message.includes("Refresh Token Not Found")
        );

        if (isRefreshTokenError) {
          console.warn("Refresh token invalid. Forcing local session cleanup.");
          // Force sign out to clear the invalid token from local storage immediately
          // preventing infinite loops or stuck states
          await supabase.auth.signOut().catch(console.error);
        }

        if (mounted) {
            // Ensure app doesn't get stuck in loading state
            // Treat this as "User is logged out"
            setSession(null);
            setUser(null);
            setLoading(false);
        }
      }
    };

    getSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log(`Auth event: ${event}`);
        
        if (mounted) {
          if (event === 'SIGNED_OUT') {
            setUser(null);
            setSession(null);
            setLoading(false);
            // Clear extra items that might hang around
            localStorage.removeItem('sb-access-token');
            localStorage.removeItem('sb-refresh-token');
          } else if (event === 'TOKEN_REFRESHED' || event === 'SIGNED_IN' || event === 'INITIAL_SESSION') {
             handleSession(session);
          } else if (event === 'USER_UPDATED') {
             handleSession(session);
          }
        }
      }
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [handleSession]);

  const signUp = useCallback(async (email, password, options) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options,
    });

    if (error) {
      toast({
        variant: "destructive",
        title: "Sign up Failed",
        description: error.message || "Something went wrong",
      });
    }

    return { error };
  }, [toast]);

  const signIn = useCallback(async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      // Check specifically for the refresh token error during sign in
      if (error.message.includes("Refresh Token Not Found")) {
          // If this happens during explicit sign-in, it's rare, but we should ensure storage is clean
          await supabase.auth.signOut();
      }

      toast({
        variant: "destructive",
        title: "Sign in Failed",
        description: error.message || "Something went wrong",
      });
    }

    return { error };
  }, [toast]);

  const signOut = useCallback(async () => {
    try {
      // 1. Clear local state immediately to give instant feedback
      setUser(null);
      setSession(null);
      
      // 2. Attempt server-side sign out
      const { error } = await supabase.auth.signOut();

      // 3. Handle specific errors
      if (error) {
        // These errors indicate the session is already gone, which is fine for logout.
        // We suppress them to avoid confusing the user.
        if (error.message.includes("Session from session_id claim in JWT does not exist") || 
            error.message.includes("Auth session missing") ||
            error.message.includes("Invalid Refresh Token") ||
            error.message.includes("Refresh Token Not Found")) {
          return { error: null };
        }
        
        console.error("Sign out error:", error);
        toast({
          variant: "destructive",
          title: "Notice",
          description: "Logged out locally, but server reported: " + error.message,
        });
        return { error };
      }

      return { error: null };
    } catch (err) {
      console.error("Unexpected error during sign out:", err);
      // Ensure local state is cleared even if unexpected error
      setUser(null);
      setSession(null);
      return { error: null };
    }
  }, [toast]);

  const value = useMemo(() => ({
    user,
    session,
    loading,
    signUp,
    signIn,
    signOut,
  }), [user, session, loading, signUp, signIn, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};