import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowRight, CheckCircle2, Lock, Play, ShieldCheck } from 'lucide-react';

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
    caption: '38 Free & PRO Designs',
  },
];

export default function HeroSection({ onStartFree, onTrySample }) {
  const cardRef = useRef(null);
  const [activeSlide, setActiveSlide] = useState(0);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [8, -8]), { stiffness: 180, damping: 20 });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-10, 10]), { stiffness: 180, damping: 20 });

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 3500);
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
      transition: { staggerChildren: 0.1, delayChildren: 0.05 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 18 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
  };

  const currentSlide = HERO_SLIDES[activeSlide];

  return (
    <section id="top" className="relative overflow-hidden pt-10 pb-16 sm:pt-14 sm:pb-20 lg:pt-20 lg:pb-28">
      {/* Soft Animated Gradient Mesh Orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden -z-10">
        <motion.div
          animate={{ x: [0, 30, -20, 0], y: [0, -25, 20, 0], scale: [1, 1.08, 0.96, 1] }}
          transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-orange-500/15 dark:bg-orange-500/20 blur-3xl"
        />
        <motion.div
          animate={{ x: [0, -35, 25, 0], y: [0, 25, -20, 0], scale: [1, 0.94, 1.06, 1] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-1/3 -right-24 w-[28rem] h-[28rem] rounded-full bg-amber-500/12 dark:bg-neutral-800/40 blur-3xl"
        />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Copy */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="lg:col-span-6 text-center lg:text-left"
        >
          <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-50 dark:bg-orange-950/60 border border-orange-200/80 dark:border-orange-800/70 text-orange-700 dark:text-orange-300 text-xs font-semibold mb-6">
            <Lock className="w-3.5 h-3.5" />
            <span>Free Account • Cloud Sync • ATS-Friendly PDF &amp; DOCX</span>
          </motion.div>

          <motion.h1
            variants={itemVariants}
            className="font-display text-3xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight text-neutral-950 dark:text-white leading-[1.12]"
          >
            Craft an{' '}
            <span className="bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 bg-clip-text text-transparent">
              ATS-Ready
            </span>{' '}
            Resume in Minutes.
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="mt-5 text-base sm:text-lg text-neutral-600 dark:text-neutral-300 max-w-xl mx-auto lg:mx-0 leading-relaxed"
          >
            Preview 38 ATS-friendly templates freely. Sign in with Email or Google to edit, sync to My Cloud Resumes, and export crisp vector PDFs &amp; editable Word (.docx) files.
          </motion.p>

          <motion.div
            variants={itemVariants}
            className="mt-8 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5"
          >
            <button
              type="button"
              onClick={onStartFree}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 shadow-lg shadow-orange-500/25 hover:shadow-xl hover:shadow-orange-500/30 hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              <span>Start Building Free</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onTrySample}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold text-neutral-800 dark:text-neutral-200 bg-white/85 dark:bg-neutral-900/85 border border-neutral-200 dark:border-neutral-700 hover:border-orange-300 dark:hover:border-orange-700 hover:bg-neutral-50 dark:hover:bg-neutral-800/80 backdrop-blur-sm transition-all cursor-pointer"
            >
              <Play className="w-4 h-4 text-orange-600 dark:text-orange-400" />
              <span>Try Sample Resume</span>
            </button>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs font-medium text-neutral-500 dark:text-neutral-400"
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
              38 recruiter-tested templates
            </span>
          </motion.div>
        </motion.div>

        {/* Right Pure Auto-Scrolling Showcase with Soft Dust-Like Frame */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
          className="lg:col-span-6 flex flex-col items-center"
        >
          <div
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{ perspective: 1100 }}
            className="relative w-full max-w-[480px] py-4"
          >
            {/* Ambient Dust-Like Soft Glow Frame */}
            <div className="pointer-events-none absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-orange-500/25 via-amber-500/15 to-orange-900/25 blur-2xl opacity-80" />
            <div className="pointer-events-none absolute -inset-1.5 rounded-3xl bg-gradient-to-tr from-orange-400/20 via-transparent to-amber-300/20 blur-md" />

            <motion.div
              style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
              className="relative rounded-3xl overflow-hidden shadow-[0_25px_70px_-15px_rgba(249,115,22,0.28)] dark:shadow-[0_25px_70px_-15px_rgba(0,0,0,0.85)]"
            >
              {/* Floating ATS Badge */}
              <div
                style={{ transform: 'translateZ(26px)' }}
                className="absolute top-3.5 right-3.5 z-20 px-3 py-1 rounded-full bg-neutral-950/85 text-white text-xs font-bold shadow-lg flex items-center gap-1.5 backdrop-blur-md"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-orange-500" />
                <span>{currentSlide.badge}</span>
              </div>

              {/* Borderless Auto-Scrolling Slide Content with Feathered Dust Edge */}
              <div className="relative h-[300px] sm:h-[340px] w-full overflow-hidden">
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
                    {/* Soft dust vignette dissolving edges */}
                    <div
                      className="pointer-events-none absolute inset-0"
                      style={{
                        boxShadow: 'inset 0 0 42px 14px rgba(21, 18, 16, 0.55)',
                      }}
                    />
                    <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 via-black/30 to-transparent flex items-end p-4">
                      <span className="text-xs sm:text-sm font-semibold text-white">
                        {currentSlide.caption}
                      </span>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
