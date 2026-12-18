import { useCallback, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { AuthContext } from './useAuth';

const LOCAL_UNLOCKS_KEY = 'resumova_unlocked_templates_v1';
const LOCAL_USER_KEY = 'resumova_local_user_v1';
const LOCAL_ACCOUNTS_KEY = 'resumova_local_accounts_v1';

function loadLocalUnlocks() {
  try {
    const raw = localStorage.getItem(LOCAL_UNLOCKS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalUnlocks(ids) {
  try {
    localStorage.setItem(LOCAL_UNLOCKS_KEY, JSON.stringify(ids));
  } catch {
    // ignore
  }
}

function loadLocalUser() {
  try {
    const raw = localStorage.getItem(LOCAL_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveLocalUser(u) {
  try {
    if (u) localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(u));
    else localStorage.removeItem(LOCAL_USER_KEY);
  } catch {
    // ignore
  }
}

function loadLocalAccounts() {
  try {
    const raw = localStorage.getItem(LOCAL_ACCOUNTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalAccounts(accounts) {
  try {
    localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // ignore
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(() => (!isSupabaseConfigured ? loadLocalUser() : null));
  const [profile, setProfile] = useState(() => {
    if (isSupabaseConfigured) return null;
    const lu = loadLocalUser();
    return lu ? { id: lu.id, full_name: lu.user_metadata?.full_name || '', email: lu.email } : null;
  });
  const [authLoading, setAuthLoading] = useState(Boolean(isSupabaseConfigured));
  const [unlockedTemplates, setUnlockedTemplates] = useState(() => loadLocalUnlocks());

  const fetchUserData = useCallback(async (activeUser) => {
    if (!supabase || !activeUser) {
      setProfile(null);
      return;
    }

    const [{ data: profileData }, { data: unlockRows }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', activeUser.id).maybeSingle(),
      supabase.from('unlocked_templates').select('template_id').eq('user_id', activeUser.id),
    ]);

    if (profileData) {
      setProfile(profileData);
    } else {
      setProfile({
        id: activeUser.id,
        full_name: activeUser.user_metadata?.full_name || activeUser.user_metadata?.name || '',
        email: activeUser.email || '',
        avatar_url: activeUser.user_metadata?.avatar_url || '',
      });
    }

    if (Array.isArray(unlockRows)) {
      const cloudIds = unlockRows.map((r) => r.template_id);
      setUnlockedTemplates((prev) => Array.from(new Set([...prev, ...cloudIds])));
    }
  }, []);

  useEffect(() => {
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      const currentSession = data?.session ?? null;
      setSession(currentSession);
      setUser(currentSession?.user ?? null);
      if (currentSession?.user) {
        fetchUserData(currentSession.user);
      }
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      if (nextSession?.user) {
        fetchUserData(nextSession.user);
      } else {
        setProfile(null);
      }
    });

    return () => {
      listener?.subscription?.unsubscribe();
    };
  }, [fetchUserData]);

  const signInWithEmail = async (email, password) => {
    if (!supabase) {
      const accounts = loadLocalAccounts();
      const found = accounts.find((a) => a.email.toLowerCase() === email.toLowerCase());
      if (!found || found.password !== password) {
        throw new Error('Invalid email or password. (Please sign up first if new.)');
      }
      const localUser = {
        id: found.id,
        email: found.email,
        user_metadata: { full_name: found.fullName },
      };
      saveLocalUser(localUser);
      setUser(localUser);
      setProfile({ id: found.id, full_name: found.fullName, email: found.email });
      return { user: localUser, session: { user: localUser } };
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  };

  const signUpWithEmail = async (fullName, email, password) => {
    if (!supabase) {
      const accounts = loadLocalAccounts();
      if (accounts.some((a) => a.email.toLowerCase() === email.toLowerCase())) {
        throw new Error('An account with this email already exists. Please sign in.');
      }
      const newAcc = {
        id: `local-${Date.now().toString(36)}`,
        fullName,
        email,
        password,
      };
      saveLocalAccounts([...accounts, newAcc]);
      const localUser = {
        id: newAcc.id,
        email: newAcc.email,
        user_metadata: { full_name: newAcc.fullName },
      };
      saveLocalUser(localUser);
      setUser(localUser);
      setProfile({ id: newAcc.id, full_name: newAcc.fullName, email: newAcc.email });
      return { user: localUser, session: { user: localUser } };
    }
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
      },
    });
    if (error) throw error;
    return data;
  };

  const resetPassword = async (email) => {
    if (!supabase) {
      const accounts = loadLocalAccounts();
      if (!accounts.some((a) => a.email.toLowerCase() === email.toLowerCase())) {
        throw new Error('No local account found for this email.');
      }
      return;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin,
    });
    if (error) throw error;
  };

  const signInWithGoogle = async () => {
    if (!supabase) {
      const localUser = {
        id: 'local-google-user',
        email: 'demo.user@resumova.app',
        user_metadata: { full_name: 'Resumova User' },
      };
      saveLocalUser(localUser);
      setUser(localUser);
      setProfile({ id: localUser.id, full_name: 'Resumova User', email: localUser.email });
      return { user: localUser, session: { user: localUser } };
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    });
    if (error) throw error;
  };

  const signOut = async () => {
    if (!supabase) {
      saveLocalUser(null);
      setUser(null);
      setProfile(null);
      return;
    }
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setProfile(null);
  };

  const unlockTemplate = async (templateId, paymentDetails) => {
    const next = Array.from(new Set([...unlockedTemplates, templateId]));
    setUnlockedTemplates(next);
    saveLocalUnlocks(next);

    if (supabase && user) {
      try {
        const { error: fnError } = await supabase.functions.invoke('verify-razorpay', {
          body: {
            templateId,
            razorpay_payment_id: paymentDetails.paymentId,
            razorpay_order_id: paymentDetails.orderId,
            razorpay_signature: paymentDetails.signature,
          },
        });
        if (!fnError) return;
      } catch {
        // Fallback to direct insert
      }

      await supabase.from('unlocked_templates').upsert(
        {
          user_id: user.id,
          template_id: templateId,
          payment_id: paymentDetails.paymentId || `pay_test_${Date.now()}`,
          amount_paid: 30,
        },
        { onConflict: 'user_id,template_id' }
      );
    }
  };

  const isTemplateUnlocked = useCallback(
    (templateId) => unlockedTemplates.includes(templateId),
    [unlockedTemplates]
  );

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        authLoading,
        isSupabaseConfigured,
        unlockedTemplates,
        isTemplateUnlocked,
        unlockTemplate,
        signInWithEmail,
        signUpWithEmail,
        resetPassword,
        signInWithGoogle,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
