const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const AUTH_PREFIX = `${API_BASE_URL}/api/v1/auth`;
const ADMIN_PREFIX = `${API_BASE_URL}/api/v1/admin`;

const ACCESS_TOKEN_KEY = 'cvsetu_access_token';
const REFRESH_TOKEN_KEY = 'cvsetu_refresh_token';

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

let refreshPromise = null;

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

async function apiFetch(prefix, path, options = {}, { retryOnAuth = true } = {}) {
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }

  const accessToken = getStoredAccessToken();
  if (accessToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }

  const res = await fetch(`${prefix}${path}`, {
    ...options,
    credentials: 'include',
    headers,
  });

  if (res.status === 401 && retryOnAuth) {
    const hasRefresh = Boolean(getStoredRefreshToken());
    if (hasRefresh || accessToken) {
      try {
        await refreshTokenApi();
        const retryHeaders = new Headers(options.headers || {});
        if (!retryHeaders.has('Content-Type') && options.body !== undefined) {
          retryHeaders.set('Content-Type', 'application/json');
        }
        const nextToken = getStoredAccessToken();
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
        clearStoredTokens();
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
    { retryOnAuth: false }
  );
  const { accessToken, refreshToken } = payload.data || {};
  setStoredTokens(accessToken, refreshToken);
  return payload;
}

export async function adminGetMeApi() {
  return apiFetch(ADMIN_PREFIX, '/me', { method: 'GET' });
}

export async function adminGetUsersApi() {
  return apiFetch(ADMIN_PREFIX, '/users', { method: 'GET' });
}

export async function adminDeleteUserApi(userId) {
  return apiFetch(ADMIN_PREFIX, `/users/${encodeURIComponent(userId)}`, { method: 'DELETE' });
}
