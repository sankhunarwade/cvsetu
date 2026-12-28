const RAW_API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const API_BASE_URL =
  import.meta.env.DEV && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(RAW_API_BASE_URL)
    ? ''
    : RAW_API_BASE_URL;
const AUTH_PREFIX = `${API_BASE_URL}/api/v1/auth`;
const ADMIN_PREFIX = `${API_BASE_URL}/api/v1/admin`;
const CATEGORIES_PREFIX = `${API_BASE_URL}/api/v1/categories`;
const TEMPLATES_PREFIX = `${API_BASE_URL}/api/v1/templates`;
const FAQS_PREFIX = `${API_BASE_URL}/api/v1/faqs`;
const TIPS_PREFIX = `${API_BASE_URL}/api/v1/tips`;
const RESUMES_PREFIX = `${API_BASE_URL}/api/v1/resumes`;
const PAYMENTS_PREFIX = `${API_BASE_URL}/api/v1/payments`;
const SETTINGS_PREFIX = `${API_BASE_URL}/api/v1/settings`;

export function resolveMediaUrl(url) {
  if (!url) return '';
  if (/^(https?:|data:|blob:)/i.test(url)) return url;
  const normalized = url.startsWith('/') ? url : `/${url}`;
  return `${API_BASE_URL}${normalized}`;
}

export function normalizeApiTemplate(t) {
  if (!t) return null;
  const bestForList = Array.isArray(t.bestFor)
    ? t.bestFor
    : t.bestFor
      ? [String(t.bestFor)]
      : [];
  return {
    ...t,
    id: t.templateKey || String(t.id || t._id),
    _id: t._id,
    numericId: t.id,
    name: t.templateName || t.name || '',
    tagline: t.tagline || '',
    badge: t.badge || '',
    category: t.category?.slug || (typeof t.category === 'string' ? t.category : 'ats'),
    categoryName: t.category?.name || '',
    categoryObj: typeof t.category === 'object' ? t.category : null,
    supportsPhoto: Boolean(t.supportsPhoto),
    isNonAts: Boolean(t.isNonAts),
    isPremium: Boolean(t.isPremium),
    price: Number(t.price) || 0,
    audience: Array.isArray(t.audience) ? t.audience : [],
    description: t.description || '',
    bestFor: bestForList.join(', '),
    bestForList,
    defaultAccent: t.defaultAccent || '#ea580c',
    defaultFont: t.defaultFont || 'sans',
    thumbnail: resolveMediaUrl(t.thumbnail || ''),
    isActive: t.isActive !== false,
    order: t.order ?? 0,
  };
}

const ACCESS_TOKEN_KEY = 'cvsetu_access_token';
const REFRESH_TOKEN_KEY = 'cvsetu_refresh_token';
const ADMIN_ACCESS_TOKEN_KEY = 'cvsetu_admin_access_token';
const ADMIN_REFRESH_TOKEN_KEY = 'cvsetu_admin_refresh_token';

export function getStoredAccessToken() {
  try {
    return localStorage.getItem(ACCESS_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function getStoredRefreshToken() {
  try {
    return localStorage.getItem(REFRESH_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredTokens(accessToken, refreshToken) {
  try {
    if (accessToken) localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  } catch {
    // ignore storage errors
  }
}

export function clearStoredTokens() {
  try {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

export function getStoredAdminAccessToken() {
  try {
    return localStorage.getItem(ADMIN_ACCESS_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function getStoredAdminRefreshToken() {
  try {
    return localStorage.getItem(ADMIN_REFRESH_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredAdminTokens(accessToken, refreshToken) {
  try {
    if (accessToken) localStorage.setItem(ADMIN_ACCESS_TOKEN_KEY, accessToken);
    if (refreshToken) localStorage.setItem(ADMIN_REFRESH_TOKEN_KEY, refreshToken);
  } catch {
    // ignore storage errors
  }
}

export function clearStoredAdminTokens() {
  try {
    localStorage.removeItem(ADMIN_ACCESS_TOKEN_KEY);
    localStorage.removeItem(ADMIN_REFRESH_TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

let refreshPromise = null;
let adminRefreshPromise = null;

async function parseJsonSafe(res) {
  const text = await res.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

function extractErrorMessage(payload, fallback) {
  if (!payload) return fallback;
  if (Array.isArray(payload.errors) && payload.errors.length > 0) {
    const first = payload.errors[0];
    return first?.message || payload.message || fallback;
  }
  return payload.message || fallback;
}

/**
 * Refresh access & refresh tokens using the stored refreshToken or HTTP-only cookie.
 */
export async function refreshTokenApi(explicitRefreshToken) {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const token = explicitRefreshToken || getStoredRefreshToken();
    const res = await fetch(`${AUTH_PREFIX}/refresh-token`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(token ? { refreshToken: token } : {}),
    });

    const payload = await parseJsonSafe(res);
    if (!res.ok) {
      clearStoredTokens();
      throw new Error(extractErrorMessage(payload, 'Session expired. Please sign in again.'));
    }

    const { accessToken, refreshToken: nextRefresh } = payload.data || {};
    setStoredTokens(accessToken, nextRefresh);
    return payload;
  })();

  try {
    return await refreshPromise;
  } finally {
    refreshPromise = null;
  }
}

export async function refreshAdminTokenApi(explicitRefreshToken) {
  if (adminRefreshPromise) return adminRefreshPromise;

  adminRefreshPromise = (async () => {
    const token = explicitRefreshToken || getStoredAdminRefreshToken();
    if (!token) {
      clearStoredAdminTokens();
      throw new Error('Admin session expired. Please sign in again.');
    }
    const res = await fetch(`${AUTH_PREFIX}/refresh-token`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: token }),
    });

    const payload = await parseJsonSafe(res);
    if (!res.ok) {
      clearStoredAdminTokens();
      throw new Error(extractErrorMessage(payload, 'Admin session expired. Please sign in again.'));
    }

    const { accessToken, refreshToken: nextRefresh } = payload.data || {};
    setStoredAdminTokens(accessToken, nextRefresh);
    return payload;
  })();

  try {
    return await adminRefreshPromise;
  } finally {
    adminRefreshPromise = null;
  }
}

async function apiFetch(prefix, path, options = {}, { retryOnAuth = true, useAdminAuth = false } = {}) {
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const headers = new Headers(options.headers || {});
  if (!isFormData && !headers.has('Content-Type') && options.body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }

  const accessToken = useAdminAuth ? getStoredAdminAccessToken() : getStoredAccessToken();
  if (accessToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }

  const res = await fetch(`${prefix}${path}`, {
    ...options,
    credentials: 'include',
    headers,
  });

  if (res.status === 401 && retryOnAuth) {
    const hasRefresh = Boolean(useAdminAuth ? getStoredAdminRefreshToken() : getStoredRefreshToken());
    if (hasRefresh || (!useAdminAuth && accessToken)) {
      try {
        if (useAdminAuth) {
          await refreshAdminTokenApi();
        } else {
          await refreshTokenApi();
        }
        const retryHeaders = new Headers(options.headers || {});
        if (!isFormData && !retryHeaders.has('Content-Type') && options.body !== undefined) {
          retryHeaders.set('Content-Type', 'application/json');
        }
        const nextToken = useAdminAuth ? getStoredAdminAccessToken() : getStoredAccessToken();
        if (nextToken) {
          retryHeaders.set('Authorization', `Bearer ${nextToken}`);
        }
        const retryRes = await fetch(`${prefix}${path}`, {
          ...options,
          credentials: 'include',
          headers: retryHeaders,
        });
        const retryPayload = await parseJsonSafe(retryRes);
        if (!retryRes.ok) {
          throw new Error(extractErrorMessage(retryPayload, 'Request failed.'));
        }
        return retryPayload;
      } catch (refreshErr) {
        if (useAdminAuth) {
          clearStoredAdminTokens();
        } else {
          clearStoredTokens();
        }
        throw refreshErr;
      }
    }
  }

  const payload = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(extractErrorMessage(payload, 'Request failed.'));
  }
  return payload;
}

async function authFetch(path, options = {}, config = {}) {
  return apiFetch(AUTH_PREFIX, path, options, config);
}

export async function signupApi({ name, email, password }) {
  const payload = await authFetch(
    '/signup',
    {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    },
    { retryOnAuth: false }
  );
  const { accessToken, refreshToken } = payload.data || {};
  setStoredTokens(accessToken, refreshToken);
  return payload;
}

export async function signinApi({ email, password }) {
  const payload = await authFetch(
    '/signin',
    {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    },
    { retryOnAuth: false }
  );
  const { accessToken, refreshToken } = payload.data || {};
  setStoredTokens(accessToken, refreshToken);
  return payload;
}

export async function googleAuthApi({ idToken, credential, accessToken }) {
  const payload = await authFetch(
    '/google',
    {
      method: 'POST',
      body: JSON.stringify({ idToken, credential, accessToken }),
    },
    { retryOnAuth: false }
  );
  const { accessToken: nextAccess, refreshToken } = payload.data || {};
  setStoredTokens(nextAccess, refreshToken);
  return payload;
}

export async function forgotPasswordApi({ email }) {
  return authFetch(
    '/forgot-password',
    {
      method: 'POST',
      body: JSON.stringify({ email }),
    },
    { retryOnAuth: false }
  );
}

export async function resetPasswordApi({ token, newPassword }) {
  const payload = await authFetch(
    '/reset-password',
    {
      method: 'POST',
      body: JSON.stringify({ token, newPassword }),
    },
    { retryOnAuth: false }
  );
  clearStoredTokens();
  return payload;
}

export async function changePasswordApi({ currentPassword, newPassword }) {
  const payload = await authFetch('/change-password', {
    method: 'PATCH',
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  const { accessToken, refreshToken } = payload.data || {};
  setStoredTokens(accessToken, refreshToken);
  return payload;
}

export async function getProfileApi() {
  return authFetch('/profile', { method: 'GET' });
}

export async function getMeApi() {
  return authFetch('/me', { method: 'GET' });
}

export async function updateProfileApi({ name, avatar }) {
  const body = {};
  if (name !== undefined) body.name = name;
  if (avatar !== undefined) body.avatar = avatar;

  return authFetch('/profile', {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export async function logoutApi() {
  const refreshToken = getStoredRefreshToken();
  try {
    await authFetch(
      '/logout',
      {
        method: 'POST',
        body: JSON.stringify(refreshToken ? { refreshToken } : {}),
      },
      { retryOnAuth: false }
    );
  } finally {
    clearStoredTokens();
  }
}

export async function adminLoginApi({ email, password }) {
  const payload = await apiFetch(
    ADMIN_PREFIX,
    '/login',
    {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    },
    { retryOnAuth: false, useAdminAuth: true }
  );
  const { accessToken, refreshToken } = payload.data || {};
  setStoredAdminTokens(accessToken, refreshToken);
  return payload;
}

export async function adminLogoutApi() {
  const refreshToken = getStoredAdminRefreshToken();
  try {
    await apiFetch(
      AUTH_PREFIX,
      '/logout',
      {
        method: 'POST',
        body: JSON.stringify(refreshToken ? { refreshToken } : {}),
      },
      { retryOnAuth: false, useAdminAuth: true }
    );
  } finally {
    clearStoredAdminTokens();
  }
}

export async function adminGetMeApi() {
  return apiFetch(ADMIN_PREFIX, '/me', { method: 'GET' }, { useAdminAuth: true });
}

export async function adminUpdateProfileApi({ name, avatar }) {
  const body = {};
  if (name !== undefined) body.name = name;
  if (avatar !== undefined) body.avatar = avatar;
  return apiFetch(
    AUTH_PREFIX,
    '/profile',
    {
      method: 'PATCH',
      body: JSON.stringify(body),
    },
    { useAdminAuth: true }
  );
}

export async function adminChangePasswordApi({ currentPassword, newPassword }) {
  const payload = await apiFetch(
    AUTH_PREFIX,
    '/change-password',
    {
      method: 'PATCH',
      body: JSON.stringify({ currentPassword, newPassword }),
    },
    { useAdminAuth: true }
  );
  const { accessToken, refreshToken } = payload.data || {};
  setStoredAdminTokens(accessToken, refreshToken);
  return payload;
}

export const DEFAULT_PAGE_SIZE = 20;

export async function fetchAllPaginated(apiFn, params = {}) {
  const allItems = [];
  let page = 1;
  let hasNext = true;

  while (hasNext) {
    const res = await apiFn({ ...params, page, limit: DEFAULT_PAGE_SIZE });
    const items = Array.isArray(res?.data) ? res.data : [];
    allItems.push(...items);
    hasNext = Boolean(res?.pagination?.hasNextPage);
    page += 1;
    if (page > 50) break;
  }

  return allItems;
}

export async function adminGetUsersApi({ search, provider, page = 1, limit = DEFAULT_PAGE_SIZE } = {}) {
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('limit', String(limit));
  if (search) params.set('search', search);
  if (provider && provider !== 'all') params.set('provider', provider);
  return apiFetch(ADMIN_PREFIX, `/users?${params.toString()}`, { method: 'GET' }, { useAdminAuth: true });
}

export async function adminDeleteUserApi(userId) {
  return apiFetch(ADMIN_PREFIX, `/users/${encodeURIComponent(userId)}`, { method: 'DELETE' }, { useAdminAuth: true });
}

export async function adminGetUserResumesApi(userId) {
  return apiFetch(ADMIN_PREFIX, `/users/${encodeURIComponent(userId)}/resumes`, { method: 'GET' }, { useAdminAuth: true });
}

export async function adminGetPaymentsApi({ search, status, page = 1, limit = DEFAULT_PAGE_SIZE } = {}) {
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('limit', String(limit));
  if (search) params.set('search', search);
  if (status && status !== 'all') params.set('status', status);
  return apiFetch(ADMIN_PREFIX, `/payments?${params.toString()}`, { method: 'GET' }, { useAdminAuth: true });
}

export async function adminGetDashboardApi() {
  return apiFetch(ADMIN_PREFIX, '/dashboard', { method: 'GET' }, { useAdminAuth: true });
}

export async function adminGetDashboardCardsApi() {
  return apiFetch(ADMIN_PREFIX, '/dashboard/cards', { method: 'GET' }, { useAdminAuth: true });
}

export async function adminGetDashboardCategoryUsageApi() {
  return apiFetch(ADMIN_PREFIX, '/dashboard/category-usage', { method: 'GET' }, { useAdminAuth: true });
}

export async function adminGetDashboardRecentUsersApi(limit = 5) {
  return apiFetch(ADMIN_PREFIX, `/dashboard/recent-users?limit=${limit}`, { method: 'GET' }, { useAdminAuth: true });
}

export async function adminGetDashboardRecentPaymentsApi(limit = 5) {
  return apiFetch(ADMIN_PREFIX, `/dashboard/recent-payments?limit=${limit}`, { method: 'GET' }, { useAdminAuth: true });
}

// =====================================================================
// Categories API (/api/v1/categories)
// =====================================================================
export async function getCategoriesApi({ isActive, search, page = 1, limit = DEFAULT_PAGE_SIZE } = {}) {
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('limit', String(limit));
  if (isActive !== undefined) params.set('isActive', String(isActive));
  if (search) params.set('search', search);
  return apiFetch(CATEGORIES_PREFIX, `?${params.toString()}`, { method: 'GET' });
}

export async function getCategoryByIdApi(id) {
  return apiFetch(CATEGORIES_PREFIX, `/${encodeURIComponent(id)}`, { method: 'GET' });
}

export async function createCategoryApi(payload) {
  return apiFetch(CATEGORIES_PREFIX, '', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateCategoryApi(id, payload) {
  return apiFetch(CATEGORIES_PREFIX, `/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function deleteCategoryApi(id) {
  return apiFetch(CATEGORIES_PREFIX, `/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

// =====================================================================
// Resume Templates API (/api/v1/templates)
// =====================================================================
export async function getTemplatesApi({ category, search, isActive, page = 1, limit = DEFAULT_PAGE_SIZE } = {}) {
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('limit', String(limit));
  if (category && category !== 'all') params.set('category', category);
  if (search) params.set('search', search);
  if (isActive !== undefined) params.set('isActive', String(isActive));
  return apiFetch(TEMPLATES_PREFIX, `?${params.toString()}`, { method: 'GET' });
}

export async function getTemplateByIdApi(id) {
  return apiFetch(TEMPLATES_PREFIX, `/${encodeURIComponent(id)}`, { method: 'GET' });
}

export async function createTemplateApi(payload) {
  const body = payload instanceof FormData ? payload : JSON.stringify(payload);
  return apiFetch(TEMPLATES_PREFIX, '', {
    method: 'POST',
    body,
  });
}

export async function updateTemplateApi(id, payload) {
  const body = payload instanceof FormData ? payload : JSON.stringify(payload);
  return apiFetch(TEMPLATES_PREFIX, `/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body,
  });
}

export async function deleteTemplateApi(id) {
  return apiFetch(TEMPLATES_PREFIX, `/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

// =====================================================================
// FAQs API (/api/v1/faqs)
// =====================================================================
export async function getFaqsApi({ published, search, page = 1, limit = DEFAULT_PAGE_SIZE } = {}) {
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('limit', String(limit));
  if (published !== undefined) params.set('published', String(published));
  if (search) params.set('search', search);
  return apiFetch(FAQS_PREFIX, `?${params.toString()}`, { method: 'GET' });
}

export async function createFaqApi(payload) {
  return apiFetch(FAQS_PREFIX, '', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateFaqApi(id, payload) {
  return apiFetch(FAQS_PREFIX, `/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function deleteFaqApi(id) {
  return apiFetch(FAQS_PREFIX, `/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

// =====================================================================
// Resume Tips API (/api/v1/tips)
// =====================================================================
export async function getTipsApi({ isActive, page = 1, limit = DEFAULT_PAGE_SIZE } = {}) {
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('limit', String(limit));
  if (isActive !== undefined) params.set('isActive', String(isActive));
  return apiFetch(TIPS_PREFIX, `?${params.toString()}`, { method: 'GET' });
}

// =====================================================================
// User Cloud Resumes API (/api/v1/resumes)
// =====================================================================
export async function listMyResumesApi() {
  return apiFetch(RESUMES_PREFIX, '', { method: 'GET' });
}

export async function createMyResumeApi(payload) {
  return apiFetch(RESUMES_PREFIX, '', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateMyResumeApi(id, payload) {
  return apiFetch(RESUMES_PREFIX, `/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function deleteMyResumeApi(id) {
  return apiFetch(RESUMES_PREFIX, `/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

// =====================================================================
// User Payments & Template Unlocks API (/api/v1/payments)
// =====================================================================
export async function getMyUnlocksApi() {
  return apiFetch(PAYMENTS_PREFIX, '/my-unlocks', { method: 'GET' });
}

export async function recordTemplateUnlockApi({ templateId, paymentId, orderId, amount }) {
  return apiFetch(PAYMENTS_PREFIX, '/unlock', {
    method: 'POST',
    body: JSON.stringify({ templateId, paymentId, orderId, amount }),
  });
}

// =====================================================================
// Site Settings API (/api/v1/settings & /api/v1/admin/settings)
// =====================================================================
export async function getPublicSettingsApi() {
  return apiFetch(SETTINGS_PREFIX, '', { method: 'GET' });
}

export async function updateAdminSiteSettingsApi(payload) {
  return apiFetch(
    ADMIN_PREFIX,
    '/settings',
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
    { useAdminAuth: true }
  );
}
