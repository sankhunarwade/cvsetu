import { AnimatePresence, motion } from 'framer-motion';
import { Database, Lock, ShieldCheck, X } from 'lucide-react';
import { useScrollLock } from '../utils/useScrollLock';

export default function InfoModal({ mode, onClose }) {
  useScrollLock(Boolean(mode));
  return (
    <AnimatePresence>
      {mode && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#1e1714] border border-neutral-200 dark:border-orange-900/40 shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 dark:border-orange-950/60 bg-neutral-50/70 dark:bg-[#2a1107]/60">
              <div className="flex items-center gap-2.5">
                {mode === 'privacy' ? (
                  <ShieldCheck className="w-5 h-5 text-orange-500" />
                ) : (
                  <img src="/logo.png" alt="Resumova" className="w-5 h-5 object-contain" />
                )}
                <h2 className="font-display font-bold text-lg text-neutral-900 dark:text-white">
                  {mode === 'privacy' ? 'Privacy Policy & Local Storage' : 'About Resumova'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-orange-950/60 transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed max-h-[75vh] overflow-y-auto">
              {mode === 'privacy' ? (
                <>
                  <div className="p-4 rounded-xl bg-orange-50 dark:bg-orange-950/40 border border-orange-200/80 dark:border-orange-800/50 flex gap-3">
                    <Lock className="w-5 h-5 text-orange-600 dark:text-orange-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-orange-950 dark:text-orange-300">
                        Privacy-First Cloud &amp; Local Storage
                      </p>
                      <p className="text-xs text-orange-900/80 dark:text-orange-200/80 mt-1">
                        Preview templates as a guest anytime. When you sign in with Email or Google, your resumes and profile details are stored securely in your account (Supabase Cloud or local browser storage) and are never sold or shared with ad trackers.
                      </p>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-neutral-900 dark:text-white mb-1 flex items-center gap-2">
                      <Database className="w-4 h-4 text-orange-500" />
                      How Your Data &amp; Account Work
                    </h3>
                    <p>
                      Drafts auto-save in your browser via{' '}
                      <code className="px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-black/50 border border-neutral-200 dark:border-orange-950/60 text-orange-700 dark:text-orange-300 text-xs">
                        localStorage
                      </code>
                      , and signed-in users can save, rename, duplicate, or delete resumes in <strong>My Cloud Resumes</strong>. You can update your details, change your password, or permanently delete your profile anytime from your Profile page.
                    </p>
                  </div>

                  <div>
                    <h3 className="font-semibold text-neutral-900 dark:text-white mb-1">
                      PDF, DOCX &amp; PRO Unlocks
                    </h3>
                    <p>
                      PDF and Word (<code className="px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-black/50 border border-neutral-200 dark:border-orange-950/60 text-orange-700 dark:text-orange-300 text-xs">.docx</code>) exports are generated directly on your device—no third-party document converter reads your resume. Optional ₹30 PRO template unlocks are recorded on your account for unlimited exports.
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <p>
                    <strong className="text-neutral-900 dark:text-white">Resumova</strong> is a modern, ATS-first Resume Generator built for job seekers who want recruiter-ready resumes, cloud sync across sessions, and clean PDF &amp; Word (.docx) exports without expensive monthly subscriptions.
                  </p>
                  <p>
                    Many online resume builders lock basic PDF downloads behind recurring subscriptions or rasterize text into unsearchable images that fail Applicant Tracking Systems. Resumova solves both with semantic HTML templates, exact A4 vector print CSS, and real editable Word exports.
                  </p>
                  <div className="grid sm:grid-cols-2 gap-3 pt-2">
                    <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-black/35 border border-neutral-200 dark:border-orange-950/60">
                      <p className="font-semibold text-orange-600 dark:text-orange-400 text-xs uppercase tracking-wider">
                        Curated Free &amp; PRO Templates
                      </p>
                      <p className="text-xs mt-1">
                        ATS-safe, photo-ready, executive, tech, creative, and academic layouts—plus optional ₹30 PRO designs.
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-black/35 border border-neutral-200 dark:border-orange-950/60">
                      <p className="font-semibold text-orange-600 dark:text-orange-400 text-xs uppercase tracking-wider">
                        Free Account &amp; Dual Export
                      </p>
                      <p className="text-xs mt-1">
                        Sign in with Email or Google to manage multiple resumes in My Cloud Resumes and export vector PDF or .docx.
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
