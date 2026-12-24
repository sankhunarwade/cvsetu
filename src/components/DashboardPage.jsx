import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  Edit3,
  FileText,
  Lock,
  Moon,
  Pencil,
  Plus,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import UserMenu from './UserMenu';
import {
  deleteCloudResume,
  duplicateCloudResume,
  listCloudResumes,
  renameCloudResume,
} from '../utils/cloudResumes';
import { useCatalog } from '../context/useCatalog';
import ResumeRenderer from '../templates/ResumeRenderer';
import { exportResumeDOCX } from '../utils/docxExport';
import { useScrollLock } from '../utils/useScrollLock';

export default function DashboardPage({
  theme,
  onToggleTheme,
  onBackHome,
  onCreateNew,
  onEditResume,
  onUnlockTemplate,
  onNotify,
}) {
  const { user, isTemplateUnlocked } = useAuth();
  const { templates } = useCatalog();
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [printingRow, setPrintingRow] = useState(null);

  useScrollLock(Boolean(deleteTarget));

  useEffect(() => {
    if (!user) return;
    let active = true;
    listCloudResumes(user.id)
      .then((rows) => {
        if (active) setResumes(rows);
      })
      .catch((err) => {
        if (active) onNotify(err.message || 'Could not load cloud resumes', 'info');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, onNotify]);

  const handleDuplicate = async (row) => {
    try {
      const copy = await duplicateCloudResume(user.id, row);
      setResumes((prev) => [copy, ...prev]);
      onNotify('Resume duplicated!');
    } catch (err) {
      onNotify(err.message || 'Failed to duplicate resume', 'info');
    }
  };

  const handleSaveRename = async (row) => {
    const trimmed = renameValue.trim();
    if (!trimmed) {
      setRenamingId(null);
      return;
    }
    try {
      const updated = await renameCloudResume(user.id, row.id, trimmed);
      setResumes((prev) => prev.map((r) => (r.id === row.id ? updated : r)));
      onNotify('Resume renamed!');
    } catch (err) {
      onNotify(err.message || 'Rename failed', 'info');
    } finally {
      setRenamingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteCloudResume(user.id, deleteTarget.id);
      setResumes((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      onNotify('Resume deleted', 'info');
    } catch (err) {
      onNotify(err.message || 'Delete failed', 'info');
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleQuickDOCX = async (row) => {
    const tpl = templates.find((t) => t.id === row.template_id);
    if (tpl?.isPremium && !isTemplateUnlocked(tpl.id)) {
      onUnlockTemplate(tpl);
      return;
    }
    await exportResumeDOCX(row.data, row.style_config?.accentColor || tpl?.defaultAccent);
    onNotify('DOCX downloaded!');
  };

  const handleQuickPDF = (row) => {
    const tpl = templates.find((t) => t.id === row.template_id);
    if (tpl?.isPremium && !isTemplateUnlocked(tpl.id)) {
      onUnlockTemplate(tpl);
      return;
    }
    setPrintingRow(row);
    const prevTitle = document.title;
    document.title = row.title || 'Resume';
    setTimeout(() => {
      window.print();
      document.title = prevTitle;
      setPrintingRow(null);
    }, 150);
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-neutral-50 dark:bg-transparent bg-ember-surface text-neutral-900 dark:text-neutral-100">
      {/* Top Bar */}
      <header className="no-print sticky top-0 z-40 h-16 px-4 sm:px-6 lg:px-8 bg-white/85 dark:bg-[#2a1107]/75 backdrop-blur-xl border-b border-neutral-200 dark:border-orange-900/35 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onBackHome}
            className="flex items-center gap-2 cursor-pointer"
          >
            <img src="/logo.png" alt="CVSetu" className="w-8 h-8 object-contain" />
            <span className="font-display font-bold text-base sm:text-lg text-neutral-950 dark:text-white">
              CVSetu
            </span>
          </button>
          <span className="hidden sm:inline-block text-neutral-300 dark:text-neutral-700">/</span>
          <span className="hidden sm:inline-block text-sm font-semibold text-orange-600 dark:text-orange-400">
            My Resumes
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-orange-500 via-orange-600 to-amber-500 hover:from-orange-400 hover:to-amber-400 shadow-lg shadow-orange-600/30 cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span className="sm:hidden">New</span>
            <span className="hidden sm:inline">New Resume</span>
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            className="p-2 rounded-xl border border-neutral-200 dark:border-orange-900/40 bg-white/80 dark:bg-neutral-900/80 text-neutral-600 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800/80 shadow-md shadow-black/10 dark:shadow-black/50 hover:shadow-lg transition-all cursor-pointer"
            aria-label="Toggle theme"
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <UserMenu
            onOpenDashboard={() => {}}
            onSignedOut={() => {
              onNotify?.('You have signed out.', 'info');
              onBackHome();
            }}
          />
        </div>
      </header>

      <main className="no-print max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8 flex items-start gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="mt-0.5 p-2 rounded-xl bg-white/80 dark:bg-neutral-900/80 border border-neutral-200/80 dark:border-orange-900/40 text-neutral-600 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 shadow-sm shadow-black/10 dark:shadow-black/50 hover:shadow-md transition-all cursor-pointer shrink-0"
            aria-label="Back to Home"
            title="Back to Home"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-neutral-950 dark:text-white">
              My Cloud Resumes
            </h1>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
              Manage, duplicate, rename, or export your saved resumes from anywhere.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-80 rounded-2xl bg-white dark:bg-[#111113] border border-neutral-200 dark:border-neutral-800 animate-pulse"
              />
            ))}
          </div>
        ) : resumes.length === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-[#111113] border border-neutral-200 dark:border-neutral-800 p-12 text-center max-w-lg mx-auto">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-orange-500/10 text-orange-500 flex items-center justify-center mb-4">
              <FileText className="w-6 h-6" />
            </div>
            <h2 className="font-display font-bold text-lg text-neutral-950 dark:text-white">
              No Cloud Resumes Yet
            </h2>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-2 mb-6">
              Create your first resume or save your local draft to the cloud to access it across devices.
            </p>
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-orange-500 to-amber-500 shadow-lg shadow-orange-600/30 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create First Resume</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {resumes.map((row, idx) => {
              const tpl =
                templates.find((t) => t.id === row.template_id) ||
                templates[0] || {
                  id: row.template_id,
                  name: row.template_id || 'Template',
                  defaultAccent: '#ea580c',
                  isPremium: false,
                };
              const locked = Boolean(tpl?.isPremium && !isTemplateUnlocked(tpl.id));
              const editedStr = row.updated_at
                ? new Date(row.updated_at).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : '';

              return (
                <motion.div
                  key={row.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.04 }}
                  className="rounded-2xl bg-white dark:bg-[#111113] border border-neutral-200 dark:border-neutral-800 hover:border-orange-500/50 p-4 shadow-sm hover:shadow-xl hover:shadow-orange-500/10 transition-all flex flex-col"
                >
                  {/* Thumbnail Preview */}
                  <div
                    onClick={() => onEditResume(row)}
                    className="relative h-56 w-full rounded-xl bg-neutral-100 dark:bg-neutral-950 overflow-hidden border border-neutral-200/80 dark:border-neutral-800 cursor-pointer group"
                  >
                    <div
                      className="absolute top-2.5 left-1/2 -translate-x-1/2 origin-top pointer-events-none select-none shadow-sm scale-[0.26]"
                      style={{ width: '210mm', height: '297mm' }}
                    >
                      <ResumeRenderer
                        templateId={row.template_id}
                        resume={row.data}
                        accentColor={row.style_config?.accentColor || tpl.defaultAccent}
                        fontFamily={row.style_config?.fontFamily || tpl.defaultFont}
                        spacing={row.style_config?.spacing || 'normal'}
                      />
                    </div>
                    {locked && (
                      <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow flex items-center gap-1">
                        <Lock className="w-2.5 h-2.5" />
                        PRO • ₹30
                      </span>
                    )}
                  </div>

                  {/* Title & Meta */}
                  <div className="mt-3.5 flex-1">
                    {renamingId === row.id ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={renameValue}
                          onChange={(e) => setRenameValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveRename(row);
                            if (e.key === 'Escape') setRenamingId(null);
                          }}
                          autoFocus
                          className="flex-1 px-2.5 py-1 rounded-lg text-sm bg-neutral-100 dark:bg-neutral-900 border border-orange-500 text-neutral-900 dark:text-white focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveRename(row)}
                          className="p-1.5 rounded-lg bg-orange-600 text-white cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setRenamingId(null)}
                          className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display font-bold text-base text-neutral-950 dark:text-white truncate">
                          {row.title || 'Untitled Resume'}
                        </h3>
                        <button
                          type="button"
                          onClick={() => {
                            setRenamingId(row.id);
                            setRenameValue(row.title || '');
                          }}
                          className="p-1 text-neutral-400 hover:text-orange-500 cursor-pointer shrink-0"
                          title="Rename"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                      {tpl.name} · Edited {editedStr}
                    </p>
                  </div>

                  {/* Quick Actions */}
                  <div className="mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEditResume(row)}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-orange-50 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400 hover:bg-orange-100 flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDuplicate(row)}
                        className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                        title="Duplicate"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(row)}
                        className="p-1.5 rounded-lg text-neutral-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleQuickPDF(row)}
                        className="px-2 py-1.5 rounded-lg text-[11px] font-bold bg-neutral-900 dark:bg-neutral-800 text-white hover:bg-neutral-700 flex items-center gap-1 cursor-pointer"
                        title="Quick Download PDF"
                      >
                        <Download className="w-3 h-3" />
                        <span>PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuickDOCX(row)}
                        className="px-2 py-1.5 rounded-lg text-[11px] font-bold border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:border-orange-500 flex items-center gap-1 cursor-pointer"
                        title="Quick Download DOCX"
                      >
                        <Download className="w-3 h-3" />
                        <span>DOCX</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </main>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
            onClick={() => setDeleteTarget(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#111113] border border-neutral-200 dark:border-neutral-800 p-6 shadow-2xl space-y-4"
            >
              <h3 className="font-display font-bold text-lg text-neutral-950 dark:text-white">
                Delete Resume?
              </h3>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                Are you sure you want to permanently delete{' '}
                <strong className="text-neutral-900 dark:text-white">{deleteTarget.title}</strong>? This action cannot be undone.
              </p>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold border border-neutral-200 dark:border-neutral-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white cursor-pointer"
                >
                  Delete Forever
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Print Container for Quick PDF from Dashboard */}
      {printingRow && (
        <div className="hidden print-only-container">
          <ResumeRenderer
            templateId={printingRow.template_id}
            resume={printingRow.data}
            accentColor={printingRow.style_config?.accentColor || '#f97316'}
            fontFamily={printingRow.style_config?.fontFamily || 'jakarta'}
            spacing={printingRow.style_config?.spacing || 'normal'}
          />
        </div>
      )}
    </div>
  );
}
