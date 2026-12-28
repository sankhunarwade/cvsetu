import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ChevronDown,
  Cloud,
  Crown,
  Download,
  Edit3,
  Eye,
  FileText,
  Image as ImageIcon,
  LayoutTemplate,
  MoreVertical,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { toJpeg } from 'html-to-image';
import EditorPanel from './EditorPanel';
import PreviewPanel from './PreviewPanel';
import TemplateDrawer from './TemplateDrawer';
import UserMenu from './UserMenu';
import ResumeRenderer from '../templates/ResumeRenderer';
import { useCatalog } from '../context/useCatalog';
import { useAuth } from '../context/useAuth';
import { exportResumeDOCX } from '../utils/docxExport';
import { parseUploadedResumeFile } from '../utils/resumeParser';
import { useScrollLock } from '../utils/useScrollLock';

export default function BuilderWorkspace({
  resume,
  settings,
  canUndo,
  savedAt,
  isSavingCloud = false,
  hasUnsavedCloudChanges = false,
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
  const { user, isTemplateUnlocked, signInWithGoogle } = useAuth();
  const { templates } = useCatalog();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [downloadMenuOpen, setDownloadMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState('edit'); // 'edit' | 'preview'
  const [guestScrollTop, setGuestScrollTop] = useState(0);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [importingResume, setImportingResume] = useState(false);
  const [exportingJpg, setExportingJpg] = useState(false);
  const printContainerRef = useRef(null);

  // Pinterest-style scroll progress: 0 at top (Personal Info visible), 1 after scrolling ~140px
  const smokeProgress = !user ? Math.min(1, Math.max(0, (guestScrollTop - 16) / 124)) : 0;

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
    } catch {
      handleRequireEditAuth('signin');
    } finally {
      setGoogleLoading(false);
    }
  };

  useScrollLock(leaveDialogOpen);

  const activeTemplate = useMemo(
    () =>
      templates.find((t) => t.id === settings.templateId) ||
      templates[0] || { id: settings.templateId, name: 'Template', isPremium: false },
    [templates, settings.templateId]
  );
  const isLockedPremium = Boolean(activeTemplate?.isPremium && !isTemplateUnlocked(activeTemplate.id));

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
    const rawPdfName = (resume.personal?.fullName || resume.meta?.title || 'Resume').trim();
    const safePdfName = rawPdfName.replace(/[^a-z0-9]+/gi, '_').replace(/(^_|_$)/g, '') || 'Resume';
    document.title = `${safePdfName}_CVSetu`;
    document.body.classList.add('cv-allow-print');
    const cleanupPrint = () => {
      document.body.classList.remove('cv-allow-print');
      document.title = prevTitle;
      window.removeEventListener('afterprint', cleanupPrint);
    };
    window.addEventListener('afterprint', cleanupPrint);
    onNotify('Opening print dialog — choose "Save as PDF" (A4, Margins: None)');
    setTimeout(() => {
      window.print();
      setTimeout(cleanupPrint, 1000);
    }, 120);
  };

  const handleImportExistingResume = async (file) => {
    if (!file) return;
    if (!user) {
      handleRequireEditAuth('signin');
      return;
    }
    setImportingResume(true);
    try {
      const parsed = await parseUploadedResumeFile(file);
      onChangeResume(parsed);
      onNotify?.('Resume imported & fields auto-populated!');
    } catch (err) {
      onNotify?.(err.message || 'Could not parse resume file.', 'info');
    } finally {
      setImportingResume(false);
    }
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

  const handleDownloadJPG = async () => {
    if (!user) {
      onRequireAuth('Sign in to download your resume as JPG', 'jpg');
      return;
    }
    if (isLockedPremium) {
      onUnlockTemplate(activeTemplate);
      return;
    }
    const container = printContainerRef.current;
    const sheetEl = container?.querySelector('.a4-sheet');
    if (!container || !sheetEl) {
      onNotify?.('Could not prepare JPG export.', 'info');
      return;
    }
    setExportingJpg(true);
    const prevCssText = container.style.cssText;
    try {
      container.style.cssText =
        'display:block !important; position:fixed; left:-99999px; top:0; width:210mm; background:#ffffff; z-index:-1;';
      const dataUrl = await toJpeg(sheetEl, {
        quality: 0.95,
        pixelRatio: 2,
        backgroundColor: '#ffffff',
      });
      const rawName = (resume.personal?.fullName || resume.meta?.title || 'Resume').trim();
      const safeName = rawName.replace(/[^a-z0-9]+/gi, '_').replace(/(^_|_$)/g, '') || 'Resume';
      const link = document.createElement('a');
      link.download = `${safeName}_CVSetu.jpg`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      onNotify('Resume exported as JPG image!');
    } catch {
      onNotify?.('Failed to export JPG. Please try PDF or DOCX.', 'info');
    } finally {
      container.style.cssText = prevCssText;
      setExportingJpg(false);
    }
  };

  return (
    <div className="h-[100dvh] w-full max-w-full flex flex-col bg-neutral-50 dark:bg-transparent bg-ember-surface text-neutral-900 dark:text-neutral-100 overflow-hidden print:block print:h-auto print:min-h-0 print:overflow-visible print:bg-white">
      {/* Top Action Bar */}
      <header className="no-print h-14 shrink-0 px-3 sm:px-5 bg-white/90 dark:bg-[#2a1107]/75 backdrop-blur-xl border-b border-neutral-200 dark:border-orange-900/40 flex items-center justify-between gap-2 z-30">
        {/* Left: Back + Editable Title + Saved Locally */}
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => (user && hasUnsavedCloudChanges ? setLeaveDialogOpen(true) : onBackHome())}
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
            className="font-display font-bold text-xs sm:text-sm bg-neutral-100/90 dark:bg-black/45 border border-neutral-200/90 dark:border-orange-900/50 hover:border-orange-400/60 focus:border-orange-500 rounded-xl px-2.5 sm:px-3 py-1.5 text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none min-w-0 flex-1 max-w-[140px] sm:max-w-[210px] truncate transition-colors"
          />

          <span className="hidden xl:inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-full shrink-0">
            <Check className="w-3 h-3" />
            <span>Saved locally{savedAt ? ` · ${savedAt}` : ''}</span>
          </span>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Active Template Name + Change Template Button */}
          <span
            className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-neutral-100/90 dark:bg-black/40 border border-neutral-200/80 dark:border-orange-900/40 text-neutral-700 dark:text-neutral-200 max-w-[160px] truncate"
            title={`Current Template: ${activeTemplate.name}`}
          >
            <LayoutTemplate className="w-3.5 h-3.5 text-orange-500 shrink-0" />
            <span className="truncate">{activeTemplate.name}</span>
          </span>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-white/80 dark:bg-neutral-900/80 border border-neutral-200 dark:border-orange-900/40 text-neutral-700 dark:text-neutral-200 hover:border-orange-500/50 hover:bg-neutral-100 dark:hover:bg-neutral-800 shadow-sm shadow-black/10 dark:shadow-black/50 hover:shadow-md transition-all cursor-pointer"
            title="Change Template"
          >
            <LayoutTemplate className="w-3.5 h-3.5 text-orange-500 lg:hidden" />
            <span className="hidden sm:inline">Change Template</span>
          </button>

          <button
            type="button"
            onClick={onLoadSample}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-orange-700 dark:text-orange-300 bg-orange-50 dark:bg-orange-950/70 border border-orange-200/70 dark:border-orange-800/60 hover:bg-orange-100 dark:hover:bg-orange-900/70 shadow-sm shadow-black/10 dark:shadow-black/50 hover:shadow-md transition-all cursor-pointer"
            title="Load Sample Data"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Sample</span>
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
              <span className="hidden md:inline">Clear</span>
            </button>
          )}

          {/* Save */}
          <button
            type="button"
            onClick={onSaveToCloud}
            disabled={isSavingCloud}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/80 dark:bg-neutral-900/80 border border-neutral-200 dark:border-orange-900/40 text-neutral-700 dark:text-neutral-200 hover:border-orange-500 shadow-sm transition-all cursor-pointer disabled:opacity-60"
            title={user ? 'Save to Cloud' : 'Sign in to save'}
          >
            <Cloud className="w-3.5 h-3.5 text-orange-500" />
            <span>{isSavingCloud ? 'Saving...' : 'Save'}</span>
          </button>

          {/* Single Download Dropdown Button (PDF / DOCX / JPG) */}
          <div className="relative hidden sm:block">
            <button
              type="button"
              disabled={exportingJpg}
              onClick={() => {
                if (isLockedPremium) {
                  onUnlockTemplate(activeTemplate);
                  return;
                }
                setDownloadMenuOpen((prev) => !prev);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-orange-500 via-orange-600 to-amber-500 hover:from-orange-400 hover:to-amber-400 shadow-lg shadow-orange-600/35 hover:shadow-xl hover:shadow-orange-500/45 transition-all cursor-pointer shrink-0 disabled:opacity-60"
            >
              {isLockedPremium ? <Crown className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
              <span>{exportingJpg ? 'Exporting...' : isLockedPremium ? 'Unlock ₹30' : 'Download'}</span>
              {!isLockedPremium && (
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    downloadMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              )}
            </button>

            <AnimatePresence>
              {downloadMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setDownloadMenuOpen(false)}
                  />
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 6 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 mt-2 w-48 rounded-2xl bg-white dark:bg-[#1e1714] border border-neutral-200 dark:border-orange-900/50 shadow-2xl p-1.5 z-50 space-y-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setDownloadMenuOpen(false);
                        handlePrintPDF();
                      }}
                      className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-neutral-700 dark:text-neutral-200 hover:bg-orange-50 dark:hover:bg-orange-950/50 flex items-center gap-2.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-orange-500" />
                      <span>Download PDF (.pdf)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDownloadMenuOpen(false);
                        handleDownloadDOCX();
                      }}
                      className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-neutral-700 dark:text-neutral-200 hover:bg-orange-50 dark:hover:bg-orange-950/50 flex items-center gap-2.5 cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5 text-orange-500" />
                      <span>Download Word (.docx)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDownloadMenuOpen(false);
                        handleDownloadJPG();
                      }}
                      className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-neutral-700 dark:text-neutral-200 hover:bg-orange-50 dark:hover:bg-orange-950/50 flex items-center gap-2.5 cursor-pointer"
                    >
                      <ImageIcon className="w-3.5 h-3.5 text-orange-500" />
                      <span>Download Image (.jpg)</span>
                    </button>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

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
                      <span>Save</span>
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
                        setMobileMenuOpen(false);
                        handleDownloadJPG();
                      }}
                      className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-2 cursor-pointer"
                    >
                      <ImageIcon className="w-3.5 h-3.5 text-orange-500" />
                      <span>Download JPG</span>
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
        {/* Left Editor Panel (Guests see Personal Info; scrolling reveals bottom smoke Sign-In sheet) */}
        <div
          onFocusCapture={(e) => {
            if (!user) {
              e.target.blur?.();
              handleRequireEditAuth('signin');
            }
          }}
          className={`${
            mobileTab === 'edit' ? 'flex' : 'hidden'
          } lg:flex w-full lg:w-auto h-full relative overflow-hidden`}
        >
          <EditorPanel
            resume={resume}
            onChange={onChangeResume}
            onScroll={setGuestScrollTop}
            onImportResumeFile={handleImportExistingResume}
            importingResume={importingResume}
          />

          {/* Subtle bottom mist hint before guest starts scrolling */}
          {!user && smokeProgress < 0.12 && (
            <div className="no-print pointer-events-none absolute inset-x-0 bottom-0 h-20 z-10 bg-gradient-to-t from-white/90 via-orange-50/50 to-transparent dark:from-[#0b0705]/95 dark:via-[#140a06]/60 dark:to-transparent" />
          )}

          {/* Pinterest-inspired Scroll-Triggered Smoke Sign-In Sheet */}
          {!user && (
            <div
              style={{
                opacity: smokeProgress,
                transform: `translateY(${(1 - smokeProgress) * 100}%)`,
                pointerEvents: smokeProgress > 0.2 ? 'auto' : 'none',
                transition: 'transform 120ms ease-out, opacity 120ms ease-out',
              }}
              className="no-print absolute inset-x-0 bottom-0 z-20 flex flex-col justify-end h-[82%]"
            >
              {/* Tall feathered smoke gradient dissolving from content above */}
              <div className="h-32 sm:h-40 w-full shrink-0 pointer-events-none bg-gradient-to-b from-transparent via-orange-50/85 to-white/95 dark:from-transparent dark:via-[#140a06]/85 dark:to-[#0b0705]/98" />

              {/* Solid / frosted ember smoke CTA surface */}
              <div className="relative bg-white/95 dark:bg-[#0b0705]/98 backdrop-blur-md px-5 sm:px-7 pb-20 lg:pb-8 pt-2 border-t border-orange-500/10 dark:border-orange-500/15">
                {/* Soft ambient orange glow */}
                <div className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 w-64 h-24 rounded-full bg-orange-500/15 dark:bg-orange-500/20 blur-2xl" />

                <div className="relative max-w-sm mx-auto text-center space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 dark:bg-orange-950/60 border border-orange-200/80 dark:border-orange-500/25">
                    <img src="/logo.png" alt="CVSetu" className="w-4 h-4 object-contain" />
                    <span className="text-[11px] font-bold text-orange-600 dark:text-orange-400 tracking-wide uppercase">
                      CVSetu Editor
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display font-extrabold text-lg sm:text-xl text-neutral-950 dark:text-white leading-snug">
                      Sign in to continue editing
                    </h3>
                    <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1.5 leading-relaxed">
                      Unlock all resume sections, cloud auto-save, and instant ATS-friendly PDF &amp; DOCX downloads.
                    </p>
                  </div>

                  <div className="space-y-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => handleRequireEditAuth('signin')}
                      className="w-full py-2.5 px-4 rounded-full text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 shadow-lg shadow-orange-600/30 transition-all cursor-pointer"
                    >
                      Sign In with Email
                    </button>

                    <button
                      type="button"
                      onClick={handleGoogleSignIn}
                      disabled={googleLoading}
                      className="w-full py-2.5 px-4 rounded-full text-xs sm:text-sm font-semibold border border-neutral-300 dark:border-orange-500/30 bg-white dark:bg-[#18120f] text-neutral-800 dark:text-neutral-100 hover:border-orange-500 dark:hover:border-orange-400 flex items-center justify-center gap-2.5 shadow-xs transition-all cursor-pointer disabled:opacity-60"
                    >
                      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          fill="#4285F4"
                          d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                        />
                      </svg>
                      <span>{googleLoading ? 'Connecting...' : 'Continue with Google'}</span>
                    </button>
                  </div>

                  <p className="text-xs text-neutral-500 dark:text-neutral-400 pt-1">
                    New to CVSetu?{' '}
                    <button
                      type="button"
                      onClick={() => handleRequireEditAuth('signup')}
                      className="font-bold text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
                    >
                      Sign up free
                    </button>
                  </p>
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

      {/* Dedicated Print-Only Container for Exact A4 Vector PDF & JPG Export */}
      <div ref={printContainerRef} className="hidden print-only-container">
        {user && !isLockedPremium ? (
          <ResumeRenderer
            templateId={settings.templateId}
            resume={resume}
            accentColor={settings.accentColor}
            fontFamily={settings.fontFamily}
            spacing={settings.spacing}
            pageMode={settings.pageMode || 'auto'}
            manualBreakBefore={settings.manualBreakBefore || ''}
            showPageFooter={Boolean(settings.showPageFooter)}
          />
        ) : (
          <div className="p-16 text-center font-sans text-neutral-900">
            <h2 className="text-xl font-bold mb-2">
              {!user ? 'Sign In Required to Print' : `${activeTemplate.name} is a Locked PRO Template`}
            </h2>
            <p className="text-sm text-neutral-600">
              {!user
                ? 'Please sign in to CVSetu to print or export your resume.'
                : `Unlock this PRO template for ₹${activeTemplate.price || 30} in CVSetu to print or export PDF, DOCX, and JPG.`}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
