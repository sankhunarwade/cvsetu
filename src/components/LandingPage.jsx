import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'framer-motion';
import Lenis from 'lenis';
import {
  ArrowRight,
  ArrowUp,
  ChevronDown,
  GripVertical,
  Layers,
  Lock,
  Palette,
  Printer,
  Sparkles,
  Wand2,
} from 'lucide-react';
import Navbar from './Navbar';
import HeroSection from './HeroSection';
import InfoModal from './InfoModal';
import ResumeRenderer from '../templates/ResumeRenderer';
import { SAMPLE_RESUME } from '../data/resumeData';
import { useCatalog } from '../context/useCatalog';

const CURRENT_YEAR = new Date().getFullYear();

function filterTemplatesByCategory(templates, categoryId) {
  if (categoryId === 'ats') return templates.filter((t) => !t.isNonAts && !t.supportsPhoto);
  if (categoryId === 'non-ats') return templates.filter((t) => t.isNonAts);
  if (categoryId === 'free') return templates.filter((t) => !t.isPremium);
  if (categoryId === 'premium') return templates.filter((t) => t.isPremium);
  if (categoryId === 'designers-architects')
    return templates.filter(
      (t) =>
        t.audience?.includes('designer') ||
        t.audience?.includes('architect') ||
        t.id.includes('designer') ||
        t.id.includes('creative')
    );
  if (categoryId === 'photo') return templates.filter((t) => t.supportsPhoto);
  return templates;
}

const PAGE_ROUTES = {
  home: '/',
  templates: '/templates',
  features: '/features',
  guide: '/guide',
  faq: '/faq',
  privacy: '/privacy-policy',
  terms: '/terms-of-service',
};

export default function LandingPage({
  theme,
  initialPage = 'home',
  onToggleTheme,
  onStartBuilder,
  onTrySample,
  onSelectTemplate,
  onOpenAuth,
  onOpenDashboard,
  onNotify,
}) {
  const navigate = useNavigate();
  const featuresSectionRef = useRef(null);
  const { scrollYProgress: pageScrollProgress } = useScroll();
  const smoothPageScroll = useSpring(pageScrollProgress, { stiffness: 90, damping: 24, mass: 0.3 });
  const { scrollYProgress: featuresScroll } = useScroll({
    target: featuresSectionRef,
    offset: ['start end', 'end start'],
  });
  const smoothFeaturesScroll = useSpring(featuresScroll, { stiffness: 70, damping: 22, mass: 0.5 });
  const badgeLeftX = useTransform(smoothFeaturesScroll, [0, 1], [-30, 45]);
  const badgeRightX = useTransform(smoothFeaturesScroll, [0, 1], [30, -45]);
  const { templates, faqs: liveFaqs, tips: liveTips } = useCatalog();
  const activePage = initialPage; // 'home' | 'templates' | 'features' | 'guide' | 'faq'
  const [pageRefreshKey, setPageRefreshKey] = useState(0);
  const [activeCategory, setActiveCategory] = useState('all');
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [policyModal, setPolicyModal] = useState(null);
  const [activeStep, setActiveStep] = useState(0);

  const TEMPLATE_CATEGORIES = [
    { id: 'all', label: `All (${templates.length})` },
    { id: 'ats', label: 'ATS Friendly' },
    { id: 'non-ats', label: 'Non-ATS / Infographic' },
    { id: 'free', label: 'Free' },
    { id: 'premium', label: 'PRO (₹30)' },
    { id: 'designers-architects', label: 'Designers & Architects' },
    { id: 'photo', label: 'With Photo' },
  ];

  const FEATURES = [
    {
      icon: Lock,
      title: 'Free Accounts & Cloud Sync',
      description:
        'Sign in free with Email or Google to save multiple resumes to My Cloud Resumes, manage your profile, and auto-save drafts.',
    },
    {
      icon: Printer,
      title: 'Vector ATS PDF & Word (.docx)',
      description:
        'Export sharp, selectable A4 vector PDFs via native print CSS plus editable Microsoft Word (.docx) documents in one click.',
    },
    {
      icon: Layers,
      title: `${templates.length} Free & PRO Templates`,
      description:
        'Switch seamlessly between ATS, Photo, Executive, Tech, Creative, and Academic layouts—plus optional ₹30 PRO templates.',
    },
    {
      icon: GripVertical,
      title: 'Drag & Drop Reordering',
      description: 'Reorder work experience, education, and project cards effortlessly with tactile drag controls.',
    },
    {
      icon: Palette,
      title: 'Live Style Controls',
      description: 'Customize accent colors, typography pairings (Sans, Jakarta, Serif, Mono), and page density.',
    },
    {
      icon: Sparkles,
      title: 'Profile Photo & Framing',
      description:
        'Upload a portrait photo with circle, rounded, or square shapes plus zoom and vertical framing controls.',
    },
  ];

  const STEPS = [
    {
      num: '01',
      title: 'Pick a Template',
      description: `Choose from ${templates.length} recruiter-tested Free & PRO A4 designs tailored for tech, executive, creative, or academic roles.`,
    },
    {
      num: '02',
      title: 'Sign In & Customize',
      description:
        'Sign in free with Email or Google, then fill your details with guided sections, action verbs, and live preview.',
    },
    {
      num: '03',
      title: 'Download PDF & DOCX',
      description:
        'Save to My Cloud Resumes and export a crisp, selectable-text A4 PDF or editable Word (.docx) file anytime.',
    },
  ];

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });

    let rafId;
    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    if (activePage !== 'home') return undefined;
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % 3);
    }, 1800);
    return () => clearInterval(timer);
  }, [activePage]);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navigateToPage = (pageId) => {
    const targetRoute = PAGE_ROUTES[pageId] || '/';
    setPageRefreshKey((prev) => prev + 1);
    setActiveCategory('all');
    setOpenFaq(0);
    setPolicyModal(null);
    window.scrollTo({ top: 0, behavior: 'instant' });
    navigate(targetRoute);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const visibleTemplates = filterTemplatesByCategory(templates, activeCategory);

  return (
    <div className="min-h-screen w-full overflow-x-clip flex flex-col bg-neutral-50 dark:bg-transparent bg-ember-surface text-neutral-900 dark:text-neutral-100 transition-colors">
      {/* Scroll-linked Top Progress Line */}
      <motion.div
        style={{ scaleX: smoothPageScroll }}
        className="no-print fixed top-0 left-0 right-0 h-[2.5px] z-50 bg-gradient-to-r from-orange-600 via-amber-400 to-orange-500 origin-left pointer-events-none"
      />
      <Navbar
        theme={theme}
        activeTab={activePage}
        onSelectTab={navigateToPage}
        onToggleTheme={onToggleTheme}
        onStartBuilder={onStartBuilder}
        onOpenAuth={onOpenAuth}
        onOpenDashboard={onOpenDashboard}
        onNotify={onNotify}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          {/* HOME PAGE */}
          {activePage === 'home' && (
            <motion.div
              key={`page-home-${pageRefreshKey}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              <HeroSection
                onStartFree={onStartBuilder}
                onExploreTemplates={() => navigateToPage('templates')}
                templateCount={templates.length}
              />

              {/* 3-Step How It Works */}
              <section className="py-16 sm:py-20 bg-white/60 dark:bg-white/[0.015] border-y border-neutral-200/70 dark:border-white/[0.07]">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.08 }}
                    transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                    className="text-center max-w-xl mx-auto mb-12"
                  >
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-white/[0.04] border border-orange-200/70 dark:border-white/[0.08]">
                      Simple Workflow
                    </span>
                    <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight mt-3 text-neutral-950 dark:text-white">
                      From Blank Page to Hired in 3 Steps
                    </h2>
                  </motion.div>

                  <div className="relative grid md:grid-cols-3 gap-8">
                    {/* Connecting Progress Line (Desktop) */}
                    <div className="hidden md:block absolute top-12 left-[16.66%] right-[16.66%] h-0.5 bg-neutral-200 dark:bg-white/10 overflow-hidden rounded-full">
                      <motion.div
                        className="h-full bg-gradient-to-r from-orange-600 via-amber-400 to-orange-500 shadow-[0_0_12px_rgba(249,115,22,0.85)]"
                        animate={{
                          width: activeStep === 0 ? '0%' : activeStep === 1 ? '50%' : '100%',
                        }}
                        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </div>

                    {STEPS.map((step, idx) => {
                      const isCurrent = activeStep === idx;
                      const isReached = activeStep >= idx;
                      return (
                        <motion.div
                          key={step.num}
                          initial={{ opacity: 0, y: 28, scale: 0.97 }}
                          whileInView={{ opacity: 1, y: isCurrent ? -4 : 0, scale: 1 }}
                          viewport={{ once: true, amount: 0.08 }}
                          transition={{ duration: 0.7, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
                          className={`nouva-card relative flex flex-col items-center text-center p-6 rounded-2xl transition-all duration-500 ${
                            isCurrent
                              ? 'nouva-specular !border-orange-500/70 shadow-xl shadow-orange-500/15'
                              : isReached
                              ? '!border-orange-500/30'
                              : ''
                          }`}
                        >
                          <div
                            className={`w-12 h-12 rounded-2xl font-display font-extrabold text-sm flex items-center justify-center mb-4 relative z-10 transition-all duration-500 ${
                              isCurrent
                                ? 'bg-gradient-to-br from-orange-500 to-amber-500 text-white scale-110 ring-4 ring-orange-500/25 shadow-xl shadow-orange-500/40'
                                : isReached
                                ? 'bg-gradient-to-br from-orange-600 to-orange-500 text-white shadow-lg shadow-orange-500/25'
                                : 'bg-neutral-200 dark:bg-white/10 text-neutral-600 dark:text-neutral-300'
                            }`}
                          >
                            {step.num}
                          </div>
                          <h3
                            className={`font-display font-bold text-lg transition-colors duration-300 ${
                              isCurrent
                                ? 'text-orange-600 dark:text-orange-400'
                                : 'text-neutral-900 dark:text-white'
                            }`}
                          >
                            {step.title}
                          </h3>
                          <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                            {step.description}
                          </p>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* Bento Product Capabilities */}
              <section
                ref={featuresSectionRef}
                className="relative py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
              >
                {/* Scroll-Movable Informative Floating Badges */}
                <div className="hidden lg:flex items-center justify-between pointer-events-none mb-4">
                  <motion.div
                    style={{ x: badgeLeftX }}
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full nouva-card text-xs font-semibold text-neutral-700 dark:text-neutral-200 shadow-lg"
                  >
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>Live A4 Vector Rendering</span>
                  </motion.div>
                  <motion.div
                    style={{ x: badgeRightX }}
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full nouva-card text-xs font-semibold text-neutral-700 dark:text-neutral-200 shadow-lg"
                  >
                    <span className="w-2 h-2 rounded-full bg-orange-500" />
                    <span>Zero Watermark PDF &amp; DOCX</span>
                  </motion.div>
                </div>
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                  className="text-center max-w-2xl mx-auto mb-12"
                >
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-white/[0.04] border border-orange-200/70 dark:border-white/[0.08]">
                    Built for Precision
                  </span>
                  <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight mt-3 text-neutral-950 dark:text-white">
                    Everything You Need to Stand Out
                  </h2>
                  <p className="mt-3 text-neutral-600 dark:text-neutral-400 text-sm sm:text-base">
                    Engineered with live A4 vector rendering, cloud sync, and instant template switching.
                  </p>
                </motion.div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {FEATURES.map((feat, idx) => {
                    const Icon = feat.icon;
                    return (
                      <motion.div
                        key={feat.title}
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.08 }}
                        transition={{ duration: 0.65, delay: idx * 0.07, ease: [0.16, 1, 0.3, 1] }}
                        className="nouva-card nouva-specular p-6 rounded-2xl hover:-translate-y-1 hover:!border-orange-500/45 transition-all"
                      >
                        <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-500/10 border border-orange-200/70 dark:border-orange-500/25 text-orange-600 dark:text-orange-400 flex items-center justify-center mb-4">
                          <Icon className="w-5 h-5" />
                        </div>
                        <h3 className="font-display font-bold text-base text-neutral-900 dark:text-white">
                          {feat.title}
                        </h3>
                        <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                          {feat.description}
                        </p>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Cinematic Bottom CTA Banner */}
                <motion.div
                  initial={{ opacity: 0, y: 28, scale: 0.98 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                  className="nouva-card nouva-specular mt-14 rounded-3xl p-8 sm:p-12 text-center overflow-hidden relative"
                >
                  <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-48 rounded-full bg-orange-500/20 blur-3xl" />
                  <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-neutral-950 dark:text-white relative z-10">
                    Ready to Build Your Next Resume?
                  </h3>
                  <p className="mt-2.5 text-sm sm:text-base text-neutral-600 dark:text-neutral-400 max-w-xl mx-auto relative z-10">
                    Start with sample data or pick any template — export crisp vector PDFs &amp; DOCX in seconds.
                  </p>
                  <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3 relative z-10">
                    <button
                      type="button"
                      onClick={onStartBuilder}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 shadow-lg shadow-orange-600/30 cursor-pointer"
                    >
                      <span>Start Building Free</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={onTrySample}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-neutral-800 dark:text-neutral-100 bg-white/80 dark:bg-white/[0.05] border border-neutral-200 dark:border-white/[0.12] hover:border-orange-500/50 cursor-pointer"
                    >
                      <Wand2 className="w-4 h-4 text-orange-500" />
                      <span>Try Sample Resume</span>
                    </button>
                  </div>
                </motion.div>
              </section>
            </motion.div>
          )}

          {/* TEMPLATES PAGE */}
          {activePage === 'templates' && (
            <motion.section
              key={`page-templates-${pageRefreshKey}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
            >
              <div className="text-center max-w-2xl mx-auto mb-10">
                <span className="text-xs font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">
                  Template Gallery
                </span>
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight mt-2 text-neutral-950 dark:text-white">
                  {templates.length} Distinct, ATS-Friendly Designs
                </h1>
                <p className="mt-3 text-neutral-600 dark:text-neutral-400 text-sm sm:text-base">
                  Click any template to launch the builder with that design pre-selected. Switch anytime without losing a single word.
                </p>
              </div>

              {/* Filter Pills with layoutId */}
              <div className="relative z-0 flex flex-wrap justify-center gap-2 mb-10">
                {TEMPLATE_CATEGORIES.map((cat) => {
                  const active = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveCategory(cat.id)}
                      className={`relative px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${active
                        ? 'text-white'
                        : 'text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white bg-white/80 dark:bg-neutral-900/80 border border-neutral-200 dark:border-neutral-800'
                        }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="template-filter-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-gradient-to-r from-orange-600 to-orange-500 shadow-md shadow-orange-500/25"
                        />
                      )}
                      <span className="relative z-10">{cat.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Template Cards Grid (Compact 4-col on xl, smooth crossfade without layout FLIP flicker) */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCategory}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: 'easeOut' }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5"
                >
                  {visibleTemplates.map((tpl) => (
                    <div
                      key={tpl.id}
                      onClick={() => onSelectTemplate(tpl)}
                      className="group relative rounded-2xl bg-white dark:bg-[#1e1714]/85 dark:backdrop-blur-md border border-neutral-200/90 dark:border-orange-950/60 p-3 shadow-sm hover:-translate-y-1 hover:shadow-2xl hover:shadow-orange-500/15 hover:border-orange-400/70 dark:hover:border-orange-500/60 transition-all duration-200 cursor-pointer overflow-hidden"
                    >
                      <div className="relative h-[195px] sm:h-[210px] w-full rounded-xl bg-neutral-100 dark:bg-neutral-950 overflow-hidden border border-neutral-200/80 dark:border-neutral-800">
                        <div
                          className="absolute top-2.5 left-1/2 -translate-x-1/2 origin-top pointer-events-none select-none shadow-md scale-[0.22] sm:scale-[0.24]"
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

                        <div className="absolute inset-0 bg-neutral-950/0 group-hover:bg-neutral-950/40 transition-colors flex items-center justify-center">
                          <span className="opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-neutral-950 text-xs font-bold shadow-xl">
                            <span>Use This Template</span>
                            <ArrowRight className="w-3.5 h-3.5 text-orange-600" />
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 px-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-display font-bold text-sm sm:text-[15px] text-neutral-900 dark:text-white leading-snug">
                            {tpl.name}
                          </h3>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap shrink-0 ${tpl.isPremium
                              ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-sm shadow-orange-500/30'
                              : 'bg-orange-50 dark:bg-orange-950/70 text-orange-700 dark:text-orange-300 border border-orange-200/60 dark:border-orange-800/60'
                              }`}
                          >
                            {tpl.badge}
                          </span>
                        </div>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 line-clamp-2">
                          {tpl.description}
                        </p>
                        <p className="text-[11px] font-medium text-neutral-400 dark:text-neutral-500 mt-2">
                          Best for: {tpl.bestFor}
                        </p>
                      </div>
                    </div>
                  ))}
                </motion.div>
              </AnimatePresence>
            </motion.section>
          )}

          {/* FEATURES PAGE */}
          {activePage === 'features' && (
            <motion.section
              key={`page-features-${pageRefreshKey}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
            >
              <div className="text-center max-w-2xl mx-auto mb-12">
                <span className="text-xs font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">
                  Built for Speed, Cloud Sync &amp; ATS
                </span>
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight mt-2 text-neutral-950 dark:text-white">
                  Everything You Need. Nothing You Don’t.
                </h1>
                <p className="mt-3 text-neutral-600 dark:text-neutral-400 text-sm sm:text-base">
                  Engineered with free cloud accounts, live A4 preview, and crisp ATS-readable PDF &amp; Word (.docx) exports.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {FEATURES.map((feat, idx) => {
                  const Icon = feat.icon;
                  return (
                    <motion.div
                      key={feat.title}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: idx * 0.05 }}
                      className="nouva-card nouva-specular p-6 rounded-2xl hover:!border-orange-500/45 transition-all"
                    >
                      <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-500/10 border border-orange-200/70 dark:border-orange-500/25 text-orange-600 dark:text-orange-400 flex items-center justify-center mb-4">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="font-display font-bold text-base text-neutral-900 dark:text-white">
                        {feat.title}
                      </h3>
                      <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                        {feat.description}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            </motion.section>
          )}

          {/* RESUME GUIDE PAGE */}
          {activePage === 'guide' && (
            <motion.section
              key={`page-guide-${pageRefreshKey}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">
                    Resume Guide
                  </span>
                  <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight mt-2 text-neutral-950 dark:text-white">
                    Best Practices That Pass ATS & Impress Recruiters
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={onTrySample}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-orange-600 dark:text-orange-400 hover:underline cursor-pointer shrink-0"
                >
                  <Wand2 className="w-4 h-4" />
                  <span>See these tips in action with Sample Data</span>
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                {liveTips.map((tip, idx) => (
                  <motion.div
                    key={tip.title}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: idx * 0.06 }}
                    className="nouva-card nouva-specular p-6 rounded-2xl"
                  >
                    <div className="flex items-center gap-2.5 mb-2">
                      <span className="w-6 h-6 rounded-full bg-orange-600 text-white text-xs font-bold flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <h3 className="font-display font-bold text-base text-neutral-900 dark:text-white">
                        {tip.title}
                      </h3>
                    </div>
                    <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed pl-8">
                      {tip.description}
                    </p>
                  </motion.div>
                ))}
              </div>
            </motion.section>
          )}

          {/* FAQ PAGE */}
          {activePage === 'faq' && (
            <motion.section
              key={`page-faq-${pageRefreshKey}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto"
            >
              <div className="text-center mb-10">
                <span className="text-xs font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">
                  FAQ
                </span>
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight mt-2 text-neutral-950 dark:text-white">
                  Frequently Asked Questions
                </h1>
              </div>

              <div className="space-y-3">
                {liveFaqs.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div
                      key={item.q}
                      className="nouva-card rounded-2xl overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                        className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-semibold text-sm sm:text-base text-neutral-900 dark:text-white cursor-pointer"
                      >
                        <span>{item.q}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-neutral-400 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-orange-500' : ''
                            }`}
                        />
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.22 }}
                            className="overflow-hidden"
                          >
                            <p className="px-5 pb-4 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                              {item.a}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t border-neutral-200 dark:border-white/[0.08] py-12 px-4 sm:px-6 lg:px-8 bg-white/70 dark:bg-[#070709]/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-neutral-200/70 dark:border-white/[0.07]">
          {/* Brand Column with Larger Icon */}
          <div className="md:col-span-5 flex flex-col items-start gap-3">
            <button
              type="button"
              onClick={() => navigateToPage('home')}
              className="flex items-center gap-3.5 group text-left cursor-pointer"
            >
              <img
                src="/logo.png"
                alt="CVSetu logo"
                className="w-16 h-16 sm:w-16 sm:h-16 object-contain drop-shadow-lg group-hover:scale-105 transition-transform"
              />
              <div>
                <span className="font-display font-extrabold text-xl tracking-tight text-neutral-950 dark:text-white block">
                  CVSetu
                </span>
                <span className="text-xs text-neutral-500 dark:text-neutral-400">
                  Your bridge to the next role.
                </span>
              </div>
            </button>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed max-w-sm mt-1">
              Build crisp, selectable-text A4 PDFs and editable Word (.docx) resumes. Sign in free with Email or Google to save and manage your resumes in the cloud.
            </p>
          </div>

          {/* Quick Links Column */}
          <div className="md:col-span-3 md:col-start-7">
            <h3 className="font-display text-xs font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400 mb-3">
              Quick Links
            </h3>
            <ul className="space-y-2 text-xs font-medium text-neutral-600 dark:text-neutral-300">
              {[
                { id: 'home', label: 'Home' },
                { id: 'templates', label: 'Templates' },
                { id: 'features', label: 'Features' },
                { id: 'guide', label: 'Resume Guide' },
                { id: 'faq', label: 'FAQ' },
              ].map((lnk) => (
                <li key={lnk.id}>
                  <button
                    type="button"
                    onClick={() => navigateToPage(lnk.id)}
                    className={`transition-colors cursor-pointer ${activePage === lnk.id
                      ? 'text-orange-600 dark:text-orange-400 font-semibold'
                      : 'hover:text-orange-600 dark:hover:text-orange-400'
                      }`}
                  >
                    {lnk.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources & Legal Column */}
          <div className="md:col-span-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400 mb-3">
              Resources & Legal
            </h3>
            <ul className="space-y-2 text-xs font-medium text-neutral-600 dark:text-neutral-300">
              <li>
                <button
                  type="button"
                  onClick={onStartBuilder}
                  className="hover:text-orange-600 dark:hover:text-orange-400 transition-colors cursor-pointer"
                >
                  Open Builder
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setPolicyModal('about')}
                  className="hover:text-orange-600 dark:hover:text-orange-400 transition-colors cursor-pointer"
                >
                  About CVSetu
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateToPage('privacy')}
                  className="hover:text-orange-600 dark:hover:text-orange-400 transition-colors cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateToPage('terms')}
                  className="hover:text-orange-600 dark:hover:text-orange-400 transition-colors cursor-pointer"
                >
                  Terms &amp; Conditions
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-6 flex items-center justify-center text-center text-[11px] text-neutral-500 dark:text-neutral-400">
          <span>© {CURRENT_YEAR} CVSetu. All rights reserved. | Designed &amp; developed by Sanket.</span>
        </div>
      </footer>

      <InfoModal mode={policyModal} onClose={() => setPolicyModal(null)} />

      {/* Back to Top Button */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 16, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            onClick={scrollToTop}
            aria-label="Back to top"
            title="Back to top"
            className="no-print fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 p-3 rounded-full bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 text-white shadow-xl shadow-orange-600/35 border border-orange-400/30 hover:-translate-y-0.5 transition-all cursor-pointer"
          >
            <ArrowUp className="w-5 h-5" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
