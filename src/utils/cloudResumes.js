import { supabase } from '../lib/supabase';
import {
  createMyResumeApi,
  deleteMyResumeApi,
  getStoredAccessToken,
  listMyResumesApi,
  updateMyResumeApi,
} from '../lib/authApi';

const LOCAL_CLOUD_KEY = 'cvsetu_local_cloud_resumes_v1';

function readLocalCloud() {
  try {
    const raw = localStorage.getItem(LOCAL_CLOUD_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeLocalCloud(rows) {
  try {
    localStorage.setItem(LOCAL_CLOUD_KEY, JSON.stringify(rows));
  } catch {
    // ignore
  }
}

export async function listCloudResumes(userId) {
  if (!userId) return [];
  if (getStoredAccessToken()) {
    const res = await listMyResumesApi();
    return Array.isArray(res?.data) ? res.data : [];
  }
  if (!supabase) {
    return readLocalCloud()
      .filter((r) => r.user_id === userId)
      .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
  }
  const { data, error } = await supabase
    .from('resumes')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function saveCloudResume({ id, userId, title, templateId, data, styleConfig }) {
  if (!userId) throw new Error('Sign in required to save to cloud.');

  if (getStoredAccessToken()) {
    const apiPayload = {
      title: title || data?.meta?.title || 'Untitled Resume',
      templateId,
      data,
      styleConfig,
    };
    if (id && /^[a-f\d]{24}$/i.test(String(id))) {
      const res = await updateMyResumeApi(id, apiPayload);
      return res?.data;
    }
    const res = await createMyResumeApi(apiPayload);
    return res?.data;
  }

  const now = new Date().toISOString();
  const payload = {
    user_id: userId,
    title: title || data?.meta?.title || 'Untitled Resume',
    template_id: templateId,
    data,
    style_config: styleConfig,
    updated_at: now,
  };

  if (!supabase) {
    const rows = readLocalCloud();
    if (id) {
      const updated = { ...payload, id, created_at: rows.find((r) => r.id === id)?.created_at || now };
      writeLocalCloud(rows.map((r) => (r.id === id ? updated : r)));
      return updated;
    }
    const created = { ...payload, id: `res-${Date.now().toString(36)}`, created_at: now };
    writeLocalCloud([created, ...rows]);
    return created;
  }

  if (id) {
    const { data: updated, error } = await supabase
      .from('resumes')
      .update(payload)
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single();
    if (error) throw error;
    return updated;
  }

  const { data: created, error } = await supabase
    .from('resumes')
    .insert(payload)
    .select()
    .single();
  if (error) throw error;
  return created;
}

export async function duplicateCloudResume(userId, row) {
  if (!userId) throw new Error('Sign in required.');
  const copyTitle = `${row.title || 'Resume'} (Copy)`;
  if (getStoredAccessToken()) {
    const res = await createMyResumeApi({
      title: copyTitle,
      templateId: row.template_id,
      data: {
        ...row.data,
        meta: { ...(row.data?.meta || {}), title: copyTitle },
      },
      styleConfig: row.style_config || {},
    });
    return res?.data;
  }
  if (!supabase) {
    const now = new Date().toISOString();
    const created = {
      id: `res-${Date.now().toString(36)}`,
      user_id: userId,
      title: copyTitle,
      template_id: row.template_id,
      data: {
        ...row.data,
        meta: { ...(row.data?.meta || {}), title: copyTitle },
      },
      style_config: row.style_config || {},
      created_at: now,
      updated_at: now,
    };
    writeLocalCloud([created, ...readLocalCloud()]);
    return created;
  }
  const { data: created, error } = await supabase
    .from('resumes')
    .insert({
      user_id: userId,
      title: copyTitle,
      template_id: row.template_id,
      data: {
        ...row.data,
        meta: { ...(row.data?.meta || {}), title: copyTitle },
      },
      style_config: row.style_config || {},
    })
    .select()
    .single();
  if (error) throw error;
  return created;
}

export async function renameCloudResume(userId, resumeId, newTitle) {
  if (!userId) throw new Error('Sign in required.');
  if (getStoredAccessToken()) {
    const res = await updateMyResumeApi(resumeId, { title: newTitle });
    return res?.data;
  }
  if (!supabase) {
    const rows = readLocalCloud();
    let updatedRow = null;
    const next = rows.map((r) => {
      if (r.id === resumeId && r.user_id === userId) {
        updatedRow = { ...r, title: newTitle, updated_at: new Date().toISOString() };
        return updatedRow;
      }
      return r;
    });
    writeLocalCloud(next);
    return updatedRow;
  }
  const { data: updated, error } = await supabase
    .from('resumes')
    .update({
      title: newTitle,
      updated_at: new Date().toISOString(),
    })
    .eq('id', resumeId)
    .eq('user_id', userId)
    .select()
    .single();
  if (error) throw error;
  return updated;
}

export async function deleteCloudResume(userId, resumeId) {
  if (!userId) throw new Error('Sign in required.');
  if (getStoredAccessToken()) {
    await deleteMyResumeApi(resumeId);
    return;
  }
  if (!supabase) {
    writeLocalCloud(readLocalCloud().filter((r) => !(r.id === resumeId && r.user_id === userId)));
    return;
  }
  const { error } = await supabase
    .from('resumes')
    .delete()
    .eq('id', resumeId)
    .eq('user_id', userId);
  if (error) throw error;
}
