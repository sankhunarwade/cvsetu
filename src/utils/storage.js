import { EMPTY_RESUME } from '../data/resumeData';

const STORAGE_KEY_DATA = 'cvsetu_draft';
const STORAGE_KEY_SETTINGS = 'cvsetu_builder_settings_v1';
const STORAGE_KEY_THEME = 'cvsetu_theme';

export const DEFAULT_SETTINGS = {
  templateId: 'modern-executive',
  accentColor: '#ea580c',
  fontFamily: 'jakarta',
  spacing: 'normal',
  pageMode: 'auto', // 'auto' | 'fit1'
  showPageFooter: false,
  manualBreakBefore: '', // '' | 'experience' | 'projects' | 'education' | 'certifications'
};

export function uid(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function loadResumeFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_DATA);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return {
      ...EMPTY_RESUME,
      ...parsed,
      meta: { ...EMPTY_RESUME.meta, ...(parsed.meta || {}) },
      personal: {
        ...EMPTY_RESUME.personal,
        ...(parsed.personal || {}),
        photo: {
          ...EMPTY_RESUME.personal.photo,
          ...(parsed.personal?.photo || {}),
        },
      },
      customSection: {
        ...EMPTY_RESUME.customSection,
        ...(parsed.customSection || {}),
        items: Array.isArray(parsed.customSection?.items) ? parsed.customSection.items : [],
      },
    };
  } catch {
    return null;
  }
}

export function saveResumeToStorage(resume) {
  try {
    localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify(resume));
    return true;
  } catch {
    return false;
  }
}

export function loadSettingsFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettingsToStorage(settings) {
  try {
    localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
  } catch {
    // ignore quota errors
  }
}

export function loadThemeFromStorage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_THEME);
    if (saved === 'dark' || saved === 'light') return saved;
    return 'dark';
  } catch {
    return 'dark';
  }
}

export function saveThemeToStorage(theme) {
  try {
    localStorage.setItem(STORAGE_KEY_THEME, theme);
  } catch {
    // ignore
  }
}

export function calculateCompletion(resume) {
  const checks = [
    Boolean(resume.personal?.fullName?.trim()),
    Boolean(resume.personal?.jobTitle?.trim()),
    Boolean(resume.personal?.email?.trim()),
    Boolean(resume.personal?.phone?.trim() || resume.personal?.location?.trim()),
    Boolean(resume.summary?.trim() && resume.summary.trim().length > 20),
    Array.isArray(resume.experience) && resume.experience.length > 0,
    Array.isArray(resume.education) && resume.education.length > 0,
    Array.isArray(resume.skills) && resume.skills.length >= 3,
    Array.isArray(resume.projects) && resume.projects.length > 0,
    Array.isArray(resume.certifications) && resume.certifications.length > 0,
  ];
  const completed = checks.filter(Boolean).length;
  const percent = Math.round((completed / checks.length) * 100);
  return { percent, completed, total: checks.length };
}

export function exportResumeJSON(resume, settings) {
  const payload = {
    app: 'CVSetu',
    version: 1,
    exportedAt: new Date().toISOString(),
    settings,
    resume,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeName = (resume.meta?.title || resume.personal?.fullName || 'cvsetu-resume')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  a.href = url;
  a.download = `${safeName || 'resume'}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseImportedJSON(text) {
  const parsed = JSON.parse(text);
  const resumeCandidate = parsed?.resume ? parsed.resume : parsed;
  if (!resumeCandidate || typeof resumeCandidate !== 'object' || !resumeCandidate.personal) {
    throw new Error('Invalid CVSetu JSON format.');
  }
  const normalizedResume = {
    ...EMPTY_RESUME,
    ...resumeCandidate,
    meta: { ...EMPTY_RESUME.meta, ...(resumeCandidate.meta || {}) },
    personal: {
      ...EMPTY_RESUME.personal,
      ...(resumeCandidate.personal || {}),
      photo: {
        ...EMPTY_RESUME.personal.photo,
        ...(resumeCandidate.personal?.photo || {}),
      },
    },
    experience: Array.isArray(resumeCandidate.experience) ? resumeCandidate.experience : [],
    education: Array.isArray(resumeCandidate.education) ? resumeCandidate.education : [],
    projects: Array.isArray(resumeCandidate.projects) ? resumeCandidate.projects : [],
    skills: Array.isArray(resumeCandidate.skills) ? resumeCandidate.skills : [],
    certifications: Array.isArray(resumeCandidate.certifications) ? resumeCandidate.certifications : [],
    languages: Array.isArray(resumeCandidate.languages) ? resumeCandidate.languages : [],
    customSection: {
      ...EMPTY_RESUME.customSection,
      ...(resumeCandidate.customSection || {}),
      items: Array.isArray(resumeCandidate.customSection?.items)
        ? resumeCandidate.customSection.items
        : [],
    },
  };

  return {
    resume: normalizedResume,
    settings: parsed?.settings ? { ...DEFAULT_SETTINGS, ...parsed.settings } : null,
  };
}
