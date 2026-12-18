import { useCallback, useEffect, useRef, useState } from 'react';
import LandingPage from './components/LandingPage';
import BuilderWorkspace from './components/BuilderWorkspace';
import DashboardPage from './components/DashboardPage';
import AuthModal from './components/AuthModal';
import ProfilePage from './components/ProfilePage';
import RazorpayModal from './components/RazorpayModal';
import Toast from './components/Toast';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/useAuth';
import { EMPTY_RESUME, SAMPLE_RESUME } from './data/resumeData';
import {
  DEFAULT_SETTINGS,
  exportResumeJSON,
  loadResumeFromStorage,
  loadSettingsFromStorage,
  loadThemeFromStorage,
  parseImportedJSON,
  saveResumeToStorage,
  saveSettingsToStorage,
  saveThemeToStorage,
  uid,
} from './utils/storage';
import { saveCloudResume } from './utils/cloudResumes';
import { exportResumeDOCX } from './utils/docxExport';

function ResumovaApp() {
  const { user, profileModalOpen, closeProfileModal } = useAuth();
  const [view, setView] = useState('landing'); // 'landing' | 'builder' | 'dashboard'
  const [theme, setTheme] = useState(() => loadThemeFromStorage());
  const [resume, setResume] = useState(() => loadResumeFromStorage() || structuredClone(SAMPLE_RESUME));
  const [settings, setSettings] = useState(() => loadSettingsFromStorage() || DEFAULT_SETTINGS);
  const [cloudResumeId, setCloudResumeId] = useState(null);
  const [isSavingCloud, setIsSavingCloud] = useState(false);
  const [undoSnapshot, setUndoSnapshot] = useState(null);
  const [savedAt, setSavedAt] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );
  const [toast, setToast] = useState(null);
  const [authModal, setAuthModal] = useState({ open: false, reason: '', pendingAction: null, mode: 'signin' });
  const [unlockModalTemplate, setUnlockModalTemplate] = useState(null);
  const toastTimer = useRef(null);

  // Reset scroll position when navigating between top-level pages
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [view, profileModalOpen]);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveThemeToStorage(theme);
  }, [theme]);

  // Auto-save resume to localStorage
  useEffect(() => {
    saveResumeToStorage(resume);
  }, [resume]);

  // Auto-save settings to localStorage
  useEffect(() => {
    saveSettingsToStorage(settings);
  }, [settings]);

  const notify = useCallback((message, type = 'success') => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ id: uid('toast'), message, type });
    toastTimer.current = setTimeout(() => setToast(null), 3500);
  }, []);

  const handleAuthSuccess = async (authedUser) => {
    const action = authModal.pendingAction;
    setAuthModal({ open: false, reason: '', pendingAction: null, mode: 'signin' });

    const activeUser = authedUser || user;
    if (activeUser && action) {
      try {
        const saved = await saveCloudResume({
          id: cloudResumeId,
          userId: activeUser.id,
          title: resume.meta?.title || 'Untitled Resume',
          templateId: settings.templateId,
          data: resume,
          styleConfig: settings,
        });
        setCloudResumeId(saved.id);
        notify('Account ready & draft saved!');
      } catch (err) {
        notify(err.message || 'Cloud sync failed', 'info');
      }
    } else {
      notify('Signed in successfully!');
    }

    if (action === 'open-builder') {
      setView('builder');
    } else if (action === 'docx') {
      await exportResumeDOCX(resume, settings.accentColor);
      notify('DOCX downloaded!');
    }
  };

  const updateResume = (nextResume) => {
    setResume(nextResume);
    setSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  };

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleUpdateSettings = (patch) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleLoadSample = () => {
    setUndoSnapshot(structuredClone(resume));
    updateResume(structuredClone(SAMPLE_RESUME));
    notify('Sample resume data loaded!');
  };

  const handleClearResume = () => {
    setUndoSnapshot(structuredClone(resume));
    updateResume(structuredClone(EMPTY_RESUME));
    notify('Cleared all fields (click Undo to restore)', 'info');
  };

  const handleUndo = () => {
    if (!undoSnapshot) return;
    updateResume(undoSnapshot);
    setUndoSnapshot(null);
    notify('Previous resume restored!');
  };

  const handleExportJSON = () => {
    exportResumeJSON(resume, settings);
    notify('Resume exported as JSON!');
  };

  const handleImportJSON = (text) => {
    const { resume: importedResume, settings: importedSettings } = parseImportedJSON(text);
    setUndoSnapshot(structuredClone(resume));
    updateResume(importedResume);
    if (importedSettings) setSettings(importedSettings);
    notify('Resume imported from JSON!');
  };

  const handleSaveToCloud = async () => {
    if (!user) {
      setAuthModal({
        open: true,
        reason: 'Sign in to save your resume to the cloud',
        pendingAction: 'save',
      });
      return;
    }
    setIsSavingCloud(true);
    try {
      const saved = await saveCloudResume({
        id: cloudResumeId,
        userId: user.id,
        title: resume.meta?.title || 'Untitled Resume',
        templateId: settings.templateId,
        data: resume,
        styleConfig: settings,
      });
      setCloudResumeId(saved.id);
      notify('Saved to Supabase Cloud!');
    } catch (err) {
      notify(err.message || 'Cloud save failed', 'info');
    } finally {
      setIsSavingCloud(false);
    }
  };

  const handleSelectTemplateFromLanding = (tpl) => {
    handleUpdateSettings({
      templateId: tpl.id,
      accentColor: tpl.defaultAccent,
      fontFamily: tpl.defaultFont,
    });
    if (!user) {
      setAuthModal({
        open: true,
        reason: `Sign in to start building with ${tpl.name}`,
        pendingAction: 'open-builder',
      });
      return;
    }
    setView('builder');
  };

  const handleTrySampleFromLanding = () => {
    setCloudResumeId(null);
    updateResume(structuredClone(SAMPLE_RESUME));
    setView('builder');
    notify('Sample resume loaded — customize or download PDF/DOCX!');
  };

  const handleEditCloudResume = (row) => {
    setCloudResumeId(row.id);
    updateResume(row.data || structuredClone(EMPTY_RESUME));
    setSettings({
      ...DEFAULT_SETTINGS,
      ...(row.style_config || {}),
      templateId: row.template_id || DEFAULT_SETTINGS.templateId,
    });
    setView('builder');
  };

  const handleCreateNewFromDashboard = () => {
    setCloudResumeId(null);
    updateResume(structuredClone(EMPTY_RESUME));
    setView('builder');
  };

  return (
    <>
      {profileModalOpen && user ? (
        <ProfilePage
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onBack={closeProfileModal}
          onOpenDashboard={() => {
            closeProfileModal();
            setView('dashboard');
          }}
          onNotify={notify}
          onProfileDeleted={() => {
            closeProfileModal();
            setCloudResumeId(null);
            setView('landing');
          }}
        />
      ) : (
        <>
          {view === 'landing' && (
            <LandingPage
              theme={theme}
              onToggleTheme={handleToggleTheme}
              onStartBuilder={() => setView('builder')}
              onTrySample={handleTrySampleFromLanding}
              onSelectTemplate={handleSelectTemplateFromLanding}
              onOpenAuth={() => setAuthModal({ open: true, reason: '', pendingAction: null })}
              onOpenDashboard={() => setView('dashboard')}
              onNotify={notify}
            />
          )}

          {view === 'dashboard' && (
            <DashboardPage
              theme={theme}
              onToggleTheme={handleToggleTheme}
              onBackHome={() => setView('landing')}
              onCreateNew={handleCreateNewFromDashboard}
              onEditResume={handleEditCloudResume}
              onUnlockTemplate={(tpl) => setUnlockModalTemplate(tpl)}
              onOpenDashboard={() => setView('dashboard')}
              onNotify={notify}
            />
          )}

          {view === 'builder' && (
            <BuilderWorkspace
              resume={resume}
              settings={settings}
              theme={theme}
              canUndo={Boolean(undoSnapshot)}
              savedAt={savedAt}
              isSavingCloud={isSavingCloud}
              onToggleTheme={handleToggleTheme}
              onBackHome={() => setView(user ? 'dashboard' : 'landing')}
              onChangeResume={updateResume}
              onUpdateSettings={handleUpdateSettings}
              onLoadSample={handleLoadSample}
              onClearResume={handleClearResume}
              onUndo={handleUndo}
              onExportJSON={handleExportJSON}
              onImportJSON={handleImportJSON}
              onSaveToCloud={handleSaveToCloud}
              onRequireAuth={(reason, pendingAction, mode = 'signin') =>
                setAuthModal({ open: true, reason, pendingAction, mode })
              }
              onUnlockTemplate={(tpl) => setUnlockModalTemplate(tpl)}
              onOpenDashboard={() => setView('dashboard')}
              onNotify={notify}
            />
          )}
        </>
      )}

      <AuthModal
        key={authModal.mode || 'signin'}
        open={authModal.open}
        initialMode={authModal.mode || 'signin'}
        reason={authModal.reason}
        onSuccess={handleAuthSuccess}
        onClose={() => setAuthModal({ open: false, reason: '', pendingAction: null, mode: 'signin' })}
      />

      <RazorpayModal
        template={unlockModalTemplate}
        onClose={() => setUnlockModalTemplate(null)}
        onUnlocked={(tpl) => notify(`${tpl.name} unlocked! Unlimited PDF & DOCX enabled.`)}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ResumovaApp />
    </AuthProvider>
  );
}
