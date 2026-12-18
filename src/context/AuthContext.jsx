import { useCallback, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { AuthContext } from './useAuth';

const LOCAL_UNLOCKS_KEY = 'resumova_unlocked_templates_v1';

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

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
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
    if (!supabase) throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.');
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  };

  const signUpWithEmail = async (fullName, email, password) => {
    if (!supabase) throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.');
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
    if (!supabase) throw new Error('Supabase is not configured.');
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin,
    });
    if (error) throw error;
  };

  const signInWithGoogle = async () => {
    if (!supabase) throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.');
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    });
    if (error) throw error;
  };

  const signOut = async () => {
    if (!supabase) return;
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
      // Try secure Edge Function verification first; fallback to direct RLS-protected insert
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
        // Fallback to direct insert when Edge Function isn't deployed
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
