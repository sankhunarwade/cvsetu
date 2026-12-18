import { supabase } from '../lib/supabase';

export async function listCloudResumes(userId) {
  if (!supabase || !userId) return [];
  const { data, error } = await supabase
    .from('resumes')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function saveCloudResume({ id, userId, title, templateId, data, styleConfig }) {
  if (!supabase || !userId) throw new Error('Sign in required to save to cloud.');
  const payload = {
    user_id: userId,
    title: title || data?.meta?.title || 'Untitled Resume',
    template_id: templateId,
    data,
    style_config: styleConfig,
    updated_at: new Date().toISOString(),
  };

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
  if (!supabase || !userId) throw new Error('Sign in required.');
  const { data: created, error } = await supabase
    .from('resumes')
    .insert({
      user_id: userId,
      title: `${row.title || 'Resume'} (Copy)`,
      template_id: row.template_id,
      data: {
        ...row.data,
        meta: { ...(row.data?.meta || {}), title: `${row.title || 'Resume'} (Copy)` },
      },
      style_config: row.style_config || {},
    })
    .select()
    .single();
  if (error) throw error;
  return created;
}

export async function renameCloudResume(userId, resumeId, newTitle) {
  if (!supabase || !userId) throw new Error('Sign in required.');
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
  if (!supabase || !userId) throw new Error('Sign in required.');
  const { error } = await supabase
    .from('resumes')
    .delete()
    .eq('id', resumeId)
    .eq('user_id', userId);
  if (error) throw error;
}
