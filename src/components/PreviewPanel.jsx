import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Crown, Info, Maximize2, Palette, Type, AlignJustify } from 'lucide-react';
import { ACCENT_COLORS, FONT_OPTIONS, SPACING_OPTIONS, TEMPLATES } from '../data/resumeData';
import ResumeRenderer from '../templates/ResumeRenderer';

export default function PreviewPanel({
  resume,
  settings,
  onUpdateSettings,
  isLockedPremium = false,
  onUnlockClick,
}) {
  const containerRef = useRef(null);
  const [zoomMode, setZoomMode] = useState('fit'); // 'fit' | '0.75' | '1'
  const [fitScale, setFitScale] = useState(0.72);

  // 210mm in px at 96dpi is ~793.7px
  const A4_WIDTH_PX = 794;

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

  const scale = zoomMode === 'fit' ? fitScale : parseFloat(zoomMode);
  const activeTemplate = TEMPLATES.find((t) => t.id === settings.templateId);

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
        <div className="flex items-center gap-1">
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

      {/* Scaled A4 Sheet Wrapper */}
      <div
        className="relative transition-all duration-200"
        style={{
          width: `calc(210mm * ${scale})`,
          minHeight: `calc(297mm * ${scale})`,
        }}
      >
        <div
          className="origin-top-left shadow-2xl shadow-slate-950/15 dark:shadow-black/50 rounded-sm overflow-hidden bg-white relative"
          style={{
            transform: `scale(${scale})`,
            width: '210mm',
          }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={settings.templateId}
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
              />
            </motion.div>
          </AnimatePresence>

          {/* Translucent PRO Preview Watermark */}
          {isLockedPremium && (
            <div className="pointer-events-none select-none absolute inset-0 flex flex-col items-center justify-center gap-24 overflow-hidden">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="-rotate-30 text-[34px] font-black uppercase tracking-[0.22em] text-orange-600/15 whitespace-nowrap"
                >
                  Resumova PRO Preview
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
