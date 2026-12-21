import { useCallback, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { AuthContext } from './useAuth';

const LOCAL_UNLOCKS_KEY = 'cvsetu_unlocked_templates_v1';
const LOCAL_USER_KEY = 'cvsetu_local_user_v1';
const LOCAL_ACCOUNTS_KEY = 'cvsetu_local_accounts_v1';
const LOCAL_CLOUD_KEY = 'cvsetu_local_cloud_resumes_v1';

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
    return lu
      ? {
          id: lu.id,
          full_name: lu.user_metadata?.full_name || '',
          email: lu.email,
          avatar_url: lu.user_metadata?.avatar_url || '',
        }
      : null;
  });
  const [authLoading, setAuthLoading] = useState(Boolean(isSupabaseConfigured));
  const [unlockedTemplates, setUnlockedTemplates] = useState(() => loadLocalUnlocks());
  const [profileModalOpen, setProfileModalOpen] = useState(false);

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
      const nowIso = new Date().toISOString();
      const updatedAccounts = accounts.map((a) =>
        a.id === found.id ? { ...a, lastLoginAt: nowIso } : a
      );
      saveLocalAccounts(updatedAccounts);
      const localUser = {
        id: found.id,
        email: found.email,
        user_metadata: { full_name: found.fullName, avatar_url: found.avatarUrl || '' },
      };
      saveLocalUser(localUser);
      setUser(localUser);
      setProfile({
        id: found.id,
        full_name: found.fullName,
        email: found.email,
        avatar_url: found.avatarUrl || '',
      });
      return { user: localUser, session: { user: localUser } };
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  };

  const signUpWithEmail = async (fullName, email, password, avatarUrl = '') => {
    if (!supabase) {
      const accounts = loadLocalAccounts();
      if (accounts.some((a) => a.email.toLowerCase() === email.toLowerCase())) {
        throw new Error('An account with this email already exists. Please sign in.');
      }
      const nowIso = new Date().toISOString();
      const newAcc = {
        id: `local-${Date.now().toString(36)}`,
        fullName,
        email,
        password,
        avatarUrl,
        provider: 'Direct Signup',
        createdAt: nowIso,
        lastLoginAt: nowIso,
      };
      saveLocalAccounts([...accounts, newAcc]);
      const localUser = {
        id: newAcc.id,
        email: newAcc.email,
        user_metadata: { full_name: newAcc.fullName, avatar_url: avatarUrl },
      };
      saveLocalUser(localUser);
      setUser(localUser);
      setProfile({
        id: newAcc.id,
        full_name: newAcc.fullName,
        email: newAcc.email,
        avatar_url: avatarUrl,
      });
      return { user: localUser, session: { user: localUser } };
    }
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, avatar_url: avatarUrl },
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
      const nowIso = new Date().toISOString();
      const accounts = loadLocalAccounts();
      const existingIdx = accounts.findIndex((a) => a.id === 'local-google-user');
      const googleAcc = {
        id: 'local-google-user',
        fullName: existingIdx >= 0 ? accounts[existingIdx].fullName || 'CVSetu User' : 'CVSetu User',
        email: 'demo.user@cvsetu.app',
        avatarUrl: existingIdx >= 0 ? accounts[existingIdx].avatarUrl || '' : '',
        provider: 'Google',
        createdAt: existingIdx >= 0 ? accounts[existingIdx].createdAt || nowIso : nowIso,
        lastLoginAt: nowIso,
      };
      const nextAccounts =
        existingIdx >= 0
          ? accounts.map((a, i) => (i === existingIdx ? googleAcc : a))
          : [googleAcc, ...accounts];
      saveLocalAccounts(nextAccounts);
      const localUser = {
        id: googleAcc.id,
        email: googleAcc.email,
        app_metadata: { provider: 'google' },
        user_metadata: { full_name: googleAcc.fullName, avatar_url: googleAcc.avatarUrl },
      };
      saveLocalUser(localUser);
      setUser(localUser);
      setProfile({
        id: localUser.id,
        full_name: googleAcc.fullName,
        email: localUser.email,
        avatar_url: googleAcc.avatarUrl,
      });
      return { user: localUser, session: { user: localUser } };
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    });
    if (error) throw error;
    return null;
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

  const updateProfile = async ({ fullName, email, avatarUrl }) => {
    if (!user) throw new Error('Not signed in.');
    if (!supabase) {
      const accounts = loadLocalAccounts();
      const updatedAccounts = accounts.map((a) =>
        a.id === user.id
          ? {
              ...a,
              fullName: fullName ?? a.fullName,
              email: email ?? a.email,
              avatarUrl: avatarUrl !== undefined ? avatarUrl : a.avatarUrl,
            }
          : a
      );
      saveLocalAccounts(updatedAccounts);
      const nextUser = {
        ...user,
        email: email ?? user.email,
        user_metadata: {
          ...user.user_metadata,
          full_name: fullName ?? user.user_metadata?.full_name,
          avatar_url: avatarUrl !== undefined ? avatarUrl : user.user_metadata?.avatar_url,
        },
      };
      saveLocalUser(nextUser);
      setUser(nextUser);
      setProfile({
        id: user.id,
        full_name: nextUser.user_metadata.full_name || '',
        email: nextUser.email,
        avatar_url: nextUser.user_metadata.avatar_url || '',
      });
      return;
    }

    const { error: authErr } = await supabase.auth.updateUser({
      email: email && email !== user.email ? email : undefined,
      data: {
        full_name: fullName,
        avatar_url: avatarUrl,
      },
    });
    if (authErr) throw authErr;

    const { data: updatedRow, error: dbErr } = await supabase
      .from('profiles')
      .upsert({
        id: user.id,
        full_name: fullName,
        email: email || user.email,
        avatar_url: avatarUrl,
      })
      .select()
      .single();
    if (dbErr) throw dbErr;
    setProfile(updatedRow);
  };

  const isGoogleUser = Boolean(
    user &&
      (user.id === 'local-google-user' ||
        user.app_metadata?.provider === 'google' ||
        (Array.isArray(user.identities) &&
          user.identities.some((i) => i.provider === 'google') &&
          !user.identities.some((i) => i.provider === 'email')))
  );

  const changePassword = async (currentPassword, newPassword) => {
    if (!user) throw new Error('Not signed in.');
    if (isGoogleUser) {
      throw new Error('Password cannot be changed for accounts signed in with Google.');
    }
    if (!currentPassword) {
      throw new Error('Please enter your current password.');
    }
    if (!newPassword || newPassword.length < 6) {
      throw new Error('New password must be at least 6 characters.');
    }
    if (!supabase) {
      const accounts = loadLocalAccounts();
      const existing = accounts.find((a) => a.id === user.id);
      if (existing && existing.password !== currentPassword) {
        throw new Error('Current password is incorrect.');
      }
      if (existing) {
        saveLocalAccounts(accounts.map((a) => (a.id === user.id ? { ...a, password: newPassword } : a)));
      } else {
        saveLocalAccounts([
          ...accounts,
          {
            id: user.id,
            fullName: user.user_metadata?.full_name || 'CVSetu User',
            email: user.email || '',
            password: newPassword,
            avatarUrl: user.user_metadata?.avatar_url || '',
          },
        ]);
      }
      return;
    }
    const { error: verifyErr } = await supabase.auth.signInWithPassword({
      email: user.email || '',
      password: currentPassword,
    });
    if (verifyErr) {
      throw new Error('Current password is incorrect.');
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw error;
  };

  const deleteProfile = async () => {
    if (!user) throw new Error('Not signed in.');
    if (!supabase) {
      saveLocalAccounts(loadLocalAccounts().filter((a) => a.id !== user.id));
      try {
        const rawCloud = localStorage.getItem(LOCAL_CLOUD_KEY);
        if (rawCloud) {
          const rows = JSON.parse(rawCloud).filter((r) => r.user_id !== user.id);
          localStorage.setItem(LOCAL_CLOUD_KEY, JSON.stringify(rows));
        }
      } catch {
        // ignore
      }
      saveLocalUser(null);
      setUser(null);
      setProfile(null);
      return;
    }

    await supabase.from('resumes').delete().eq('user_id', user.id);
    await supabase.from('unlocked_templates').delete().eq('user_id', user.id);
    await supabase.from('profiles').delete().eq('id', user.id);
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
        isGoogleUser,
        updateProfile,
        changePassword,
        deleteProfile,
        profileModalOpen,
        openProfileModal: () => setProfileModalOpen(true),
        closeProfileModal: () => setProfileModalOpen(false),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
