import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUp,
  ChevronDown,
  Download,
  FileJson,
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
import { FAQ_ITEMS, RESUME_TIPS, SAMPLE_RESUME, TEMPLATES } from '../data/resumeData';

const CURRENT_YEAR = new Date().getFullYear();

const TEMPLATE_CATEGORIES = [
  { id: 'all', label: `All (${TEMPLATES.length})` },
  { id: 'free', label: 'Free' },
  { id: 'premium', label: 'Premium (₹30)' },
  { id: 'photo', label: 'With Photo' },
  { id: 'ats', label: 'ATS Friendly' },
];

function filterTemplatesByCategory(categoryId) {
  if (categoryId === 'free') return TEMPLATES.filter((t) => !t.isPremium);
  if (categoryId === 'premium') return TEMPLATES.filter((t) => t.isPremium);
  if (categoryId === 'photo') return TEMPLATES.filter((t) => t.supportsPhoto);
  if (categoryId === 'ats') return TEMPLATES.filter((t) => !t.supportsPhoto);
  return TEMPLATES;
}

const FEATURES = [
  {
    icon: Lock,
    title: '100% Private & Local',
    description: 'Zero accounts, zero backend. Every keystroke auto-saves locally in your browser via localStorage.',
  },
  {
    icon: Printer,
    title: 'Real Vector ATS PDF',
    description: 'Exports sharp, selectable A4 vector text using native @media print CSS—never blurry canvas screenshots.',
  },
  {
    icon: Layers,
    title: '14 Distinct Templates',
    description: 'Switch seamlessly between ATS, Photo, Executive, Tech, Creative, Split, and Academic layouts.',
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
    icon: FileJson,
    title: 'Portable JSON Backup',
    description: 'Export your resume as a clean JSON file anytime and re-import it on any browser or device.',
  },
];

const STEPS = [
  {
    num: '01',
    title: 'Pick a Template',
    description: 'Choose from 14 recruiter-tested A4 designs tailored for tech, executive, creative, or academic roles.',
  },
  {
    num: '02',
    title: 'Fill Your Details',
    description: 'Use the guided accordion editor with built-in action verbs, tag skills, and live completion tracking.',
  },
  {
    num: '03',
    title: 'Download ATS PDF',
    description: 'Export a crisp, selectable-text A4 PDF in one click—with zero watermarks or sign-up prompts.',
  },
];

export default function LandingPage({
  theme,
  onToggleTheme,
  onStartBuilder,
  onTrySample,
  onSelectTemplate,
  onOpenAuth,
  onOpenDashboard,
}) {
  const [activePage, setActivePage] = useState('home'); // 'home' | 'templates' | 'features' | 'guide' | 'faq'
  const [activeCategory, setActiveCategory] = useState('all');
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [policyModal, setPolicyModal] = useState(null);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navigateToPage = (pageId) => {
    setActivePage(pageId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const visibleTemplates = filterTemplatesByCategory(activeCategory);

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col bg-neutral-50 dark:bg-transparent bg-ember-surface text-neutral-900 dark:text-neutral-100 transition-colors">
      <Navbar
        theme={theme}
        activeTab={activePage}
        onSelectTab={navigateToPage}
        onToggleTheme={onToggleTheme}
        onStartBuilder={onStartBuilder}
        onOpenAuth={onOpenAuth}
        onOpenDashboard={onOpenDashboard}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          {/* HOME PAGE */}
          {activePage === 'home' && (
            <motion.div
              key="page-home"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              <HeroSection onStartFree={onStartBuilder} onTrySample={onTrySample} />

              {/* 3-Step How It Works */}
              <section className="py-16 sm:py-20 bg-white dark:bg-black/25 border-y border-neutral-200/70 dark:border-orange-950/40">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="text-center max-w-xl mx-auto mb-12">
                    <span className="text-xs font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">
                      Simple Workflow
                    </span>
                    <h2 className="font-display text-3xl font-extrabold tracking-tight mt-2 text-neutral-950 dark:text-white">
                      From Blank Page to Hired in 3 Steps
                    </h2>
                  </div>

                  <div className="relative grid md:grid-cols-3 gap-8">
                    <div className="hidden md:block absolute top-9 left-[16%] right-[16%] h-0.5 bg-gradient-to-r from-orange-500/20 via-orange-500/60 to-orange-500/20" />

                    {STEPS.map((step, idx) => (
                      <motion.div
                        key={step.num}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: idx * 0.08 }}
                        className="relative flex flex-col items-center text-center p-6 rounded-2xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800"
                      >
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-600 to-orange-500 text-white font-display font-extrabold text-sm flex items-center justify-center shadow-lg shadow-orange-500/25 mb-4 relative z-10">
                          {step.num}
                        </div>
                        <h3 className="font-display font-bold text-lg text-neutral-900 dark:text-white">
                          {step.title}
                        </h3>
                        <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                          {step.description}
                        </p>
                      </motion.div>
                    ))}
                  </div>

                  <div className="mt-10 text-center">
                    <button
                      type="button"
                      onClick={() => navigateToPage('templates')}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/50 border border-orange-200/70 dark:border-orange-900/50 hover:bg-orange-100 dark:hover:bg-orange-900/50 transition-colors cursor-pointer"
                    >
                      <span>Browse All {TEMPLATES.length} Templates</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </section>

              {/* Bottom CTA */}
              <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
                <div className="rounded-3xl bg-gradient-to-br from-neutral-950 via-neutral-900 to-orange-950 border border-orange-500/25 p-8 sm:p-12 text-center text-white shadow-2xl shadow-neutral-950/25">
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
                    Ready to Build Your Next Opportunity?
                  </h2>
                  <p className="mt-3 text-neutral-300 text-sm sm:text-base max-w-xl mx-auto">
                    Start from scratch or load our sample senior engineer resume to test all {TEMPLATES.length} templates in seconds.
                  </p>
                  <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={onStartBuilder}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-sm shadow-lg shadow-orange-600/30 transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Create Resume Now</span>
                    </button>
                    <button
                      type="button"
                      onClick={onTrySample}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-sm backdrop-blur-sm border border-white/20 transition-colors cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>Load Sample Resume</span>
                    </button>
                  </div>
                </div>
              </section>
            </motion.div>
          )}

          {/* TEMPLATES PAGE */}
          {activePage === 'templates' && (
            <motion.section
              key="page-templates"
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
                  {TEMPLATES.length} Distinct, ATS-Friendly Designs
                </h1>
                <p className="mt-3 text-neutral-600 dark:text-neutral-400 text-sm sm:text-base">
                  Click any template to launch the builder with that design pre-selected. Switch anytime without losing a single word.
                </p>
              </div>

              {/* Filter Pills with layoutId */}
              <div className="flex flex-wrap justify-center gap-2 mb-10">
                {TEMPLATE_CATEGORIES.map((cat) => {
                  const active = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveCategory(cat.id)}
                      className={`relative px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'text-white'
                          : 'text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white bg-white/80 dark:bg-neutral-900/80 border border-neutral-200 dark:border-neutral-800'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="template-filter-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-gradient-to-r from-orange-600 to-orange-500 shadow-md shadow-orange-500/25 -z-10"
                        />
                      )}
                      <span className="relative z-10">{cat.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Template Cards Grid (Compact 4-col on xl) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                {visibleTemplates.map((tpl, idx) => (
                  <motion.div
                    key={tpl.id}
                    layout
                    initial={{ opacity: 0, y: 16, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.35, delay: idx * 0.02 }}
                    whileHover={{ y: -5 }}
                    onClick={() => onSelectTemplate(tpl)}
                    className="group relative rounded-2xl bg-white dark:bg-[#1e1714]/85 dark:backdrop-blur-md border border-neutral-200/90 dark:border-orange-950/60 p-3 shadow-sm hover:shadow-2xl hover:shadow-orange-500/15 hover:border-orange-400/70 dark:hover:border-orange-500/60 transition-all cursor-pointer overflow-hidden"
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
                        <h3 className="font-display font-bold text-base text-neutral-900 dark:text-white">
                          {tpl.name}
                        </h3>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            tpl.isPremium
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
                  </motion.div>
                ))}
              </div>
            </motion.section>
          )}

          {/* FEATURES PAGE */}
          {activePage === 'features' && (
            <motion.section
              key="page-features"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
            >
              <div className="text-center max-w-2xl mx-auto mb-12">
                <span className="text-xs font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">
                  Built for Speed & Privacy
                </span>
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight mt-2 text-neutral-950 dark:text-white">
                  Everything You Need. Nothing You Don’t.
                </h1>
                <p className="mt-3 text-neutral-600 dark:text-neutral-400 text-sm sm:text-base">
                  Engineered to keep your data 100% private in your browser while producing crisp, ATS-readable PDFs.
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
                      className="p-6 rounded-2xl bg-white dark:bg-[#1e1714]/80 dark:backdrop-blur-md border border-neutral-200/80 dark:border-orange-950/50 hover:border-orange-300 dark:hover:border-orange-700/70 transition-colors"
                    >
                      <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-950/70 text-orange-600 dark:text-orange-400 flex items-center justify-center mb-4">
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

              <div className="mt-12 text-center">
                <button
                  type="button"
                  onClick={onStartBuilder}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 shadow-lg shadow-orange-600/30 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Open Resume Builder</span>
                </button>
              </div>
            </motion.section>
          )}

          {/* RESUME GUIDE PAGE */}
          {activePage === 'guide' && (
            <motion.section
              key="page-guide"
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
                {RESUME_TIPS.map((tip, idx) => (
                  <motion.div
                    key={tip.title}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: idx * 0.06 }}
                    className="p-6 rounded-2xl bg-white dark:bg-[#1e1714]/85 border border-neutral-200/80 dark:border-orange-950/60"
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
              key="page-faq"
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
                {FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div
                      key={item.q}
                      className="rounded-2xl bg-white dark:bg-[#1e1714]/85 border border-neutral-200/90 dark:border-orange-950/60 overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                        className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-semibold text-sm sm:text-base text-neutral-900 dark:text-white cursor-pointer"
                      >
                        <span>{item.q}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-neutral-400 shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-orange-500' : ''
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
      <footer className="border-t border-neutral-200 dark:border-orange-950/50 py-12 px-4 sm:px-6 lg:px-8 bg-white/70 dark:bg-black/40">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-neutral-200/70 dark:border-orange-950/40">
          {/* Brand Column with Larger Icon */}
          <div className="md:col-span-5 flex flex-col items-start gap-3">
            <button
              type="button"
              onClick={() => navigateToPage('home')}
              className="flex items-center gap-3.5 group text-left cursor-pointer"
            >
              <img
                src="/logo.png"
                alt="Resumova logo"
                className="w-20 h-20 sm:w-24 sm:h-24 object-contain drop-shadow-lg group-hover:scale-105 transition-transform"
              />
              <div>
                <span className="font-display font-extrabold text-xl tracking-tight text-neutral-950 dark:text-white block">
                  Resumova
                </span>
                <span className="text-xs text-neutral-500 dark:text-neutral-400">
                  100% Client-Side, ATS-Friendly Resume Builder
                </span>
              </div>
            </button>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed max-w-sm mt-1">
              Build crisp, selectable-text A4 PDFs directly in your browser. Zero sign-ups, zero watermarks, and automatic localStorage persistence.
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
                    className={`transition-colors cursor-pointer ${
                      activePage === lnk.id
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
                  onClick={onTrySample}
                  className="hover:text-orange-600 dark:hover:text-orange-400 transition-colors cursor-pointer"
                >
                  Try Sample Resume
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setPolicyModal('about')}
                  className="hover:text-orange-600 dark:hover:text-orange-400 transition-colors cursor-pointer"
                >
                  About Resumova
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setPolicyModal('privacy')}
                  className="hover:text-orange-600 dark:hover:text-orange-400 transition-colors cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-neutral-500 dark:text-neutral-400">
          <span>© {CURRENT_YEAR} Resumova. All data stays locally in your browser.</span>
          <span>A4 Vector PDF Ready</span>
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
