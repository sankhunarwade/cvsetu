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
                        Zero Server Uploads. 100% Client-Side.
                      </p>
                      <p className="text-xs text-orange-900/80 dark:text-orange-200/80 mt-1">
                        Resumova runs entirely in your browser. We do not operate a backend database, user accounts, or analytics trackers that collect your resume content.
                      </p>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-neutral-900 dark:text-white mb-1 flex items-center gap-2">
                      <Database className="w-4 h-4 text-orange-500" />
                      How Your Data Is Stored
                    </h3>
                    <p>
                      All resume fields, template selections, and theme preferences are stored locally in your browser via{' '}
                      <code className="px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-black/50 border border-neutral-200 dark:border-orange-950/60 text-orange-700 dark:text-orange-300 text-xs">
                        localStorage
                      </code>
                      . Your data persists across refreshes on this device and can be cleared anytime using the &ldquo;Undo / Clear&rdquo; button or your browser settings.
                    </p>
                  </div>

                  <div>
                    <h3 className="font-semibold text-neutral-900 dark:text-white mb-1">
                      PDF Generation & JSON Backups
                    </h3>
                    <p>
                      When you click &ldquo;Download PDF&rdquo;, your browser renders the A4 print stylesheet directly on your device—no external PDF API is called. You can also export a portable{' '}
                      <code className="px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-black/50 border border-neutral-200 dark:border-orange-950/60 text-orange-700 dark:text-orange-300 text-xs">
                        .json
                      </code>{' '}
                      file to back up or transfer your resume between devices.
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <p>
                    <strong className="text-neutral-900 dark:text-white">Resumova</strong> is a modern, privacy-first Resume Generator built for job seekers who want recruiter-ready, ATS-compatible resumes without subscriptions, paywalls, or sign-up walls.
                  </p>
                  <p>
                    Many online resume builders lock PDF downloads behind surprise paywalls or rasterize your text into unsearchable images that fail Applicant Tracking Systems. Resumova solves both: every template is engineered with semantic HTML, clean typographic hierarchy, and exact A4 vector print CSS.
                  </p>
                  <div className="grid sm:grid-cols-2 gap-3 pt-2">
                    <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-black/35 border border-neutral-200 dark:border-orange-950/60">
                      <p className="font-semibold text-orange-600 dark:text-orange-400 text-xs uppercase tracking-wider">
                        6 Distinct Templates
                      </p>
                      <p className="text-xs mt-1">
                        Minimalist ATS, Modern Executive, Tech/Developer, Creative Designer, Corporate Split, and Academic/Fresher.
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-black/35 border border-neutral-200 dark:border-orange-950/60">
                      <p className="font-semibold text-orange-600 dark:text-orange-400 text-xs uppercase tracking-wider">
                        Instant Customization
                      </p>
                      <p className="text-xs mt-1">
                        Switch accent colors, font pairings, and spacing density in real time with zero flicker.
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
