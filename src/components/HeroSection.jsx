import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowRight, CheckCircle2, Cloud, FileText, Layers, ShieldCheck, Sparkles } from 'lucide-react';

const HERO_SLIDES = [
  {
    id: 'slide-1',
    type: 'image',
    src: '/hero/hero-1.jpg',
    alt: 'Printed ATS-ready resumes on desk with laptop and glasses',
    badge: '98% ATS Score',
    caption: 'Crisp Vector A4 Print Quality',
  },
  {
    id: 'slide-2',
    type: 'image',
    src: '/hero/hero-2.jpg',
    alt: 'Two-column executive resume layout flat lay',
    badge: 'Executive Ready',
    caption: 'Two-Column Structured Hierarchy',
  },
  {
    id: 'slide-3',
    type: 'image',
    src: '/hero/hero-3.jpg',
    alt: 'Modern photo resume design mockup',
    badge: 'Photo Templates',
    caption: 'Curated Free & PRO Designs',
  },
];

const TICKER_ITEMS = [
  'ATS-Parseable Vector PDF',
  'Editable Word (.docx) Export',
  '58+ Curated Resume Layouts',
  'Real-Time A4 Split Preview',
  'Cloud Sync & Auto-Save',
  'Drag & Drop Section Reorder',
  'Zero Watermarks',
  'Instant Template Switching',
];

export default function HeroSection({ onStartFree, onExploreTemplates, templateCount = 58 }) {
  const sectionRef = useRef(null);
  const cardRef = useRef(null);
  const [activeSlide, setActiveSlide] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, { stiffness: 65, damping: 20, mass: 0.6 });
  const copyY = useTransform(smoothScroll, [0, 1], [0, -36]);
  const copyOpacity = useTransform(smoothScroll, [0, 0.85], [1, 0.35]);
  const stageScale = useTransform(smoothScroll, [0, 0.5, 1], [1, 1.015, 0.96]);
  const stageY = useTransform(smoothScroll, [0, 1], [0, 28]);

  // Movable scroll-linked parallax transforms for floating informative badges
  const floatTopLeftY = useTransform(smoothScroll, [0, 1], [0, -85]);
  const floatTopLeftX = useTransform(smoothScroll, [0, 1], [0, -28]);
  const floatTopLeftRotate = useTransform(smoothScroll, [0, 1], [-2, -7]);

  const floatTopRightY = useTransform(smoothScroll, [0, 1], [0, -110]);
  const floatTopRightX = useTransform(smoothScroll, [0, 1], [0, 32]);
  const floatTopRightRotate = useTransform(smoothScroll, [0, 1], [2, 8]);

  const floatBottomLeftY = useTransform(smoothScroll, [0, 1], [0, 65]);
  const floatBottomLeftX = useTransform(smoothScroll, [0, 1], [0, -22]);

  const floatBottomRightY = useTransform(smoothScroll, [0, 1], [0, 80]);
  const floatBottomRightX = useTransform(smoothScroll, [0, 1], [0, 26]);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [5, -5]), { stiffness: 180, damping: 22 });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-6, 6]), { stiffness: 180, damping: 22 });

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 3600);
    return () => clearInterval(timer);
  }, []);

  const handleMouseMove = (e) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.09, delayChildren: 0.05 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 18 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
  };

  const currentSlide = HERO_SLIDES[activeSlide];

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative overflow-hidden pt-12 pb-14 sm:pt-16 sm:pb-20 lg:pt-24 lg:pb-24"
    >
      {/* Cinematic Dusk Ambient Glows */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden -z-10">
        <motion.div
          animate={{ scale: [1, 1.08, 0.96, 1], opacity: [0.45, 0.65, 0.45] }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-32 left-1/2 -translate-x-1/2 w-[46rem] h-[26rem] rounded-full bg-gradient-to-b from-orange-500/25 via-amber-500/12 to-transparent blur-3xl"
        />
        <div
          className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05]"
          style={{
            backgroundImage:
              'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)',
            backgroundSize: '64px 64px',
          }}
        />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Cinematic Hero Copy */}
        <motion.div
          style={{ y: copyY, opacity: copyOpacity }}
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="text-center max-w-3xl mx-auto"
        >
          <motion.div
            variants={itemVariants}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-50/90 dark:bg-white/[0.05] border border-orange-200/80 dark:border-white/[0.12] backdrop-blur-md text-orange-700 dark:text-orange-300 text-xs font-semibold mb-6 shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 text-orange-500" />
            <span>Your bridge to the next role • ATS Vector PDF &amp; DOCX</span>
          </motion.div>

          <motion.h1
            variants={itemVariants}
            className="font-display text-4xl sm:text-6xl lg:text-[4.1rem] font-extrabold tracking-tight text-neutral-950 dark:text-white leading-[1.06]"
          >
            Craft an{' '}
            <span className="bg-gradient-to-r from-orange-500 via-amber-400 to-orange-500 bg-clip-text text-transparent">
              ATS-Ready
            </span>{' '}
            Resume in Minutes.
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="mt-5 text-base sm:text-lg text-neutral-600 dark:text-neutral-400 max-w-2xl mx-auto leading-relaxed"
          >
            Preview ATS-friendly &amp; visual designer templates freely. Sign in with Email or Google to edit, sync to My Cloud Resumes, and export crisp vector PDFs &amp; editable Word (.docx) files.
          </motion.p>

          <motion.div
            variants={itemVariants}
            className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5"
          >
            <button
              type="button"
              onClick={onStartFree}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 shadow-lg shadow-orange-600/30 hover:shadow-xl hover:shadow-orange-500/40 hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              <span>Start Building Free</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {onExploreTemplates && (
              <button
                type="button"
                onClick={onExploreTemplates}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-sm font-semibold text-neutral-800 dark:text-neutral-100 bg-white/80 dark:bg-white/[0.05] border border-neutral-200 dark:border-white/[0.12] hover:border-orange-500/60 backdrop-blur-md hover:-translate-y-0.5 transition-all cursor-pointer"
              >
                <Layers className="w-4 h-4 text-orange-500" />
                <span>Explore {templateCount > 0 ? `${templateCount} ` : ''}Templates</span>
              </button>
            )}
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-neutral-500 dark:text-neutral-400"
          >
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              Real selectable PDF &amp; DOCX
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-orange-500" />
              Cloud &amp; localStorage sync
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              Recruiter-tested &amp; visual templates
            </span>
          </motion.div>
        </motion.div>

        {/* Elevated Nouva-Style Product Showcase Stage */}
        <motion.div
          style={{ scale: stageScale, y: stageY }}
          initial={{ opacity: 0, y: 28, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1], delay: 0.18 }}
          className="mt-12 sm:mt-14 max-w-4xl mx-auto"
        >
          <div
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{ perspective: 1200 }}
            className="relative"
          >
            <div className="pointer-events-none absolute -inset-4 rounded-[2.2rem] bg-gradient-to-b from-orange-500/20 via-amber-500/10 to-transparent blur-2xl opacity-80" />

            {/* Floating Informative Card 1: ATS Score (Top-Left) */}
            <motion.div
              style={{ y: floatTopLeftY, x: floatTopLeftX, rotate: floatTopLeftRotate }}
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden md:flex items-center gap-3 px-4 py-3 rounded-2xl nouva-card nouva-specular shadow-2xl absolute -left-8 lg:-left-14 top-10 z-30 pointer-events-none"
            >
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-[10px] uppercase tracking-wider font-bold text-neutral-400">
                  ATS Compatibility
                </div>
                <div className="text-xs font-extrabold text-neutral-900 dark:text-white flex items-center gap-1.5">
                  <span>98% Parser Match</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                </div>
              </div>
            </motion.div>

            {/* Floating Informative Card 2: Vector Export (Top-Right) */}
            <motion.div
              style={{ y: floatTopRightY, x: floatTopRightX, rotate: floatTopRightRotate }}
              animate={{ y: [0, 9, 0] }}
              transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
              className="hidden md:flex items-center gap-3 px-4 py-3 rounded-2xl nouva-card nouva-specular shadow-2xl absolute -right-8 lg:-right-14 top-20 z-30 pointer-events-none"
            >
              <div className="w-9 h-9 rounded-xl bg-orange-500/15 border border-orange-500/30 text-orange-400 flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-[10px] uppercase tracking-wider font-bold text-neutral-400">
                  Instant Export
                </div>
                <div className="text-xs font-extrabold text-neutral-900 dark:text-white">
                  Vector PDF &amp; Word (.docx)
                </div>
              </div>
            </motion.div>

            {/* Floating Informative Card 3: Curated Templates (Bottom-Left) */}
            <motion.div
              style={{ y: floatBottomLeftY, x: floatBottomLeftX }}
              animate={{ y: [0, 7, 0] }}
              transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
              className="hidden md:flex items-center gap-3 px-4 py-3 rounded-2xl nouva-card nouva-specular shadow-2xl absolute -left-6 lg:-left-12 bottom-12 z-30 pointer-events-none"
            >
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0">
                <Layers className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-[10px] uppercase tracking-wider font-bold text-neutral-400">
                  Template Library
                </div>
                <div className="text-xs font-extrabold text-neutral-900 dark:text-white">
                  {templateCount > 0 ? `${templateCount}+` : '58+'} Free &amp; PRO Layouts
                </div>
              </div>
            </motion.div>

            {/* Floating Informative Card 4: Cloud Sync (Bottom-Right) */}
            <motion.div
              style={{ y: floatBottomRightY, x: floatBottomRightX }}
              animate={{ y: [0, -7, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: 1.1 }}
              className="hidden md:flex items-center gap-3 px-4 py-3 rounded-2xl nouva-card nouva-specular shadow-2xl absolute -right-6 lg:-right-12 bottom-8 z-30 pointer-events-none"
            >
              <div className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-500/30 text-sky-400 flex items-center justify-center shrink-0">
                <Cloud className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-[10px] uppercase tracking-wider font-bold text-neutral-400">
                  Cloud Sync
                </div>
                <div className="text-xs font-extrabold text-neutral-900 dark:text-white">
                  Auto-Saved Across Devices
                </div>
              </div>
            </motion.div>

            <motion.div
              style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
              className="nouva-card nouva-specular relative rounded-3xl overflow-hidden p-2 sm:p-3 shadow-[0_30px_90px_-20px_rgba(0,0,0,0.45)] dark:shadow-[0_35px_100px_-20px_rgba(0,0,0,0.9)]"
            >
              {/* Subtle Product Window Top Bar */}
              <div className="px-3.5 py-2.5 flex items-center justify-between gap-3 border-b border-neutral-200/70 dark:border-white/[0.07]">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500/70" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400/70" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/70" />
                </div>
                <div className="px-3 py-1 rounded-full bg-neutral-100 dark:bg-white/[0.05] border border-neutral-200/70 dark:border-white/[0.08] text-[11px] font-medium text-neutral-500 dark:text-neutral-300 truncate">
                  cvsetu.app/builder — Live A4 Vector Workspace
                </div>
                <div className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>{currentSlide.badge}</span>
                </div>
              </div>

              {/* Showcase Frame */}
              <div className="relative mt-2 rounded-2xl overflow-hidden h-[260px] sm:h-[380px] lg:h-[430px] bg-neutral-950">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentSlide.id}
                    initial={{ opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0"
                  >
                    <img
                      src={currentSlide.src}
                      alt={currentSlide.alt}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/85 via-black/40 to-transparent flex items-end justify-between p-4 sm:p-6">
                      <div>
                        <span className="text-[11px] uppercase tracking-widest font-bold text-orange-400 block mb-1">
                          Featured Showcase
                        </span>
                        <span className="text-sm sm:text-base font-bold text-white">
                          {currentSlide.caption}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {HERO_SLIDES.map((s, idx) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => setActiveSlide(idx)}
                            aria-label={`View slide ${idx + 1}`}
                            className={`h-1.5 rounded-full transition-all cursor-pointer ${
                              idx === activeSlide ? 'w-6 bg-orange-500' : 'w-2 bg-white/35 hover:bg-white/60'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Nouva-Style Infinite Horizontal Capability Ticker */}
      <div className="mt-14 sm:mt-16 border-y border-neutral-200/70 dark:border-white/[0.07] bg-white/50 dark:bg-white/[0.02] backdrop-blur-md py-3.5 overflow-hidden">
        <div className="animate-nouva-marquee flex items-center gap-8 px-4">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
            <div
              key={`${item}-${idx}`}
              className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-medium text-neutral-600 dark:text-neutral-300 whitespace-nowrap"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-orange-500 shrink-0" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
