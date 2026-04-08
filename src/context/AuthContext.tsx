import React, {createContext, useEffect, useState, useCallback} from 'react';
import {Session, User, AuthError} from '@supabase/supabase-js';
import {supabase} from '../lib/supabase';

interface AuthState {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isSubmitting: boolean;
  error: string | null;
}

interface AuthContextType extends AuthState {
  isSubmitting: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  clearError: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({children}: {children: React.ReactNode}) {
  const [state, setState] = useState<AuthState>({
    user: null,
    session: null,
    loading: true,
    isSubmitting: false,
    error: null,
  });

  useEffect(() => {
    // Restore existing session on mount
    supabase.auth.getSession().then(({data: {session}}) => {
      console.log('AuthContext: Initial session restore', {session: !!session});
      setState(prev => ({
        ...prev,
        session,
        user: session?.user ?? null,
        loading: false,
      }));
    });

    // Listen for auth state changes
    const {data: {subscription}} = supabase.auth.onAuthStateChange(
      (event, session) => {
        console.log('AuthContext: onAuthStateChange event', event, {session: !!session});
        setState(prev => ({
          ...prev,
          session,
          user: session?.user ?? null,
          loading: false,
        }));
      },
    );

    return () => subscription.unsubscribe();
  }, []);

  const clearError = useCallback(() => {
    setState(prev => ({...prev, error: null}));
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    console.log('AuthContext: signIn attempt', {email});
    setState(prev => ({...prev, isSubmitting: true, error: null}));
    try {
      const {data, error} = await supabase.auth.signInWithPassword({email, password});
      console.log('AuthContext: signIn response', {data: !!data, error: error?.message});
      if (error) {
        throw error;
      }
      // Note: onAuthStateChange will handle setting the user/session state
      // but we should still set isSubmitting to false if something goes wrong
      // and it didn't trigger an error (e.g. data is null).
      // actually if error is null, onAuthStateChange will take over.
      // but let's be safe.
      setState(prev => ({...prev, isSubmitting: false}));
    } catch (err: any) {
      console.error('AuthContext: signIn caught error', err);
      const message = err?.message || 'An unexpected error occurred';
      setState(prev => ({...prev, isSubmitting: false, error: message}));
    }
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    console.log('AuthContext: signUp attempt', {email});
    setState(prev => ({...prev, isSubmitting: true, error: null}));
    try {
      const {data, error} = await supabase.auth.signUp({email, password});
      console.log('AuthContext: signUp response', {data: !!data, error: error?.message});
      if (error) {
        throw error;
      }
      
      // If email confirmation is disabled, user is logged in immediately (handled by onAuthStateChange)
      // If enabled, user needs to confirm email first
      if (data.user && !data.session) {
        console.log('AuthContext: signUp success but waiting for email confirmation');
        setState(prev => ({
          ...prev,
          isSubmitting: false,
          error: 'Please check your email to confirm your account.',
        }));
      } else {
        setState(prev => ({...prev, isSubmitting: false}));
      }
    } catch (err: any) {
      console.error('AuthContext: signUp caught error', err);
      const message = err?.message || 'An unexpected error occurred';
      setState(prev => ({...prev, isSubmitting: false, error: message}));
    }
  }, []);

  const signOut = useCallback(async () => {
    setState(prev => ({...prev, isSubmitting: true, error: null}));
    try {
      const {error} = await supabase.auth.signOut();
      if (error) {
        throw error;
      }
      setState(prev => ({...prev, isSubmitting: false}));
    } catch (err) {
      const message =
        err instanceof AuthError
          ? err.message
          : 'An unexpected error occurred';
      setState(prev => ({...prev, isSubmitting: false, error: message}));
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        ...state,
        signIn,
        signUp,
        signOut,
        clearError,
      }}>
      {children}
    </AuthContext.Provider>
  );
}
