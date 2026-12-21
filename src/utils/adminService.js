import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { FAQ_ITEMS, TEMPLATES } from '../data/resumeData';

const ADMIN_EMAIL = (import.meta.env.VITE_ADMIN_EMAIL || 'admin@cvsetu.com').toLowerCase();

const KEY_FAQS = 'cvsetu_admin_faqs_v1';
const KEY_TPL_OVERRIDES = 'cvsetu_admin_template_overrides_v1';
const KEY_CUSTOM_TEMPLATES = 'cvsetu_admin_custom_templates_v1';
const KEY_PAYMENTS = 'cvsetu_admin_payments_v1';
const KEY_SETTINGS = 'cvsetu_admin_settings_v1';
const KEY_USER_PRO_OVERRIDES = 'cvsetu_admin_user_unlocks_v1';
const KEY_LOCAL_ACCOUNTS = 'cvsetu_local_accounts_v1';
const KEY_LOCAL_CLOUD = 'cvsetu_local_cloud_resumes_v1';
const KEY_LOCAL_UNLOCKS = 'cvsetu_unlocked_templates_v1';

export function isAdminUser(user) {
  if (!user) return false;
  const emailMatch = (user.email || '').toLowerCase() === ADMIN_EMAIL;
  const roleMatch = user.app_metadata?.role === 'admin' || user.user_metadata?.role === 'admin';
  return emailMatch || roleMatch;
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

function getDefaultFaqs() {
  return FAQ_ITEMS.map((item, idx) => ({
    id: `faq-${idx + 1}`,
    question: item.q,
    answer: item.a,
    sort_order: idx + 1,
    published: true,
  }));
}

function getDefaultPayments() {
  const now = Date.now();
  return [
    {
      id: 'pm-1',
      payment_id: 'pay_Q9x7K2mP1a01',
      order_id: 'order_Q9x7Jz88a01',
      user_email: 'aarav.sharma@example.com',
      template_id: 'apex-executive-gold',
      amount: 30,
      status: 'Success',
      created_at: new Date(now - 1000 * 60 * 60 * 5).toISOString(),
    },
    {
      id: 'pm-2',
      payment_id: 'pay_Q9x5L8vN2b02',
      order_id: 'order_Q9x5Kx71b02',
      user_email: 'meera.patel@example.com',
      template_id: 'obsidian-amber-studio',
      amount: 30,
      status: 'Success',
      created_at: new Date(now - 1000 * 60 * 60 * 24).toISOString(),
    },
    {
      id: 'pm-3',
      payment_id: 'pay_Q9x2M4cR3c03',
      order_id: 'order_Q9x2Lw62c03',
      user_email: 'rohan.verma@example.com',
      template_id: 'bento-portfolio-cv',
      amount: 30,
      status: 'Pending',
      created_at: new Date(now - 1000 * 60 * 60 * 48).toISOString(),
    },
    {
      id: 'pm-4',
      payment_id: 'pay_Q9w8N1dS4d04',
      order_id: 'order_Q9w8Mv53d04',
      user_email: 'priya.nair@example.com',
      template_id: 'midnight-neon-dark',
      amount: 30,
      status: 'Failed',
      created_at: new Date(now - 1000 * 60 * 60 * 72).toISOString(),
    },
    {
      id: 'pm-5',
      payment_id: 'pay_Q9w1P6eT5e05',
      order_id: 'order_Q9w1Nu44e05',
      user_email: 'kabir.joshi@example.com',
      template_id: 'obsidian-amber-glass',
      amount: 30,
      status: 'Success',
      created_at: new Date(now - 1000 * 60 * 60 * 120).toISOString(),
    },
  ];
}

// =====================================================================
// FAQs CRUD
// =====================================================================
export async function fetchFaqs({ publishedOnly = false } = {}) {
  if (isSupabaseConfigured && supabase) {
    let query = supabase.from('faqs').select('*').order('sort_order', { ascending: true });
    if (publishedOnly) query = query.eq('published', true);
    const { data, error } = await query;
    if (!error && Array.isArray(data) && data.length > 0) return data;
  }
  const local = readLocal(KEY_FAQS, null) || getDefaultFaqs();
  const sorted = [...local].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  return publishedOnly ? sorted.filter((f) => f.published !== false) : sorted;
}

export async function createFaq({ question, answer, sort_order = 0, published = true }) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('faqs')
      .insert([{ question, answer, sort_order: Number(sort_order) || 0, published: Boolean(published) }])
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const list = readLocal(KEY_FAQS, null) || getDefaultFaqs();
  const item = {
    id: `faq-${Date.now().toString(36)}`,
    question,
    answer,
    sort_order: Number(sort_order) || list.length + 1,
    published: Boolean(published),
  };
  writeLocal(KEY_FAQS, [...list, item]);
  return item;
}

export async function updateFaq(id, patch) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('faqs')
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const list = readLocal(KEY_FAQS, null) || getDefaultFaqs();
  const updated = list.map((f) => (f.id === id ? { ...f, ...patch } : f));
  writeLocal(KEY_FAQS, updated);
  return updated.find((f) => f.id === id);
}

export async function deleteFaq(id) {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('faqs').delete().eq('id', id);
    if (error) throw error;
    return;
  }
  const list = readLocal(KEY_FAQS, null) || getDefaultFaqs();
  writeLocal(
    KEY_FAQS,
    list.filter((f) => f.id !== id)
  );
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
  const baseTpl = TEMPLATES.find((t) => t.id === templateId);
  const nextRow = {
    template_id: templateId,
    is_premium: Boolean(baseTpl?.isPremium),
    price: baseTpl?.price || 30,
    visible: true,
    sort_order: TEMPLATES.findIndex((t) => t.id === templateId),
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
  const local = readLocal(KEY_PAYMENTS, null);
  if (local) return local;
  const seeded = getDefaultPayments();
  writeLocal(KEY_PAYMENTS, seeded);
  return seeded;
}

export async function fetchAdminUsersAndStats() {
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

  // Local Account Mode aggregation
  const localAccounts = readLocal(KEY_LOCAL_ACCOUNTS, []);
  const localCloud = readLocal(KEY_LOCAL_CLOUD, []);
  const localUnlocks = readLocal(KEY_LOCAL_UNLOCKS, []);
  const manualOverrides = readLocal(KEY_USER_PRO_OVERRIDES, {});

  const users = localAccounts.map((acc) => {
    const uid = acc.id;
    const override = manualOverrides[uid];
    const isPro = override !== undefined ? Boolean(override) : localUnlocks.length > 0;
    const isGoogle = acc.provider === 'Google' || uid === 'local-google-user';
    return {
      id: uid,
      full_name: acc.fullName || 'CVSetu Member',
      email: acc.email || '',
      avatar_url: acc.avatarUrl || '',
      provider: isGoogle ? 'Google' : 'Direct Signup',
      created_at: acc.createdAt || new Date().toISOString(),
      last_login_at: acc.lastLoginAt || acc.createdAt || new Date().toISOString(),
      resumes_count: localCloud.filter((r) => r.user_id === uid).length,
      unlocked_templates: isPro ? localUnlocks : [],
      is_pro: isPro,
    };
  });

  const successfulPayments = payments.filter((p) => p.status === 'Success');
  const totalRevenue = successfulPayments.reduce((acc, p) => acc + (p.amount || 30), 0);

  return {
    users,
    totalUsers: users.length,
    totalResumes: localCloud.length,
    totalPaidUnlocks: successfulPayments.length + localUnlocks.length,
    totalRevenue,
    payments,
  };
}

export async function toggleUserProStatus(userId, grantPro) {
  if (isSupabaseConfigured && supabase) {
    if (grantPro) {
      const { error } = await supabase.from('unlocked_templates').upsert(
        {
          user_id: userId,
          template_id: 'apex-executive-gold',
          payment_id: `manual_admin_${Date.now()}`,
          amount_paid: 30,
        },
        { onConflict: 'user_id,template_id' }
      );
      if (error) throw error;
    } else {
      const { error } = await supabase.from('unlocked_templates').delete().eq('user_id', userId);
      if (error) throw error;
    }
    return;
  }
  const overrides = readLocal(KEY_USER_PRO_OVERRIDES, {});
  overrides[userId] = Boolean(grantPro);
  writeLocal(KEY_USER_PRO_OVERRIDES, overrides);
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
