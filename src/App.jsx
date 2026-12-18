import { useEffect, useRef, useState } from 'react';
import LandingPage from './components/LandingPage';
import BuilderWorkspace from './components/BuilderWorkspace';
import Toast from './components/Toast';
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

export default function App() {
  const [view, setView] = useState('landing'); // 'landing' | 'builder'
  const [theme, setTheme] = useState(() => loadThemeFromStorage());
  const [resume, setResume] = useState(() => loadResumeFromStorage() || structuredClone(SAMPLE_RESUME));
  const [settings, setSettings] = useState(() => loadSettingsFromStorage() || DEFAULT_SETTINGS);
  const [undoSnapshot, setUndoSnapshot] = useState(null);
  const [savedAt, setSavedAt] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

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

  const updateResume = (nextResume) => {
    setResume(nextResume);
    setSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  };

  // Auto-save settings to localStorage
  useEffect(() => {
    saveSettingsToStorage(settings);
  }, [settings]);

  const notify = (message, type = 'success') => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ id: uid('toast'), message, type });
    toastTimer.current = setTimeout(() => setToast(null), 3500);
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

  const handleSelectTemplateFromLanding = (tpl) => {
    handleUpdateSettings({
      templateId: tpl.id,
      accentColor: tpl.defaultAccent,
      fontFamily: tpl.defaultFont,
    });
    setView('builder');
  };

  const handleTrySampleFromLanding = () => {
    updateResume(structuredClone(SAMPLE_RESUME));
    setView('builder');
    notify('Sample resume loaded — customize or download PDF!');
  };

  return (
    <>
      {view === 'landing' ? (
        <LandingPage
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onStartBuilder={() => setView('builder')}
          onTrySample={handleTrySampleFromLanding}
          onSelectTemplate={handleSelectTemplateFromLanding}
        />
      ) : (
        <BuilderWorkspace
          resume={resume}
          settings={settings}
          theme={theme}
          canUndo={Boolean(undoSnapshot)}
          savedAt={savedAt}
          onToggleTheme={handleToggleTheme}
          onBackHome={() => setView('landing')}
          onChangeResume={updateResume}
          onUpdateSettings={handleUpdateSettings}
          onLoadSample={handleLoadSample}
          onClearResume={handleClearResume}
          onUndo={handleUndo}
          onExportJSON={handleExportJSON}
          onImportJSON={handleImportJSON}
          onNotify={notify}
        />
      )}

      <Toast toast={toast} onClose={() => setToast(null)} />
    </>
  );
}
