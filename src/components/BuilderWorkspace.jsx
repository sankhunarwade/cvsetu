import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Cloud,
  Crown,
  Download,
  Edit3,
  Eye,
  FileText,
  LayoutTemplate,
  Moon,
  MoreVertical,
  RotateCcw,
  Sparkles,
  Sun,
  Trash2,
} from 'lucide-react';
import EditorPanel from './EditorPanel';
import PreviewPanel from './PreviewPanel';
import TemplateDrawer from './TemplateDrawer';
import UserMenu from './UserMenu';
import ResumeRenderer from '../templates/ResumeRenderer';
import { TEMPLATES } from '../data/resumeData';
import { useAuth } from '../context/useAuth';
import { exportResumeDOCX } from '../utils/docxExport';
import { useScrollLock } from '../utils/useScrollLock';

export default function BuilderWorkspace({
  resume,
  settings,
  theme,
  canUndo,
  savedAt,
  isSavingCloud = false,
  onToggleTheme,
  onBackHome,
  onChangeResume,
  onUpdateSettings,
  onLoadSample,
  onClearResume,
  onUndo,
  onSaveToCloud,
  onRequireAuth,
  onUnlockTemplate,
  onOpenDashboard,
  onNotify,
}) {
  const { user, isTemplateUnlocked } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState('edit'); // 'edit' | 'preview'

  useScrollLock(leaveDialogOpen);

  const activeTemplate = TEMPLATES.find((t) => t.id === settings.templateId) || TEMPLATES[1];
  const isLockedPremium = Boolean(activeTemplate.isPremium && !isTemplateUnlocked(activeTemplate.id));

  const handleRequireEditAuth = (mode = 'signin') => {
    onRequireAuth(
      mode === 'signup'
        ? 'Create a free account to edit your resume'
        : 'Sign in to edit your resume',
      null,
      mode
    );
  };
  const handlePrintPDF = () => {
    if (!user) {
      onRequireAuth('Sign in to download your resume PDF', 'pdf', 'signin');
      return;
    }
    if (isLockedPremium) {
      onUnlockTemplate(activeTemplate);
      return;
    }
    const prevTitle = document.title;
    const cleanTitle = (resume.meta?.title || resume.personal?.fullName || 'Resume').trim();
    document.title = cleanTitle;
    onNotify('Opening print dialog — choose "Save as PDF" (A4, Margins: None)');
    setTimeout(() => {
      window.print();
      document.title = prevTitle;
    }, 120);
  };

  const handleDownloadDOCX = async () => {
    if (!user) {
      onRequireAuth('Sign in to download editable Word (.docx) resumes', 'docx');
      return;
    }
    if (isLockedPremium) {
      onUnlockTemplate(activeTemplate);
      return;
    }
    await exportResumeDOCX(resume, settings.accentColor);
    onNotify('Resume exported as editable Word (.docx)!');
  };

  return (
    <div className="h-[100dvh] w-full max-w-full flex flex-col bg-neutral-50 dark:bg-transparent bg-ember-surface text-neutral-900 dark:text-neutral-100 overflow-hidden">
      {/* Top Action Bar */}
      <header className="no-print h-14 shrink-0 px-3 sm:px-5 bg-white/90 dark:bg-[#2a1107]/75 backdrop-blur-xl border-b border-neutral-200 dark:border-orange-900/40 flex items-center justify-between gap-2 z-30">
        {/* Left: Back + Editable Title + Saved Locally */}
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => (user ? setLeaveDialogOpen(true) : onBackHome())}
            className="p-2 rounded-xl bg-white/80 dark:bg-neutral-900/80 border border-neutral-200/80 dark:border-orange-900/40 text-neutral-600 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 shadow-sm shadow-black/10 dark:shadow-black/50 hover:shadow-md transition-all cursor-pointer shrink-0"
            title="Back to Home"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <input
            type="text"
            value={resume.meta?.title || ''}
            readOnly={!user}
            onFocus={() => {
              if (!user) handleRequireEditAuth('signin');
            }}
            onChange={(e) => {
              if (!user) {
                handleRequireEditAuth('signin');
                return;
              }
              onChangeResume({
                ...resume,
                meta: { ...resume.meta, title: e.target.value },
              });
            }}
            placeholder="Untitled Resume"
            aria-label="Resume name"
            className="font-display font-bold text-xs sm:text-sm bg-transparent border border-transparent hover:border-neutral-200 dark:hover:border-neutral-700 focus:border-orange-500 rounded-lg px-1.5 sm:px-2 py-1 text-neutral-900 dark:text-white focus:outline-none min-w-0 flex-1 max-w-[130px] sm:max-w-[200px] truncate"
          />

          <span className="hidden xl:inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-full shrink-0">
            <Check className="w-3 h-3" />
            <span>Saved locally{savedAt ? ` · ${savedAt}` : ''}</span>
          </span>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onLoadSample}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-orange-700 dark:text-orange-300 bg-orange-50 dark:bg-orange-950/70 border border-orange-200/70 dark:border-orange-800/60 hover:bg-orange-100 dark:hover:bg-orange-900/70 shadow-sm shadow-black/10 dark:shadow-black/50 hover:shadow-md transition-all cursor-pointer"
            title="Load Sample Data"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Load Sample</span>
          </button>

          {canUndo ? (
            <button
              type="button"
              onClick={onUndo}
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 border border-amber-200/70 dark:border-amber-800/60 hover:bg-amber-100 shadow-sm shadow-black/10 dark:shadow-black/50 hover:shadow-md transition-all cursor-pointer"
              title="Undo Clear / Restore Previous"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Undo</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onClearResume}
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-white/70 dark:bg-neutral-900/70 border border-neutral-200/80 dark:border-orange-900/35 text-neutral-600 dark:text-neutral-200 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 shadow-sm shadow-black/10 dark:shadow-black/50 hover:shadow-md transition-all cursor-pointer"
              title="Clear All Fields"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Clear</span>
            </button>
          )}

          {/* Template Switcher Drawer */}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-white/80 dark:bg-neutral-900/80 border border-neutral-200 dark:border-orange-900/40 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 shadow-sm shadow-black/10 dark:shadow-black/50 hover:shadow-md transition-all cursor-pointer"
          >
            <LayoutTemplate className="w-3.5 h-3.5 text-orange-500" />
            <span className="hidden sm:inline">{activeTemplate.name}</span>
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            className="p-2 rounded-xl bg-white/80 dark:bg-neutral-900/80 border border-neutral-200 dark:border-orange-900/40 text-neutral-600 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 shadow-sm shadow-black/10 dark:shadow-black/50 hover:shadow-md transition-all cursor-pointer"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Save to Cloud */}
          <button
            type="button"
            onClick={onSaveToCloud}
            disabled={isSavingCloud}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-white/80 dark:bg-neutral-900/80 border border-neutral-200 dark:border-orange-900/40 text-neutral-700 dark:text-neutral-200 hover:border-orange-500 shadow-sm transition-all cursor-pointer disabled:opacity-60"
            title={user ? 'Save to Supabase Cloud' : 'Sign in to save to cloud'}
          >
            <Cloud className="w-3.5 h-3.5 text-orange-500" />
            <span className="hidden lg:inline">{isSavingCloud ? 'Saving...' : user ? 'Save Cloud' : 'Save to Cloud'}</span>
          </button>

          {/* Download DOCX */}
          <button
            type="button"
            onClick={handleDownloadDOCX}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-white/80 dark:bg-neutral-900/80 border border-neutral-200 dark:border-orange-900/40 text-neutral-700 dark:text-neutral-200 hover:border-orange-500 shadow-sm transition-all cursor-pointer"
            title="Download editable Word (.docx)"
          >
            <FileText className="w-3.5 h-3.5 text-orange-500" />
            <span className="hidden md:inline">DOCX</span>
          </button>

          {/* Prominent Download PDF / Unlock (sm+ bar; moved to dropdown on mobile) */}
          <button
            type="button"
            onClick={handlePrintPDF}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-orange-500 via-orange-600 to-amber-500 hover:from-orange-400 hover:to-amber-400 shadow-lg shadow-orange-600/35 hover:shadow-xl hover:shadow-orange-500/45 transition-all cursor-pointer shrink-0"
          >
            {isLockedPremium ? <Crown className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
            <span>{isLockedPremium ? 'Unlock ₹30' : 'Download PDF'}</span>
          </button>

          {user && (
            <UserMenu
              onOpenDashboard={onOpenDashboard}
              onSignedOut={() => {
                onNotify?.('You have signed out.', 'info');
                onBackHome();
              }}
            />
          )}

          {/* Mobile / Tablet Overflow Actions Menu */}
          <div className="relative md:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="p-2 rounded-xl bg-white/80 dark:bg-neutral-900/80 border border-neutral-200 dark:border-orange-900/40 text-neutral-600 dark:text-neutral-200 shadow-sm cursor-pointer"
              aria-label="More actions"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            <AnimatePresence>
              {mobileMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setMobileMenuOpen(false)}
                  />
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 6 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-48 rounded-2xl bg-white dark:bg-[#1e1714] border border-neutral-200 dark:border-orange-900/50 shadow-2xl p-1.5 z-50 space-y-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        handlePrintPDF();
                      }}
                      className="sm:hidden w-full px-3 py-2 rounded-xl text-left text-xs font-bold text-white bg-gradient-to-r from-orange-600 to-orange-500 flex items-center gap-2 cursor-pointer mb-1"
                    >
                      {isLockedPremium ? <Crown className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
                      <span>{isLockedPremium ? 'Unlock PRO (₹30)' : 'Download PDF'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSaveToCloud();
                        setMobileMenuOpen(false);
                      }}
                      className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-2 cursor-pointer"
                    >
                      <Cloud className="w-3.5 h-3.5 text-orange-500" />
                      <span>Save to Cloud</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        handleDownloadDOCX();
                      }}
                      className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-2 cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5 text-orange-500" />
                      <span>Download DOCX</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onLoadSample();
                        setMobileMenuOpen(false);
                      }}
                      className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-950/50 flex items-center gap-2 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Load Sample Data</span>
                    </button>
                    {canUndo ? (
                      <button
                        type="button"
                        onClick={() => {
                          onUndo();
                          setMobileMenuOpen(false);
                        }}
                        className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 flex items-center gap-2 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Undo Clear</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          onClearResume();
                          setMobileMenuOpen(false);
                        }}
                        className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-2 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Clear All Fields</span>
                      </button>
                    )}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Main Split-Screen Workspace */}
      <div className="no-print flex-1 flex overflow-hidden relative">
        {/* Left Editor Panel (with Gradient Sign-In/Up Overlay for Guests) */}
        <div
          className={`${
            mobileTab === 'edit' ? 'flex' : 'hidden'
          } lg:flex w-full lg:w-auto h-full relative`}
        >
          <EditorPanel resume={resume} onChange={onChangeResume} />

          {!user && (
            <div
              onClick={() => handleRequireEditAuth('signin')}
              className="no-print absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-b from-white/75 via-orange-50/85 to-white/90 dark:from-[#09090b]/80 dark:via-[#2a1107]/85 dark:to-[#09090b]/92 backdrop-blur-md cursor-pointer"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-xs rounded-2xl bg-white/95 dark:bg-[#1a1411]/95 border border-orange-500/30 p-6 shadow-2xl shadow-orange-950/25 space-y-4"
              >
                <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center shadow-lg shadow-orange-500/30">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-display font-extrabold text-lg text-neutral-950 dark:text-white">
                    Sign in to Edit Resume
                  </h3>
                  <p className="text-xs text-neutral-600 dark:text-neutral-300 mt-1.5 leading-relaxed">
                    Preview templates freely. Sign in or create a free account to edit fields, save to cloud, and download PDF / DOCX.
                  </p>
                </div>
                <div className="flex flex-col gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleRequireEditAuth('signin')}
                    className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 shadow-lg shadow-orange-600/30 transition-all cursor-pointer"
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRequireEditAuth('signup')}
                    className="w-full py-2.5 px-4 rounded-xl text-xs font-bold border border-neutral-200 dark:border-orange-500/35 bg-neutral-50 dark:bg-black/40 text-neutral-800 dark:text-white hover:border-orange-500 transition-all cursor-pointer"
                  >
                    Sign Up Free
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Live Preview Panel */}
        <div
          className={`${
            mobileTab === 'preview' ? 'flex' : 'hidden'
          } lg:flex flex-1 h-full overflow-hidden`}
        >
          <PreviewPanel
            resume={resume}
            settings={settings}
            onUpdateSettings={onUpdateSettings}
            isLockedPremium={isLockedPremium}
            onUnlockClick={() => onUnlockTemplate(activeTemplate)}
          />
        </div>

        {/* Mobile Floating Edit vs Preview Toggle */}
        <div className="lg:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-40 p-1 rounded-full bg-neutral-900/95 dark:bg-neutral-800/95 backdrop-blur-md border border-neutral-700/70 shadow-2xl flex items-center gap-1">
          {[
            { id: 'edit', label: 'Edit', icon: Edit3 },
            { id: 'preview', label: 'Preview', icon: Eye },
          ].map((tab) => {
            const active = mobileTab === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMobileTab(tab.id)}
                className={`relative px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  active ? 'text-white' : 'text-neutral-300'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-tab-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-orange-600 to-orange-500"
                  />
                )}
                <Icon className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Template Switcher Drawer */}
      <TemplateDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        activeTemplateId={settings.templateId}
        onSelectTemplate={(tpl) => {
          onUpdateSettings({
            templateId: tpl.id,
            accentColor: tpl.defaultAccent,
            fontFamily: tpl.defaultFont,
          });
          onNotify(`Switched to ${tpl.name} template`);
        }}
      />

      {/* Leave Editor Confirmation Dialog */}
      <AnimatePresence>
        {leaveDialogOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
            onClick={() => setLeaveDialogOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 6 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#1a1411] border border-neutral-200 dark:border-orange-900/50 p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center gap-2.5 text-orange-600 dark:text-orange-400">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <h3 className="font-display font-bold text-lg text-neutral-950 dark:text-white">
                  Leave Resume Editor?
                </h3>
              </div>
              <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                Are you sure you want to go back? Your current edits are saved locally in your browser (click Save to Cloud if you want them synced to your account).
              </p>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setLeaveDialogOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                >
                  Keep Editing
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLeaveDialogOpen(false);
                    onBackHome();
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 text-white shadow cursor-pointer"
                >
                  Yes, Go Back
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dedicated Print-Only Container for Exact A4 Vector PDF Export */}
      <div className="hidden print-only-container">
        <ResumeRenderer
          templateId={settings.templateId}
          resume={resume}
          accentColor={settings.accentColor}
          fontFamily={settings.fontFamily}
          spacing={settings.spacing}
        />
      </div>
    </div>
  );
}
