import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  adminDeleteUserApi,
  adminGetPaymentsApi,
  adminGetUsersApi,
  createFaqApi,
  deleteFaqApi,
  getFaqsApi,
  getStoredAdminAccessToken,
  updateFaqApi,
} from '../lib/authApi';

const ADMIN_EMAIL = (import.meta.env.VITE_ADMIN_EMAIL || 'admin@cvsetu.com').toLowerCase();

const KEY_FAQS = 'cvsetu_admin_faqs_v1';
const KEY_TPL_OVERRIDES = 'cvsetu_admin_template_overrides_v1';
const KEY_CUSTOM_TEMPLATES = 'cvsetu_admin_custom_templates_v1';
const KEY_PAYMENTS = 'cvsetu_admin_payments_v1';
const KEY_SETTINGS = 'cvsetu_admin_global_settings_v1';
const KEY_DELETED_USERS = 'cvsetu_admin_deleted_users_v1';
const KEY_LOCAL_ACCOUNTS = 'cvsetu_local_accounts_v1';
const KEY_LOCAL_CLOUD = 'cvsetu_local_cloud_resumes_v1';
const KEY_LOCAL_UNLOCKS = 'cvsetu_unlocked_templates_v1';

function isWithinTwoMonths(dateIso) {
  if (!dateIso) return true;
  const d = new Date(dateIso);
  d.setMonth(d.getMonth() + 2);
  return d.getTime() > Date.now();
}

function getActiveLocalUnlockIds() {
  const raw = readLocal(KEY_LOCAL_UNLOCKS, []);
  if (!Array.isArray(raw)) return [];
  const now = Date.now();
  return raw
    .filter((item) => {
      if (typeof item === 'string') return true;
      if (!item || !item.templateId) return false;
      return item.expiresAt ? new Date(item.expiresAt).getTime() > now : true;
    })
    .map((item) => (typeof item === 'string' ? item : item.templateId));
}

export function isAdminUser(user) {
  if (!user) return false;
  const emailMatch = (user.email || '').toLowerCase() === ADMIN_EMAIL;
  const roleMatch = user.role === 'super_admin';
  return emailMatch && roleMatch;
}

export function getAdminEmailLabel() {
  return ADMIN_EMAIL;
}

function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore
  }
}

function getDefaultPayments() {
  return [];
}

// =====================================================================
// FAQs CRUD (Backend MongoDB API)
// =====================================================================
export async function fetchFaqs({ publishedOnly = false, search = '', page = 1, limit = 20 } = {}) {
  try {
    const res = await getFaqsApi({
      ...(publishedOnly ? { published: true } : {}),
      ...(search ? { search } : {}),
      page,
      limit,
    });
    if (Array.isArray(res?.data)) {
      return res.data.map((f) => ({
        ...f,
        id: f._id || f.id,
        sort_order: f.sort_order ?? f.sortOrder ?? 0,
      }));
    }
  } catch {
    // Fallback to local if backend is unreachable
  }
  const local = readLocal(KEY_FAQS, []);
  const sorted = [...local].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  return publishedOnly ? sorted.filter((f) => f.published !== false) : sorted;
}

export async function fetchFaqsPaginated({ publishedOnly = false, search = '', page = 1, limit = 20 } = {}) {
  const res = await getFaqsApi({
    ...(publishedOnly ? { published: true } : {}),
    ...(search ? { search } : {}),
    page,
    limit,
  });
  const items = Array.isArray(res?.data)
    ? res.data.map((f) => ({
        ...f,
        id: f._id || f.id,
        sort_order: f.sort_order ?? f.sortOrder ?? 0,
      }))
    : [];
  return {
    items,
    pagination: res?.pagination || {
      totalItems: items.length,
      totalPages: 1,
      currentPage: 1,
      perPage: limit,
      hasNextPage: false,
      hasPrevPage: false,
    },
  };
}

export async function createFaq({ question, answer, sort_order = 0, published = true }) {
  const res = await createFaqApi({
    question,
    answer,
    sortOrder: Number(sort_order) || 0,
    published: Boolean(published),
  });
  const f = res?.data;
  return f ? { ...f, id: f._id || f.id, sort_order: f.sort_order ?? f.sortOrder ?? 0 } : null;
}

export async function updateFaq(id, patch) {
  const payload = { ...patch };
  if ('sort_order' in payload) {
    payload.sortOrder = Number(payload.sort_order) || 0;
    delete payload.sort_order;
  }
  const res = await updateFaqApi(id, payload);
  const f = res?.data;
  return f ? { ...f, id: f._id || f.id, sort_order: f.sort_order ?? f.sortOrder ?? 0 } : null;
}

export async function deleteFaq(id) {
  await deleteFaqApi(id);
}

// =====================================================================
// Template Overrides
// =====================================================================
export async function fetchTemplateOverrides() {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('admin_template_overrides').select('*');
    if (!error && Array.isArray(data)) {
      return Object.fromEntries(data.map((row) => [row.template_id, row]));
    }
  }
  return readLocal(KEY_TPL_OVERRIDES, {});
}

export async function saveTemplateOverride(templateId, patch) {
  const existing = await fetchTemplateOverrides();
  const nextRow = {
    template_id: templateId,
    is_premium: false,
    price: 30,
    visible: true,
    sort_order: 0,
    ...(existing[templateId] || {}),
    ...patch,
    updated_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('admin_template_overrides')
      .upsert(nextRow, { onConflict: 'template_id' })
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const all = { ...existing, [templateId]: nextRow };
  writeLocal(KEY_TPL_OVERRIDES, all);
  return nextRow;
}

export function getCustomTemplates() {
  const list = readLocal(KEY_CUSTOM_TEMPLATES, []);
  return Array.isArray(list) ? list : [];
}

export async function createCustomTemplate({
  name,
  tagline,
  category = 'ats',
  baseTemplateId = 'minimalist-ats',
  layoutStyle = 'single',
  fontFamily = 'Inter',
  defaultAccent = '#ea580c',
  isPremium = false,
  price = 30,
  enabled = true,
  customHtml = '',
  previewImage = '',
  fileName = '',
}) {
  const existing = getCustomTemplates();
  const slugBase = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const id = `custom-${slugBase || 'template'}-${Date.now().toString(36)}`;
  const layoutToBase = {
    single: 'minimalist-ats',
    'left-sidebar': 'corporate-split',
    'right-sidebar': 'right-sidebar-clean',
    banner: 'modern-slate-band',
  };
  const nextTpl = {
    id,
    name: name.trim(),
    tagline: tagline.trim() || 'Custom Admin Template',
    category,
    baseTemplateId: layoutToBase[layoutStyle] || baseTemplateId,
    layoutStyle,
    fontFamily,
    defaultAccent,
    isPremium: Boolean(isPremium),
    price: isPremium ? Number(price) || 30 : 0,
    enabled: Boolean(enabled),
    isNonAts: category === 'non-ats',
    supportsPhoto: category === 'photo',
    customHtml,
    previewImage,
    fileName,
    isCustom: true,
    created_at: new Date().toISOString(),
  };
  writeLocal(KEY_CUSTOM_TEMPLATES, [...existing, nextTpl]);
  return nextTpl;
}

// =====================================================================
// Global Admin Settings
// =====================================================================
export const DEFAULT_ADMIN_SETTINGS = {
  id: 'global',
  default_unlock_price: 30,
  maintenance_mode: false,
  promo_codes: [{ code: 'WELCOME10', discount: 10, active: true }],
};

export async function fetchAdminSettings() {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('admin_settings')
      .select('*')
      .eq('id', 'global')
      .maybeSingle();
    if (!error && data) return { ...DEFAULT_ADMIN_SETTINGS, ...data };
  }
  return { ...DEFAULT_ADMIN_SETTINGS, ...readLocal(KEY_SETTINGS, {}) };
}

export async function saveAdminSettings(settings) {
  const payload = {
    id: 'global',
    default_unlock_price: Number(settings.default_unlock_price) || 30,
    maintenance_mode: Boolean(settings.maintenance_mode),
    promo_codes: Array.isArray(settings.promo_codes) ? settings.promo_codes : [],
    updated_at: new Date().toISOString(),
  };
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('admin_settings')
      .upsert(payload, { onConflict: 'id' })
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  writeLocal(KEY_SETTINGS, payload);
  return payload;
}

// =====================================================================
// Users, Payments & Dashboard Analytics
// =====================================================================
export async function fetchPayments() {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('payment_history')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error && Array.isArray(data)) return data;
  }
  if (getStoredAdminAccessToken()) {
    try {
      localStorage.removeItem(KEY_PAYMENTS);
    } catch {
      // ignore
    }
    try {
      const res = await adminGetPaymentsApi({ page: 1, limit: 20 });
      if (Array.isArray(res?.data)) return res.data;
    } catch {
      // Fall through if backend unavailable
    }
    return [];
  }
  const local = readLocal(KEY_PAYMENTS, null);
  if (local) return local;
  return getDefaultPayments();
}

export async function fetchAdminUsersAndStats({ search = '', provider = 'all', page = 1, limit = 20 } = {}) {
  const payments = await fetchPayments();

  if (isSupabaseConfigured && supabase) {
    const [{ data: profiles }, { data: resumes }, { data: unlocks }] = await Promise.all([
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      supabase.from('resumes').select('id, user_id, created_at'),
      supabase.from('unlocked_templates').select('user_id, template_id, amount_paid, unlocked_at'),
    ]);

    const resumeCounts = {};
    (resumes || []).forEach((r) => {
      resumeCounts[r.user_id] = (resumeCounts[r.user_id] || 0) + 1;
    });

    const userUnlocks = {};
    (unlocks || []).forEach((u) => {
      if (!isWithinTwoMonths(u.unlocked_at)) return;
      if (!userUnlocks[u.user_id]) userUnlocks[u.user_id] = [];
      userUnlocks[u.user_id].push(u.template_id);
    });

    const users = (profiles || []).map((p) => ({
      id: p.id,
      full_name: p.full_name || 'CVSetu Member',
      email: p.email || '',
      avatar_url: p.avatar_url || '',
      provider:
        p.provider === 'google' || p.provider === 'Google' || p.avatar_url?.includes('googleusercontent')
          ? 'Google'
          : 'Direct Signup',
      created_at: p.created_at,
      last_login_at: p.updated_at || p.created_at,
      resumes_count: resumeCounts[p.id] || 0,
      unlocked_templates: userUnlocks[p.id] || [],
      is_pro: (userUnlocks[p.id] || []).length > 0,
    }));

    const paidUnlocks = (unlocks || []).length;
    const totalRevenue =
      payments.filter((p) => p.status === 'Success').reduce((acc, p) => acc + (p.amount || 0), 0) ||
      (unlocks || []).reduce((acc, u) => acc + (u.amount_paid || 30), 0);

    return {
      users,
      totalUsers: users.length,
      totalResumes: (resumes || []).length,
      totalPaidUnlocks: paidUnlocks,
      totalRevenue,
      payments,
    };
  }

  // Backend MongoDB Users aggregation (when signed in via Admin JWT)
  if (getStoredAdminAccessToken()) {
    try {
      const res = await adminGetUsersApi({ search, provider, page, limit });
      const dbUsers = res?.data?.users || [];
      const totalUsersCount = res?.pagination?.totalItems ?? res?.data?.totalUsers ?? dbUsers.length;
      const localCloud = readLocal(KEY_LOCAL_CLOUD, []);
      const activeLocalUnlocks = getActiveLocalUnlockIds();

      const users = dbUsers.map((u) => {
          const uid = u.id;
          const providers = Array.isArray(u.authProviders) ? u.authProviders : [];
          const isGoogle = providers.includes('google');
          const userEmail = (u.email || '').toLowerCase();
          const apiUnlocked = Array.isArray(u.unlockedTemplates) ? u.unlockedTemplates : [];
          const paidTemplates = Array.from(
            new Set([
              ...apiUnlocked,
              ...payments
                .filter((p) => p.status === 'Success' && (p.user_email || '').toLowerCase() === userEmail && isWithinTwoMonths(p.created_at))
                .map((p) => p.template_id)
                .filter(Boolean),
            ])
          );
          const hasPaid = paidTemplates.length > 0;
          return {
            id: uid,
            full_name: u.name || 'CVSetu Member',
            email: u.email || '',
            avatar_url: u.avatar || '',
            role: u.role || 'user',
            provider: isGoogle ? 'Google' : 'Direct Signup',
            created_at: u.createdAt || new Date().toISOString(),
            last_login_at: u.lastLoginAt || u.createdAt || new Date().toISOString(),
            resumes_count: u.resumesCount ?? 0,
            unlocked_templates: paidTemplates,
            is_pro: hasPaid,
          };
        });

      const successfulPayments = payments.filter((p) => p.status === 'Success');
      const totalRevenue = successfulPayments.reduce((acc, p) => acc + (p.amount || 30), 0);

      return {
        users,
        usersPagination: res?.pagination || {
          totalItems: totalUsersCount,
          totalPages: 1,
          currentPage: 1,
          perPage: limit,
          hasNextPage: false,
          hasPrevPage: false,
        },
        totalUsers: totalUsersCount,
        totalResumes: localCloud.length,
        totalPaidUnlocks: successfulPayments.length + activeLocalUnlocks.length,
        totalRevenue,
        payments,
      };
    } catch {
      // Fall through to local fallback if backend admin endpoint fails
    }
  }

  // Local Account Mode aggregation
  const deletedIds = new Set(readLocal(KEY_DELETED_USERS, []));
  const localAccounts = readLocal(KEY_LOCAL_ACCOUNTS, []).filter((acc) => !deletedIds.has(acc.id));
  const localCloud = readLocal(KEY_LOCAL_CLOUD, []);
  const activeLocalUnlocks = getActiveLocalUnlockIds();

  const users = localAccounts.map((acc) => {
    const uid = acc.id;
    const isGoogle = acc.provider === 'Google' || uid === 'local-google-user';
    const userEmail = (acc.email || '').toLowerCase();
    const paidTemplates = Array.from(
      new Set(
        payments
          .filter((p) => p.status === 'Success' && (p.user_email || '').toLowerCase() === userEmail && isWithinTwoMonths(p.created_at))
          .map((p) => p.template_id)
          .filter(Boolean)
      )
    );
    return {
      id: uid,
      full_name: acc.fullName || 'CVSetu Member',
      email: acc.email || '',
      avatar_url: acc.avatarUrl || '',
      provider: isGoogle ? 'Google' : 'Direct Signup',
      created_at: acc.createdAt || new Date().toISOString(),
      last_login_at: acc.lastLoginAt || acc.createdAt || new Date().toISOString(),
      resumes_count: localCloud.filter((r) => r.user_id === uid).length,
      unlocked_templates: paidTemplates,
      is_pro: paidTemplates.length > 0,
    };
  });

  const successfulPayments = payments.filter((p) => p.status === 'Success');
  const totalRevenue = successfulPayments.reduce((acc, p) => acc + (p.amount || 30), 0);

  return {
    users,
    totalUsers: users.length,
    totalResumes: localCloud.length,
    totalPaidUnlocks: successfulPayments.length + activeLocalUnlocks.length,
    totalRevenue,
    payments,
  };
}

export async function deleteAdminUser(userId) {
  if (!userId) return;
  if (isSupabaseConfigured && supabase) {
    await supabase.from('unlocked_templates').delete().eq('user_id', userId);
    await supabase.from('resumes').delete().eq('user_id', userId);
    const { error } = await supabase.from('profiles').delete().eq('id', userId);
    if (error) throw error;
    return;
  }

  if (getStoredAdminAccessToken()) {
    await adminDeleteUserApi(userId);
    return;
  }

  const deleted = readLocal(KEY_DELETED_USERS, []);
  if (!deleted.includes(userId)) {
    writeLocal(KEY_DELETED_USERS, [...deleted, userId]);
  }
  const accounts = readLocal(KEY_LOCAL_ACCOUNTS, []);
  writeLocal(
    KEY_LOCAL_ACCOUNTS,
    accounts.filter((a) => a.id !== userId)
  );
  const cloud = readLocal(KEY_LOCAL_CLOUD, []);
  writeLocal(
    KEY_LOCAL_CLOUD,
    cloud.filter((r) => r.user_id !== userId)
  );
}

export function exportPaymentsCsv(rows) {
  const headers = ['Payment ID', 'Order ID', 'User Email', 'Template / Plan', 'Amount (INR)', 'Status', 'Date'];
  const csvRows = [
    headers.join(','),
    ...rows.map((r) =>
      [
        r.payment_id,
        r.order_id || '',
        r.user_email,
        r.template_id,
        r.amount,
        r.status,
        r.created_at,
      ]
        .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
        .join(',')
    ),
  ];
  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `cvsetu_payments_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
