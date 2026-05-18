import { useState, useEffect, type ReactNode } from 'react';
import { AuthContext, type AuthState } from '../lib/auth-context';
import { onAuthStateChange, getSession } from '../lib/auth';
import { supabase } from '../lib/supabase';
import type { Session } from '@supabase/supabase-js';

async function fetchIsAdmin(session: Session): Promise<boolean> {
  const { data, error } = await supabase
    .from('profiles')
    .select('is_admin')
    .eq('id', session.user.id)
    .maybeSingle();
  if (error || !data) return false;
  return !!data.is_admin;
}

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    session: null,
    loading: true,
    isAdmin: false,
  });

  useEffect(() => {
    // Initial load: restore session then fetch admin status
    getSession().then(async (session) => {
      const isAdmin = session ? await fetchIsAdmin(session) : false;
      setState({ user: session?.user ?? null, session, loading: false, isAdmin });
    });

    // On every auth state change (sign in / sign out / token refresh)
    const { data: { subscription } } = onAuthStateChange((_event, session: Session | null) => {
      (async () => {
        const isAdmin = session ? await fetchIsAdmin(session) : false;
        setState({ user: session?.user ?? null, session, loading: false, isAdmin });
      })();
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={state}>
      {children}
    </AuthContext.Provider>
  );
}
