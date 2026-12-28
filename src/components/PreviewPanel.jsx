import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlignJustify,
  Crown,
  FileSpreadsheet,
  Info,
  Maximize2,
  Palette,
  Scissors,
  Type,
} from 'lucide-react';
import { ACCENT_COLORS, FONT_OPTIONS, SPACING_OPTIONS } from '../data/resumeData';
import { useCatalog } from '../context/useCatalog';
import ResumeRenderer from '../templates/ResumeRenderer';

// 210mm x 297mm in px at 96dpi
const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1122.5;

export default function PreviewPanel({
  resume,
  settings,
  onUpdateSettings,
  isLockedPremium = false,
  onUnlockClick,
}) {
  const { templates } = useCatalog();
  const containerRef = useRef(null);
  const sheetMeasureRef = useRef(null);
  const [zoomMode, setZoomMode] = useState('fit'); // 'fit' | '0.75' | '1'
  const [fitScale, setFitScale] = useState(0.72);
  const [sheetHeightPx, setSheetHeightPx] = useState(A4_HEIGHT_PX);

  useEffect(() => {
    const updateScale = () => {
      if (!containerRef.current) return;
      const available = containerRef.current.clientWidth - 24;
      const computed = Math.min(1, Math.max(0.28, available / A4_WIDTH_PX));
      setFitScale(Number(computed.toFixed(3)));
    };
    updateScale();
    const observer = new ResizeObserver(updateScale);
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = sheetMeasureRef.current;
    if (!el) return undefined;
    const measure = () => {
      setSheetHeightPx(el.scrollHeight || A4_HEIGHT_PX);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [settings.templateId, settings.pageMode, settings.manualBreakBefore, settings.spacing, resume]);

  const scale = zoomMode === 'fit' ? fitScale : parseFloat(zoomMode);
  const activeTemplate = templates.find((t) => t.id === settings.templateId);
  const pageMode = settings.pageMode || 'auto';
  const showPageFooter = Boolean(settings.showPageFooter);
  const manualBreakBefore = settings.manualBreakBefore || '';
  const pageCount =
    pageMode === 'fit1' ? 1 : Math.max(1, Math.ceil((sheetHeightPx - 10) / A4_HEIGHT_PX));

  return (
    <div
      ref={containerRef}
      className="no-print relative flex-1 h-full overflow-y-auto overflow-x-auto bg-neutral-200/70 dark:bg-transparent flex flex-col items-center pb-24 lg:pb-12 pt-4 px-4"
    >
      {/* Floating Quick-Style & Zoom Toolbar */}
      <div className="sticky top-2 z-20 mb-5 w-full max-w-max flex flex-wrap items-center justify-center gap-x-2.5 gap-y-2 px-3 py-2 rounded-2xl bg-white/90 dark:bg-neutral-900/90 backdrop-blur-xl border border-neutral-200/80 dark:border-neutral-800 shadow-lg shadow-neutral-900/5">
        {/* Accent Color Swatches */}
        <div className="flex items-center gap-1.5 sm:pr-2 sm:border-r border-slate-200 dark:border-slate-800">
          <Palette className="w-3.5 h-3.5 text-slate-400 mr-0.5 hidden sm:block" />
          {ACCENT_COLORS.map((c) => {
            const active = settings.accentColor === c.value;
            return (
              <button
                key={c.value}
                type="button"
                onClick={() => onUpdateSettings({ accentColor: c.value })}
                title={c.name}
                aria-label={`Accent color ${c.name}`}
                className={`w-4 h-4 rounded-full transition-transform cursor-pointer ${
                  active ? 'scale-125 ring-2 ring-offset-2 ring-slate-400 dark:ring-offset-slate-900' : 'hover:scale-110'
                }`}
                style={{ backgroundColor: c.value }}
              />
            );
          })}
        </div>

        {/* Font Selector */}
        <div className="flex items-center gap-1.5 sm:pr-2 sm:border-r border-slate-200 dark:border-slate-800">
          <Type className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
          <select
            value={settings.fontFamily}
            onChange={(e) => onUpdateSettings({ fontFamily: e.target.value })}
            aria-label="Font family"
            className="text-xs font-medium bg-transparent text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
          >
            {FONT_OPTIONS.map((f) => (
              <option key={f.id} value={f.id} className="bg-white dark:bg-slate-900">
                {f.label}
              </option>
            ))}
          </select>
        </div>

        {/* Spacing Selector */}
        <div className="flex items-center gap-1 sm:pr-2 sm:border-r border-slate-200 dark:border-slate-800">
          <AlignJustify className="w-3.5 h-3.5 text-slate-400 hidden sm:block mr-0.5" />
          {SPACING_OPTIONS.map((sp) => {
            const active = settings.spacing === sp.id;
            return (
              <button
                key={sp.id}
                type="button"
                onClick={() => onUpdateSettings({ spacing: sp.id })}
                className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-orange-600 text-white'
                    : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                }`}
              >
                {sp.label}
              </button>
            );
          })}
        </div>

        {/* Zoom Controls */}
        <div className="flex items-center gap-1 sm:pr-2 sm:border-r border-slate-200 dark:border-slate-800">
          <Maximize2 className="w-3.5 h-3.5 text-slate-400 hidden sm:block mr-0.5" />
          {[
            { id: 'fit', label: 'Fit' },
            { id: '0.75', label: '75%' },
            { id: '1', label: '100%' },
          ].map((z) => (
            <button
              key={z.id}
              type="button"
              onClick={() => setZoomMode(z.id)}
              className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                zoomMode === z.id
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {z.label}
            </button>
          ))}
        </div>

        {/* Page Mode (Auto vs Fit 1 Page) */}
        <div className="flex items-center gap-1 sm:pr-2 sm:border-r border-slate-200 dark:border-slate-800">
          {[
            { id: 'auto', label: 'Auto' },
            { id: 'fit1', label: 'Fit 1P' },
          ].map((pm) => (
            <button
              key={pm.id}
              type="button"
              onClick={() => onUpdateSettings({ pageMode: pm.id })}
              title={pm.id === 'auto' ? 'Flow naturally across pages' : 'Compress spacing to fit 1 page'}
              className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                pageMode === pm.id
                  ? 'bg-orange-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {pm.label}
            </button>
          ))}
        </div>

        {/* Manual Page Break Selector */}
        <div className="flex items-center gap-1 sm:pr-2 sm:border-r border-slate-200 dark:border-slate-800">
          <Scissors className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
          <select
            value={manualBreakBefore}
            onChange={(e) => onUpdateSettings({ manualBreakBefore: e.target.value })}
            aria-label="Manual page break before section"
            title="Insert manual page break before a section"
            className="text-[11px] font-medium bg-transparent text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
          >
            <option value="" className="bg-white dark:bg-slate-900">
              No Break
            </option>
            <option value="projects" className="bg-white dark:bg-slate-900">
              Break: Projects
            </option>
            <option value="experience" className="bg-white dark:bg-slate-900">
              Break: Experience
            </option>
            <option value="education" className="bg-white dark:bg-slate-900">
              Break: Education
            </option>
            <option value="certifications" className="bg-white dark:bg-slate-900">
              Break: Certs
            </option>
          </select>
        </div>

        {/* Optional Multi-Page Footer Toggle & Page Counter Badge */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onUpdateSettings({ showPageFooter: !showPageFooter })}
            title="Toggle subtle resume footer"
            className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
              showPageFooter
                ? 'bg-orange-100 dark:bg-orange-950/70 text-orange-700 dark:text-orange-300 border border-orange-300 dark:border-orange-700'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Footer
          </button>

          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-orange-50 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300 border border-orange-200/80 dark:border-orange-800/60">
            <FileSpreadsheet className="w-3 h-3" />
            <span>
              {pageCount} {pageCount === 1 ? 'Page' : 'Pages'}
            </span>
          </span>
        </div>
      </div>

      {/* Smart Info Banner for Non-ATS Visual / Infographic Templates */}
      {activeTemplate?.isNonAts && (
        <div className="mb-4 max-w-xl px-3.5 py-2 rounded-xl bg-orange-50/90 dark:bg-orange-950/60 border border-orange-200/80 dark:border-orange-500/30 text-[11px] text-orange-900 dark:text-orange-200 flex items-center gap-2 shadow-xs">
          <Info className="w-4 h-4 text-orange-500 shrink-0" />
          <span>
            <strong>Visual / Portfolio Template</strong> — Best for direct emails, creative studios &amp; walk-in interviews (not intended for strict automated ATS bots).
          </span>
        </div>
      )}

      {/* Locked PRO Unlock Banner */}
      {isLockedPremium && (
        <div className="mb-4 px-4 py-2 rounded-xl bg-gradient-to-r from-neutral-950 via-[#18181b] to-orange-950/80 border border-orange-500/40 text-white shadow-lg flex flex-wrap items-center justify-center gap-3">
          <span className="text-xs font-medium text-neutral-200 flex items-center gap-1.5">
            <Crown className="w-4 h-4 text-orange-400" />
            <span>Previewing <strong>PRO Template</strong> (Watermarked)</span>
          </span>
          <button
            type="button"
            onClick={onUnlockClick}
            className="px-3 py-1 rounded-lg text-xs font-bold bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-white shadow cursor-pointer"
          >
            Unlock for ₹30
          </button>
        </div>
      )}

      {/* Hidden 1:1 A4 Measurement Sheet */}
      <div
        ref={sheetMeasureRef}
        aria-hidden="true"
        className="pointer-events-none fixed -left-[9999px] top-0 opacity-0"
        style={{ width: '210mm' }}
      >
        <ResumeRenderer
          templateId={settings.templateId}
          resume={resume}
          accentColor={settings.accentColor}
          fontFamily={settings.fontFamily}
          spacing={settings.spacing}
          pageMode={pageMode}
          manualBreakBefore={manualBreakBefore}
          showPageFooter={showPageFooter}
        />
      </div>

      {/* Separated Scaled A4 Page Cards */}
      <div className="flex flex-col items-center gap-6">
        {Array.from({ length: pageCount }).map((_, pageIdx) => (
          <div key={`a4-page-${pageIdx}`} className="flex flex-col items-center">
            {pageCount > 1 && (
              <div className="mb-1.5 px-2.5 py-0.5 rounded-full bg-neutral-900/75 dark:bg-black/60 text-neutral-200 text-[10px] font-semibold tracking-wide border border-neutral-700/60">
                Page {pageIdx + 1} of {pageCount}
              </div>
            )}
            <div
              className="relative transition-all duration-200"
              style={{
                width: `calc(210mm * ${scale})`,
                height: `calc(297mm * ${scale})`,
              }}
            >
              <div
                onContextMenu={(e) => e.preventDefault()}
                onDragStart={(e) => e.preventDefault()}
                className="cv-resume-protected origin-top-left shadow-2xl shadow-slate-950/20 dark:shadow-black/60 rounded-sm overflow-hidden bg-white relative"
                style={{
                  transform: `scale(${scale})`,
                  width: '210mm',
                  height: '297mm',
                }}
              >
                <div style={{ transform: `translateY(-${pageIdx * 297}mm)` }}>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`${settings.templateId}-${pageIdx}`}
                      initial={{ opacity: 0.4 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0.4 }}
                      transition={{ duration: 0.16 }}
                    >
                      <ResumeRenderer
                        templateId={settings.templateId}
                        resume={resume}
                        accentColor={settings.accentColor}
                        fontFamily={settings.fontFamily}
                        spacing={settings.spacing}
                        pageMode={pageMode}
                        manualBreakBefore={manualBreakBefore}
                        showPageFooter={showPageFooter}
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Optional Multi-Page Footer inside A4 Sheet */}
                {showPageFooter && (
                  <div className="absolute bottom-0 inset-x-0 px-[14mm] py-2 bg-white/95 border-t border-neutral-200/70 text-[8.5px] text-neutral-400 flex items-center justify-between">
                    <span>{resume?.personal?.fullName || 'Resume'}</span>
                    <span>
                      Page {pageIdx + 1} of {pageCount}
                    </span>
                  </div>
                )}

                {/* Translucent PRO Preview Watermark */}
                {isLockedPremium && (
                  <div className="pointer-events-none select-none absolute inset-0 flex flex-col items-center justify-center gap-24 overflow-hidden">
                    {[0, 1, 2].map((i) => (
                      <div
                        key={i}
                        className="-rotate-30 text-[34px] font-black uppercase tracking-[0.22em] text-orange-600/15 whitespace-nowrap"
                      >
                        CVSetu PRO Preview
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
