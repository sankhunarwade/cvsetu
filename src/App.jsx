import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import LandingPage from './components/LandingPage';
import BuilderWorkspace from './components/BuilderWorkspace';
import DashboardPage from './components/DashboardPage';
import AuthModal from './components/AuthModal';
import ProfilePage from './components/ProfilePage';
import ProtectedRoute from './components/ProtectedRoute';
import RazorpayModal from './components/RazorpayModal';
import TemplateDrawer from './components/TemplateDrawer';
import AdminPage from './components/AdminPage';
import ResetPasswordPage from './components/ResetPasswordPage';
import LegalPage from './components/LegalPage';
import Toast from './components/Toast';
import RingLoader from './components/RingLoader';
import { AuthProvider } from './context/AuthContext';
import { CatalogProvider } from './context/CatalogContext';
import { useAuth } from './context/useAuth';
import { useCatalog } from './context/useCatalog';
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

function CVSetuApp() {
  const { user, profileModalOpen, closeProfileModal, authTransitionMessage } = useAuth();
  const {
    loading: catalogLoading,
    screenshotRestrictionEnabled,
    printRestrictionEnabled,
  } = useCatalog();
  const navigate = useNavigate();
  const location = useLocation();
  const [minBootDone, setMinBootDone] = useState(false);
  const [bootTimedOut, setBootTimedOut] = useState(false);
  const isAdminRoute = location.pathname.startsWith('/sanketadmin');
  const isBuilderRoute = location.pathname.startsWith('/builder');
  const bootLoading = !bootTimedOut && (!minBootDone || catalogLoading);
  const [theme, setTheme] = useState(() => loadThemeFromStorage());
  const [resume, setResume] = useState(() => loadResumeFromStorage() || structuredClone(SAMPLE_RESUME));
  const [settings, setSettings] = useState(() => loadSettingsFromStorage() || DEFAULT_SETTINGS);
  const [cloudResumeId, setCloudResumeId] = useState(null);
  const [isSavingCloud, setIsSavingCloud] = useState(false);
  const [hasUnsavedCloudChanges, setHasUnsavedCloudChanges] = useState(false);
  const [undoSnapshot, setUndoSnapshot] = useState(null);
  const [savedAt, setSavedAt] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );
  const [toast, setToast] = useState(null);
  const [authModal, setAuthModal] = useState({ open: false, reason: '', pendingAction: null, mode: 'signin' });
  const [unlockModalTemplate, setUnlockModalTemplate] = useState(null);
  const [landingTemplateDrawerOpen, setLandingTemplateDrawerOpen] = useState(false);
  const toastTimer = useRef(null);

  // Minimum smooth boot loader duration + safety timeout on page refresh
  useEffect(() => {
    const minTimer = setTimeout(() => setMinBootDone(true), 450);
    const maxTimer = setTimeout(() => setBootTimedOut(true), 1800);
    return () => {
      clearTimeout(minTimer);
      clearTimeout(maxTimer);
    };
  }, []);

  // Reset scroll position when navigating between routes
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [location.pathname]);

  // Support legacy profileModalOpen trigger by routing to /profile
  useEffect(() => {
    if (profileModalOpen && user) {
      closeProfileModal();
      navigate('/profile');
    }
  }, [profileModalOpen, user, closeProfileModal, navigate]);

  const redirectedFromProtected = Boolean(location.state?.requireAuth && !user);
  const authOpen = authModal.open || redirectedFromProtected;
  const authReason = authModal.reason || (redirectedFromProtected ? location.state?.reason : '');
  const closeAuthModal = () => {
    setAuthModal({ open: false, reason: '', pendingAction: null, mode: 'signin' });
    if (location.state?.requireAuth) {
      navigate(location.pathname, { replace: true, state: {} });
    }
  };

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

  // Anti-screenshot & anti-direct-print protection ONLY while editing a resume on /builder (controlled by Admin)
  useEffect(() => {
    const ssEnabled = isBuilderRoute && Boolean(screenshotRestrictionEnabled);
    const printEnabled = isBuilderRoute && Boolean(printRestrictionEnabled);

    document.documentElement.classList.toggle('cv-ss-restricted', ssEnabled);
    document.documentElement.classList.toggle('cv-print-restricted', printEnabled);

    if (!ssEnabled) {
      document.documentElement.classList.remove('cv-capture-shield');
    }

    if (!ssEnabled && !printEnabled) {
      return undefined;
    }

    let shieldTimer = null;

    const triggerCaptureShield = (message) => {
      if (ssEnabled) {
        document.documentElement.classList.add('cv-capture-shield');
        if (shieldTimer) clearTimeout(shieldTimer);
        shieldTimer = setTimeout(() => {
          if (document.hasFocus() && !document.hidden) {
            document.documentElement.classList.remove('cv-capture-shield');
          }
        }, 2000);
      }
      if (message) {
        notify(message, 'info');
      }
    };

    const handleKeyDown = (e) => {
      const key = e.key?.toLowerCase();
      const isPrintShortcut = (e.ctrlKey || e.metaKey) && key === 'p';
      const isPrintScreen = e.key === 'PrintScreen' || e.code === 'PrintScreen';
      const isMetaOrWinKey = e.key === 'Meta' || e.key === 'OS' || e.metaKey;
      const isScreenshotShortcut =
        ((e.ctrlKey || e.metaKey) && e.shiftKey && key === 's') ||
        (e.metaKey && e.shiftKey && ['3', '4', '5'].includes(key));

      if (printEnabled && isPrintShortcut) {
        e.preventDefault();
        e.stopPropagation();
        triggerCaptureShield('Direct Ctrl+P printing is disabled — use the Download button for unlocked resumes.');
        return;
      }

      if (ssEnabled && (isPrintScreen || isScreenshotShortcut)) {
        e.preventDefault();
        e.stopPropagation();
        if (isPrintScreen && navigator.clipboard?.writeText) {
          navigator.clipboard.writeText('').catch(() => {});
        }
        triggerCaptureShield('Screenshots of resume previews are restricted.');
        return;
      }

      if (ssEnabled && isMetaOrWinKey) {
        document.documentElement.classList.add('cv-capture-shield');
        if (shieldTimer) clearTimeout(shieldTimer);
        shieldTimer = setTimeout(() => {
          if (document.hasFocus() && !document.hidden) {
            document.documentElement.classList.remove('cv-capture-shield');
          }
        }, 1500);
      }
    };

    const handleKeyUp = (e) => {
      if (ssEnabled && (e.key === 'PrintScreen' || e.code === 'PrintScreen')) {
        if (navigator.clipboard?.writeText) {
          navigator.clipboard.writeText('').catch(() => {});
        }
        triggerCaptureShield('Screenshots of resume previews are restricted.');
      }
    };

    const handleBlur = () => {
      if (ssEnabled) {
        document.documentElement.classList.add('cv-capture-shield');
      }
    };

    const handleFocus = () => {
      if (!document.hidden) {
        document.documentElement.classList.remove('cv-capture-shield');
      }
    };

    const handleVisibility = () => {
      if (!ssEnabled) return;
      if (document.hidden) {
        document.documentElement.classList.add('cv-capture-shield');
      } else if (document.hasFocus()) {
        document.documentElement.classList.remove('cv-capture-shield');
      }
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true });
    if (ssEnabled) {
      window.addEventListener('keyup', handleKeyUp, { capture: true });
      window.addEventListener('blur', handleBlur);
      window.addEventListener('focus', handleFocus);
      document.addEventListener('visibilitychange', handleVisibility);
    }

    return () => {
      if (shieldTimer) clearTimeout(shieldTimer);
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
      window.removeEventListener('keyup', handleKeyUp, { capture: true });
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
      document.documentElement.classList.remove('cv-capture-shield');
      document.documentElement.classList.remove('cv-ss-restricted');
      document.documentElement.classList.remove('cv-print-restricted');
    };
  }, [notify, isBuilderRoute, screenshotRestrictionEnabled, printRestrictionEnabled]);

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
        setHasUnsavedCloudChanges(false);
        notify('Account ready & draft saved!');
      } catch (err) {
        notify(err.message || 'Cloud sync failed', 'info');
      }
    } else {
      notify('Signed in successfully!');
    }

    if (action === 'open-builder') {
      navigate('/builder');
    } else if (action === 'docx') {
      await exportResumeDOCX(resume, settings.accentColor);
      notify('DOCX downloaded!');
    }
  };

  const updateResume = (nextResume, markUnsaved = true) => {
    setResume(nextResume);
    setSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    if (markUnsaved) {
      setHasUnsavedCloudChanges(true);
    }
  };

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleUpdateSettings = (patch) => {
    setSettings((prev) => ({ ...prev, ...patch }));
    setHasUnsavedCloudChanges(true);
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
      setHasUnsavedCloudChanges(false);
      notify('Saved to Cloud!');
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
    navigate('/builder');
  };

  const handleTrySampleFromLanding = () => {
    setCloudResumeId(null);
    updateResume(structuredClone(SAMPLE_RESUME));
    navigate('/builder');
    notify('Sample resume loaded — customize or download PDF/DOCX!');
  };

  const handleEditCloudResume = (row) => {
    setCloudResumeId(row.id);
    updateResume(row.data || structuredClone(EMPTY_RESUME), false);
    setSettings({
      ...DEFAULT_SETTINGS,
      ...(row.style_config || {}),
      templateId: row.template_id || DEFAULT_SETTINGS.templateId,
    });
    setHasUnsavedCloudChanges(false);
    navigate('/builder');
  };

  const handleCreateNewFromDashboard = () => {
    setCloudResumeId(null);
    updateResume(structuredClone(EMPTY_RESUME), false);
    setHasUnsavedCloudChanges(false);
    navigate('/builder');
  };

  const renderLanding = (initialPage) => (
    <LandingPage
      key={initialPage}
      theme={theme}
      initialPage={initialPage}
      onToggleTheme={handleToggleTheme}
      onStartBuilder={() => setLandingTemplateDrawerOpen(true)}
      onTrySample={handleTrySampleFromLanding}
      onSelectTemplate={handleSelectTemplateFromLanding}
      onOpenAuth={() => setAuthModal({ open: true, reason: '', pendingAction: null, mode: 'signin' })}
      onOpenDashboard={() => navigate('/my_resumes')}
      onNotify={notify}
    />
  );

  return (
    <>
      <Routes>
        {/* Public Pages */}
        <Route path="/" element={renderLanding('home')} />
        <Route path="/templates" element={renderLanding('templates')} />
        <Route path="/features" element={renderLanding('features')} />
        <Route path="/guide" element={renderLanding('guide')} />
        <Route path="/faq" element={renderLanding('faq')} />
        <Route
          path="/privacy-policy"
          element={
            <LegalPage
              mode="privacy"
              theme={theme}
              onToggleTheme={handleToggleTheme}
              onStartBuilder={() => setLandingTemplateDrawerOpen(true)}
              onOpenAuth={() => setAuthModal({ open: true, reason: '', pendingAction: null, mode: 'signin' })}
              onOpenDashboard={() => navigate('/my_resumes')}
              onNotify={notify}
            />
          }
        />
        <Route
          path="/terms-of-service"
          element={
            <LegalPage
              mode="terms"
              theme={theme}
              onToggleTheme={handleToggleTheme}
              onStartBuilder={() => setLandingTemplateDrawerOpen(true)}
              onOpenAuth={() => setAuthModal({ open: true, reason: '', pendingAction: null, mode: 'signin' })}
              onOpenDashboard={() => navigate('/my_resumes')}
              onNotify={notify}
            />
          }
        />
        <Route
          path="/builder"
          element={
            <BuilderWorkspace
              resume={resume}
              settings={settings}
              theme={theme}
              canUndo={Boolean(undoSnapshot)}
              savedAt={savedAt}
              isSavingCloud={isSavingCloud}
              hasUnsavedCloudChanges={hasUnsavedCloudChanges}
              onToggleTheme={handleToggleTheme}
              onBackHome={() => navigate(user ? '/my_resumes' : '/')}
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
              onOpenDashboard={() => navigate('/my_resumes')}
              onNotify={notify}
            />
          }
        />

        {/* Protected Routes (Authenticated Users Only) */}
        <Route
          path="/my_resumes"
          element={
            <ProtectedRoute reason="Sign in to access My Cloud Resumes">
              <DashboardPage
                theme={theme}
                onToggleTheme={handleToggleTheme}
                onBackHome={() => navigate('/')}
                onCreateNew={handleCreateNewFromDashboard}
                onEditResume={handleEditCloudResume}
                onUnlockTemplate={(tpl) => setUnlockModalTemplate(tpl)}
                onOpenDashboard={() => navigate('/my_resumes')}
                onNotify={notify}
              />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute reason="Sign in to edit your profile and account">
              <ProfilePage
                theme={theme}
                onToggleTheme={handleToggleTheme}
                onBack={() => navigate(-1)}
                onOpenDashboard={() => navigate('/my_resumes')}
                onNotify={notify}
                onProfileDeleted={() => {
                  setCloudResumeId(null);
                  navigate('/');
                }}
              />
            </ProtectedRoute>
          }
        />

        {/* Hidden Admin Console Route (Not linked publicly) */}
        <Route path="/sanketadmin" element={<AdminPage onNotify={notify} />} />

        {/* Password Reset Route (for email reset links) */}
        <Route path="/reset-password" element={<ResetPasswordPage onNotify={notify} />} />

        {/* Catch-all fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <AuthModal
        key={authModal.mode || 'signin'}
        open={authOpen}
        initialMode={authModal.mode || 'signin'}
        reason={authReason}
        onSuccess={async (signedInUser) => {
          const targetFrom = location.state?.from;
          await handleAuthSuccess(signedInUser);
          if (targetFrom) navigate(targetFrom, { replace: true, state: {} });
        }}
        onClose={closeAuthModal}
      />

      <RazorpayModal
        template={unlockModalTemplate}
        onClose={() => setUnlockModalTemplate(null)}
        onUnlocked={(tpl) => notify(`${tpl.name} unlocked! Unlimited PDF & DOCX enabled.`)}
      />

      <TemplateDrawer
        open={landingTemplateDrawerOpen}
        onClose={() => setLandingTemplateDrawerOpen(false)}
        activeTemplateId={settings.templateId}
        onSelectTemplate={(tpl) => {
          setLandingTemplateDrawerOpen(false);
          handleUpdateSettings({
            templateId: tpl.id,
            accentColor: tpl.defaultAccent,
            fontFamily: tpl.defaultFont,
          });
          navigate('/builder');
        }}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />

      {(bootLoading || Boolean(authTransitionMessage)) && (
        <div
          className={`fixed inset-0 z-[9999] flex items-center justify-center transition-opacity duration-300 ${
            isAdminRoute
              ? 'bg-[#07130e] bg-admin-surface'
              : 'bg-neutral-50 dark:bg-[#080707] bg-ember-surface'
          }`}
          aria-label="Loading CVSetu"
        >
          <RingLoader size="xl" label={authTransitionMessage || ''} />
        </div>
      )}
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CatalogProvider>
        <CVSetuApp />
      </CatalogProvider>
    </AuthProvider>
  );
}
