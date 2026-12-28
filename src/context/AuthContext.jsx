import { useCallback, useEffect, useRef, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  adminChangePasswordApi,
  adminGetMeApi,
  adminLoginApi,
  adminLogoutApi,
  adminUpdateProfileApi,
  changePasswordApi,
  clearStoredAdminTokens,
  clearStoredTokens,
  forgotPasswordApi,
  getMeApi,
  getMyUnlocksApi,
  getProfileApi,
  getStoredAccessToken,
  getStoredAdminAccessToken,
  getStoredAdminRefreshToken,
  getStoredRefreshToken,
  googleAuthApi,
  logoutApi,
  recordTemplateUnlockApi,
  resetPasswordApi,
  signinApi,
  signupApi,
  updateProfileApi,
} from '../lib/authApi';
import { AuthContext } from './useAuth';

const LOCAL_UNLOCKS_KEY = 'cvsetu_unlocked_templates_v1';
const LOCAL_CLOUD_KEY = 'cvsetu_local_cloud_resumes_v1';
const GOOGLE_CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();

function computeTwoMonthExpiry(fromDate = new Date()) {
  const d = new Date(fromDate);
  d.setMonth(d.getMonth() + 2);
  return d.toISOString();
}

function loadActiveUnlockRecords() {
  try {
    const raw = localStorage.getItem(LOCAL_UNLOCKS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    const now = Date.now();
    let changed = false;
    const active = [];
    for (const item of parsed) {
      if (typeof item === 'string') {
        changed = true;
        active.push({
          templateId: item,
          unlockedAt: new Date().toISOString(),
          expiresAt: computeTwoMonthExpiry(),
        });
      } else if (item && item.templateId) {
        const expMs = item.expiresAt ? new Date(item.expiresAt).getTime() : 0;
        if (expMs > now) {
          active.push(item);
        } else {
          changed = true;
        }
      }
    }
    if (changed) {
      localStorage.setItem(LOCAL_UNLOCKS_KEY, JSON.stringify(active));
    }
    return active;
  } catch {
    return [];
  }
}

function loadLocalUnlocks() {
  return loadActiveUnlockRecords().map((r) => r.templateId);
}

function saveLocalUnlocks(records) {
  try {
    localStorage.setItem(LOCAL_UNLOCKS_KEY, JSON.stringify(records));
  } catch {
    // ignore
  }
}

function normalizeBackendUser(apiUser) {
  if (!apiUser) return null;
  const providers = Array.isArray(apiUser.authProviders) && apiUser.authProviders.length > 0
    ? apiUser.authProviders
    : ['local'];
  const primaryProvider =
    providers.includes('google') && !providers.includes('local') ? 'google' : providers[0];

  return {
    ...apiUser,
    id: apiUser.id || apiUser._id,
    email: apiUser.email || '',
    app_metadata: {
      provider: primaryProvider,
      providers,
    },
    user_metadata: {
      full_name: apiUser.name || '',
      name: apiUser.name || '',
      avatar_url: apiUser.avatar || '',
    },
  };
}

function toProfileObject(apiUser) {
  if (!apiUser) return null;
  return {
    id: apiUser.id || apiUser._id,
    full_name: apiUser.name || '',
    email: apiUser.email || '',
    avatar_url: apiUser.avatar || '',
    role: apiUser.role || 'user',
    authProviders: apiUser.authProviders || ['local'],
    isEmailVerified: Boolean(apiUser.isEmailVerified),
  };
}

function waitForGoogleOAuth(timeoutMs = 3500) {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.oauth2) {
      resolve(window.google.accounts.oauth2);
      return;
    }
    const start = Date.now();
    const timer = setInterval(() => {
      if (window.google?.accounts?.oauth2) {
        clearInterval(timer);
        resolve(window.google.accounts.oauth2);
      } else if (Date.now() - start >= timeoutMs) {
        clearInterval(timer);
        reject(new Error('Google Sign-In script failed to load. Please refresh and try again.'));
      }
    }, 100);
  });
}

function requestGoogleAccessToken(clientId) {
  return new Promise((resolve, reject) => {
    waitForGoogleOAuth()
      .then((oauth2) => {
        const tokenClient = oauth2.initTokenClient({
          client_id: clientId,
          scope: 'openid email profile',
          callback: (tokenResponse) => {
            if (tokenResponse?.error) {
              reject(new Error(tokenResponse.error_description || tokenResponse.error || 'Google sign-in was cancelled.'));
              return;
            }
            if (!tokenResponse?.access_token) {
              reject(new Error('Did not receive Google access token.'));
              return;
            }
            resolve(tokenResponse.access_token);
          },
          error_callback: (err) => {
            reject(new Error(err?.message || 'Google sign-in popup was closed or blocked.'));
          },
        });
        tokenClient.requestAccessToken({ prompt: 'select_account' });
      })
      .catch(reject);
  });
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(() =>
    Boolean(getStoredAccessToken() || getStoredRefreshToken())
  );
  const [adminUser, setAdminUser] = useState(null);
  const [adminProfile, setAdminProfile] = useState(null);
  const [adminAuthLoading, setAdminAuthLoading] = useState(() =>
    Boolean(getStoredAdminAccessToken() || getStoredAdminRefreshToken())
  );
  const [unlockedTemplates, setUnlockedTemplates] = useState(() => loadLocalUnlocks());
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [authTransitionMessage, setAuthTransitionMessage] = useState('');
  const transitionTimerRef = useRef(null);

  const triggerAuthTransition = useCallback((message = '') => {
    setAuthTransitionMessage(message);
    if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
    transitionTimerRef.current = setTimeout(() => {
      setAuthTransitionMessage('');
      transitionTimerRef.current = null;
    }, 500);
  }, []);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
    };
  }, []);

  const applyAuthenticatedUser = useCallback((apiUser) => {
    const normalized = normalizeBackendUser(apiUser);
    const nextProfile = toProfileObject(apiUser);
    setUser(normalized);
    setProfile(nextProfile);
    setSession(normalized ? { user: normalized, accessToken: getStoredAccessToken() } : null);
    if (normalized && getStoredAccessToken()) {
      getMyUnlocksApi()
        .then((res) => {
          const remoteIds = res?.data?.unlockedTemplates;
          if (!Array.isArray(remoteIds) || remoteIds.length === 0) return;
          const existing = loadActiveUnlockRecords();
          const map = new Map(existing.map((r) => [r.templateId, r]));
          const nowIso = new Date().toISOString();
          const expiresAt = computeTwoMonthExpiry(new Date(nowIso));
          for (const tid of remoteIds) {
            if (!map.has(tid)) {
              map.set(tid, { templateId: tid, unlockedAt: nowIso, expiresAt });
            }
          }
          const merged = Array.from(map.values());
          saveLocalUnlocks(merged);
          setUnlockedTemplates(merged.map((r) => r.templateId));
        })
        .catch(() => { });
    }
    return normalized;
  }, []);

  const clearAuthState = useCallback(() => {
    clearStoredTokens();
    setUser(null);
    setProfile(null);
    setSession(null);
  }, []);

  const applyAuthenticatedAdmin = useCallback((apiUser) => {
    const normalized = normalizeBackendUser(apiUser);
    const nextProfile = toProfileObject(apiUser);
    setAdminUser(normalized);
    setAdminProfile(nextProfile);
    return normalized;
  }, []);

  const clearAdminAuthState = useCallback(() => {
    clearStoredAdminTokens();
    setAdminUser(null);
    setAdminProfile(null);
  }, []);

  // Restore member session on mount via GET /api/v1/auth/me
  useEffect(() => {
    const hasTokens = Boolean(getStoredAccessToken() || getStoredRefreshToken());
    if (!hasTokens) {
      return;
    }

    let active = true;
    getMeApi()
      .then((res) => {
        if (!active) return;
        const apiUser = res?.data?.user;
        if (apiUser) {
          applyAuthenticatedUser(apiUser);
        } else {
          clearAuthState();
        }
      })
      .catch(() => {
        if (active) clearAuthState();
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, [applyAuthenticatedUser, clearAuthState]);

  // Restore admin session on mount via GET /api/v1/admin/me (independent of member session)
  useEffect(() => {
    const hasAdminTokens = Boolean(getStoredAdminAccessToken() || getStoredAdminRefreshToken());
    if (!hasAdminTokens) {
      return;
    }

    let active = true;
    adminGetMeApi()
      .then((res) => {
        if (!active) return;
        const apiUser = res?.data?.user;
        if (apiUser && apiUser.role === 'super_admin') {
          applyAuthenticatedAdmin(apiUser);
        } else {
          clearAdminAuthState();
        }
      })
      .catch(() => {
        if (active) clearAdminAuthState();
      })
      .finally(() => {
        if (active) setAdminAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, [applyAuthenticatedAdmin, clearAdminAuthState]);

  const refreshProfile = useCallback(async () => {
    const res = await getProfileApi();
    const apiUser = res?.data?.user;
    if (apiUser) {
      return applyAuthenticatedUser(apiUser);
    }
    return null;
  }, [applyAuthenticatedUser]);

  const signInWithEmail = async (email, password) => {
    const res = await signinApi({ email, password });
    const normalized = applyAuthenticatedUser(res?.data?.user);
    triggerAuthTransition('Signing you in...');
    return {
      user: normalized,
      session: { user: normalized, accessToken: res?.data?.accessToken },
    };
  };

  const signInAsAdmin = async (email, password) => {
    const res = await adminLoginApi({ email, password });
    const normalized = applyAuthenticatedAdmin(res?.data?.user);
    triggerAuthTransition('Signing in to Admin...');
    return {
      user: normalized,
      session: { user: normalized, accessToken: res?.data?.accessToken },
    };
  };

  const signOutAdmin = async () => {
    triggerAuthTransition('Signing out...');
    await adminLogoutApi();
    clearAdminAuthState();
  };

  const updateAdminProfile = async ({ fullName, avatarUrl }) => {
    if (!adminUser) throw new Error('Admin not signed in.');
    const payload = {};
    if (fullName !== undefined) payload.name = fullName;
    if (avatarUrl !== undefined) payload.avatar = avatarUrl;
    const res = await adminUpdateProfileApi(payload);
    if (res?.data?.user) {
      applyAuthenticatedAdmin(res.data.user);
    }
  };

  const changeAdminPassword = async (currentPassword, newPassword) => {
    if (!adminUser) throw new Error('Admin not signed in.');
    const res = await adminChangePasswordApi({ currentPassword, newPassword });
    if (res?.data?.user) {
      applyAuthenticatedAdmin(res.data.user);
    }
  };

  const signUpWithEmail = async (fullName, email, password, avatarUrl = '') => {
    const res = await signupApi({ name: fullName, email, password });
    let apiUser = res?.data?.user;

    if (avatarUrl) {
      try {
        const updated = await updateProfileApi({ avatar: avatarUrl });
        if (updated?.data?.user) {
          apiUser = updated.data.user;
        }
      } catch {
        // Keep signup successful even if optional avatar upload exceeds backend limits
      }
    }

    const normalized = applyAuthenticatedUser(apiUser);
    triggerAuthTransition('Creating your session...');
    return {
      user: normalized,
      session: { user: normalized, accessToken: res?.data?.accessToken },
    };
  };

  const resetPassword = async (email) => {
    return forgotPasswordApi({ email });
  };

  const confirmResetPassword = async (token, newPassword) => {
    return resetPasswordApi({ token, newPassword });
  };

  const signInWithGoogle = async () => {
    if (!GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID.includes('your_google_client_id')) {
      throw new Error(
        'Google Sign-In is not configured. Set VITE_GOOGLE_CLIENT_ID in your frontend .env file.'
      );
    }

    const googleAccessToken = await requestGoogleAccessToken(GOOGLE_CLIENT_ID);
    const res = await googleAuthApi({ accessToken: googleAccessToken });
    const normalized = applyAuthenticatedUser(res?.data?.user);
    triggerAuthTransition('Signing you in...');
    return {
      user: normalized,
      session: { user: normalized, accessToken: res?.data?.accessToken },
      isNewUser: Boolean(res?.data?.isNewUser),
    };
  };

  const signInWithGoogleCredential = async (credential) => {
    const res = await googleAuthApi({ credential });
    const normalized = applyAuthenticatedUser(res?.data?.user);
    triggerAuthTransition('Signing you in...');
    return {
      user: normalized,
      session: { user: normalized, accessToken: res?.data?.accessToken },
      isNewUser: Boolean(res?.data?.isNewUser),
    };
  };

  const signOut = async () => {
    triggerAuthTransition('Signing you out...');
    await logoutApi();
    clearAuthState();
  };

  const updateProfile = async ({ fullName, avatarUrl }) => {
    if (!user) throw new Error('Not signed in.');
    const payload = {};
    if (fullName !== undefined) payload.name = fullName;
    if (avatarUrl !== undefined) payload.avatar = avatarUrl;

    const res = await updateProfileApi(payload);
    if (res?.data?.user) {
      applyAuthenticatedUser(res.data.user);
    }
  };

  const isGoogleUser = Boolean(
    user &&
    Array.isArray(user.authProviders) &&
    user.authProviders.includes('google') &&
    !user.authProviders.includes('local')
  );

  const changePassword = async (currentPassword, newPassword) => {
    if (!user) throw new Error('Not signed in.');
    if (isGoogleUser) {
      throw new Error('Password cannot be changed for accounts signed in with Google.');
    }
    const res = await changePasswordApi({ currentPassword, newPassword });
    if (res?.data?.user) {
      applyAuthenticatedUser(res.data.user);
    }
  };

  const deleteProfile = async () => {
    if (!user) throw new Error('Not signed in.');
    try {
      const rawCloud = localStorage.getItem(LOCAL_CLOUD_KEY);
      if (rawCloud) {
        const rows = JSON.parse(rawCloud).filter((r) => r.user_id !== user.id);
        localStorage.setItem(LOCAL_CLOUD_KEY, JSON.stringify(rows));
      }
    } catch {
      // ignore
    }
    await signOut();
  };

  const unlockTemplate = async (templateId, paymentDetails) => {
    const nowIso = new Date().toISOString();
    const expiresAt = computeTwoMonthExpiry(new Date(nowIso));
    const currentRecords = loadActiveUnlockRecords().filter((r) => r.templateId !== templateId);
    const nextRecords = [
      ...currentRecords,
      {
        templateId,
        unlockedAt: nowIso,
        expiresAt,
        amountPaid: paymentDetails?.amount || 30,
        paymentId: paymentDetails?.paymentId || `pay_test_${Date.now()}`,
      },
    ];
    saveLocalUnlocks(nextRecords);
    setUnlockedTemplates(nextRecords.map((r) => r.templateId));

    if (getStoredAccessToken()) {
      try {
        await recordTemplateUnlockApi({
          templateId,
          paymentId: paymentDetails?.paymentId,
          orderId: paymentDetails?.orderId,
          amount: paymentDetails?.amount || 30,
        });
      } catch {
        // Keep local unlock active even if network sync fails temporarily
      }
    }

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
          amount_paid: paymentDetails?.amount || 30,
          unlocked_at: nowIso,
        },
        { onConflict: 'user_id,template_id' }
      );
    }
  };

  const isTemplateUnlocked = useCallback(
    (templateId) => {
      const activeIds = loadActiveUnlockRecords().map((r) => r.templateId);
      if (activeIds.length !== unlockedTemplates.length) {
        setUnlockedTemplates(activeIds);
      }
      return activeIds.includes(templateId);
    },
    [unlockedTemplates.length]
  );

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        authLoading,
        authTransitionMessage,
        adminUser,
        adminProfile,
        adminAuthLoading,
        isSupabaseConfigured,
        isGoogleConfigured: Boolean(
          GOOGLE_CLIENT_ID && !GOOGLE_CLIENT_ID.includes('your_google_client_id')
        ),
        unlockedTemplates,
        isTemplateUnlocked,
        unlockTemplate,
        refreshProfile,
        signInWithEmail,
        signInAsAdmin,
        signOutAdmin,
        updateAdminProfile,
        changeAdminPassword,
        signUpWithEmail,
        resetPassword,
        confirmResetPassword,
        signInWithGoogle,
        signInWithGoogleCredential,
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
