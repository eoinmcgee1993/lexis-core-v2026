import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';

// The Supabase client is loaded on demand, not imported (17 Dec 2026). It
// was the largest thing in the main bundle (auth-js, postgrest-js,
// realtime-js, storage-js...), and every marketing visitor downloaded and
// parsed it before the page could run, for a session check only /app,
// /studio, /auth and the pricing page's checkout button use. Importing it
// here kicks off one shared chunk download on mount, after first paint; the
// session still resolves on every page, just without blocking the bundle.
// LexisApp and StudioPage import supabaseClient directly, which is fine:
// they are lazy chunks themselves and share the same client chunk.
let clientPromise;
const getSupabase = () => {
  clientPromise ??= import('../lib/supabaseClient').then((m) => m.supabase);
  return clientPromise;
};

const AuthContext = createContext(undefined);

// Wraps the whole app. Holds the Supabase session (JWT used as the
// Authorization: Bearer header against the backend) and the matching
// `profiles` row (created automatically by the on_auth_user_created
// trigger — see backend/supabase-schema.sql).
export function AuthProvider({ children }) {
  const [session, setSession] = useState(undefined); // undefined = still checking
  const [profile, setProfile] = useState(null);

  // Resolves with the session once the first check has finished, so a
  // click that lands before then (the pricing page's checkout button) waits
  // for the real answer instead of treating "still checking" as signed out.
  const sessionReady = useRef(null);
  if (!sessionReady.current) {
    let resolve;
    sessionReady.current = { promise: new Promise((r) => { resolve = r; }), resolve };
  }

  const loadProfile = useCallback(async (userId) => {
    const supabase = await getSupabase();
    const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single();
    if (error) {
      console.error('[LEXIS] Failed to load profile:', error);
      setProfile(null);
    } else {
      setProfile(data);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    let listener;
    getSupabase().then((supabase) => {
      if (cancelled) return;
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (cancelled) return;
        setSession(session);
        sessionReady.current.resolve(session);
        if (session?.user) loadProfile(session.user.id);
      });

      ({ data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
        setSession(session);
        if (session?.user) {
          loadProfile(session.user.id);
        } else {
          setProfile(null);
        }
      }));
    });

    return () => {
      cancelled = true;
      listener?.subscription.unsubscribe();
    };
  }, [loadProfile]);

  const waitForSession = useCallback(() => sessionReady.current.promise, []);

  const signIn = async (email, password) => {
    const supabase = await getSupabase();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  };

  const signUp = async (email, password, fullName) => {
    const supabase = await getSupabase();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        // Without this, Supabase falls back to whatever "Site URL" is set
        // in the project's Auth settings — on this project that's still
        // the default http://localhost:3000, so every confirmation email
        // sent a link that only ever worked on a laptop with a local dev
        // server running (reported live: a phone browser hitting
        // localhost:3000 got ERR_CONNECTION_REFUSED, blocking sign-up
        // entirely). window.location.origin is whatever this page is
        // actually running on — production, a Vercel preview, or
        // localhost in local dev — so this stays correct without
        // hardcoding a domain. NOTE: Supabase also requires this exact
        // origin to be present in Authentication → URL Configuration →
        // Redirect URLs in the dashboard, or it silently ignores this and
        // falls back to Site URL anyway — that allowlist entry can't be
        // set from application code, only the dashboard.
        emailRedirectTo: `${window.location.origin}/auth`
      }
    });
    if (error) throw error;
    // Anti-enumeration behavior baked into Supabase Auth: signing up with
    // an email that's already registered and confirmed returns a 200 with
    // no error, not a 4xx — it returns the existing user with an empty
    // `identities` array instead of creating a new one, and (confirmed
    // live: reported as "the confirmation email never arrives") sends no
    // email at all, since there's nothing left to confirm. Silently
    // treating that as ordinary success meant the UI told a user with an
    // existing account to "check your email" for a message that was never
    // going to come. This is the documented way to detect that case
    // client-side without an explicit "already registered" error that
    // would itself leak account existence to anyone probing emails.
    if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      const err = new Error('An account already exists for this email. Try signing in instead.');
      err.code = 'already_registered';
      throw err;
    }
  };

  // One-tap Google sign-in (3 Oct 2026). Email + password + a confirmation
  // email is three steps a first-time visitor can abandon at; Google is one.
  // It is a full-page redirect, so CSP is untouched (navigation isn't
  // governed by connect-src), and the code exchange on return goes to the
  // same supabase.co origin connect-src already allows. It lands on /auth,
  // the URL already in the dashboard's Redirect URLs allowlist for the
  // email flow, and AuthPage forwards a signed-in session to /app. New
  // accounts still get a profiles row from the on_auth_user_created
  // trigger; Google supplies full_name in the user metadata it reads.
  const signInWithGoogle = async () => {
    const supabase = await getSupabase();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth` }
    });
    if (error) throw error;
  };

  const signOut = async () => {
    const supabase = await getSupabase();
    await supabase.auth.signOut();
  };

  const refreshProfile = useCallback(() => {
    if (session?.user) loadProfile(session.user.id);
  }, [session, loadProfile]);

  const value = {
    session,
    user: session?.user ?? null,
    profile,
    loading: session === undefined,
    signIn,
    signUp,
    signInWithGoogle,
    signOut,
    refreshProfile,
    waitForSession
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (ctx === undefined) {
    throw new Error('useAuth must be used within an <AuthProvider>');
  }
  return ctx;
}
