import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera, Check, X } from 'lucide-react';
import { SAMPLE_RESUME } from '../data/resumeData';
import { useCatalog } from '../context/useCatalog';
import ResumeRenderer from '../templates/ResumeRenderer';
import { useScrollLock } from '../utils/useScrollLock';

export default function TemplateDrawer({ open, onClose, activeTemplateId, onSelectTemplate }) {
  const { templates } = useCatalog();
  const [filter, setFilter] = useState('all');
  useScrollLock(open);

  const drawerTabs = [
    { id: 'all', label: `All (${templates.length})` },
    { id: 'ats', label: 'ATS Friendly' },
    { id: 'non-ats', label: 'Non-ATS / Infographic' },
    { id: 'free', label: 'Free' },
    { id: 'premium', label: 'PRO (₹30)' },
    { id: 'designers-architects', label: 'Designers & Architects' },
    { id: 'photo', label: 'With Photo' },
  ];

  const filteredTemplates =
    filter === 'ats'
      ? templates.filter((t) => !t.isNonAts && !t.supportsPhoto)
      : filter === 'non-ats'
      ? templates.filter((t) => t.isNonAts)
      : filter === 'free'
      ? templates.filter((t) => !t.isPremium)
      : filter === 'premium'
      ? templates.filter((t) => t.isPremium)
      : filter === 'designers-architects'
      ? templates.filter(
          (t) =>
            t.audience?.includes('designer') ||
            t.audience?.includes('architect') ||
            t.id.includes('designer') ||
            t.id.includes('creative')
        )
      : filter === 'photo'
      ? templates.filter((t) => t.supportsPhoto)
      : templates;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            data-lenis-prevent
            onWheel={(e) => e.stopPropagation()}
            className="no-print fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            data-lenis-prevent
            onWheel={(e) => e.stopPropagation()}
            className="no-print fixed top-0 right-0 bottom-0 z-50 w-full max-w-lg bg-white dark:bg-[#1a1411] border-l border-neutral-200 dark:border-orange-950/60 shadow-2xl flex flex-col"
          >
            <div className="px-5 py-4 border-b border-neutral-200 dark:border-orange-950/50 flex items-center justify-between">
              <div>
                <h2 className="font-display font-bold text-base text-neutral-900 dark:text-white">
                  Choose Resume Template ({templates.length})
                </h2>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Switch designs anytime — your content stays intact.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                aria-label="Close drawer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Filter Pills */}
            <div className="relative z-0 px-5 py-3 border-b border-neutral-100 dark:border-orange-950/40 flex flex-wrap gap-1.5">
              {drawerTabs.map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`relative px-3 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'text-white'
                        : 'text-neutral-600 dark:text-neutral-300 bg-neutral-100 dark:bg-neutral-900 hover:text-orange-600'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="drawer-filter-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-orange-600 to-orange-500"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div
              data-lenis-prevent
              onWheel={(e) => e.stopPropagation()}
              className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              {filteredTemplates.map((tpl) => {
                const isActive = tpl.id === activeTemplateId;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      onSelectTemplate(tpl);
                      onClose();
                    }}
                    className={`group text-left rounded-xl p-2.5 border transition-all cursor-pointer ${
                      isActive
                        ? 'border-orange-600 ring-2 ring-orange-500/20 bg-orange-50/40 dark:bg-orange-950/30'
                        : 'border-neutral-200 dark:border-orange-950/50 hover:border-orange-300 dark:hover:border-orange-700 bg-white dark:bg-neutral-950'
                    }`}
                  >
                    <div
                      onContextMenu={(e) => e.preventDefault()}
                      onDragStart={(e) => e.preventDefault()}
                      className="cv-resume-protected relative h-44 w-full rounded-lg bg-neutral-100 dark:bg-neutral-900 overflow-hidden border border-neutral-200/80 dark:border-neutral-800"
                    >
                      <div
                        className="absolute top-2 left-1/2 -translate-x-1/2 origin-top pointer-events-none select-none shadow-sm scale-[0.21]"
                        style={{ width: '210mm', height: '297mm' }}
                      >
                        <ResumeRenderer
                          templateId={tpl.id}
                          resume={SAMPLE_RESUME}
                          accentColor={tpl.defaultAccent}
                          fontFamily={tpl.defaultFont}
                          spacing="normal"
                        />
                      </div>
                      {tpl.isPremium ? (
                        <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-gradient-to-r from-orange-500 to-amber-500 text-white text-[9px] font-bold shadow">
                          PRO • ₹30
                        </span>
                      ) : (
                        tpl.supportsPhoto && (
                          <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-neutral-900/80 text-white text-[9px] font-semibold inline-flex items-center gap-1">
                            <Camera className="w-2.5 h-2.5 text-orange-400" />
                            Photo
                          </span>
                        )
                      )}
                      {isActive && (
                        <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-orange-600 text-white flex items-center justify-center shadow">
                          <Check className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </div>
                    <div className="mt-2.5">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-display font-bold text-xs text-neutral-900 dark:text-white truncate">
                          {tpl.name}
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
                        {tpl.tagline}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
