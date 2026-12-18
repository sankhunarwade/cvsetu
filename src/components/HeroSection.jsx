import { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowRight, CheckCircle2, Lock, Play, ShieldCheck } from 'lucide-react';

export default function HeroSection({ onStartFree, onTrySample }) {
  const cardRef = useRef(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [8, -8]), { stiffness: 180, damping: 20 });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-10, 10]), { stiffness: 180, damping: 20 });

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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-center">
        {/* Left Copy */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="lg:col-span-6 text-center lg:text-left"
        >
          <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-50 dark:bg-orange-950/60 border border-orange-200/80 dark:border-orange-800/70 text-orange-700 dark:text-orange-300 text-xs font-semibold mb-6">
            <Lock className="w-3.5 h-3.5" />
            <span>100% Free, ATS-Friendly, Runs in Your Browser</span>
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
            Zero sign-up, zero watermarks, zero servers. Your data stays privately in your browser with instant live A4 preview and crisp vector PDF export.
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
              Real selectable PDF text
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-orange-500" />
              Auto-saved via localStorage
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              6 recruiter-tested templates
            </span>
          </motion.div>
        </motion.div>

        {/* Right 3D-Tilted Interactive Mock Resume Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
          className="lg:col-span-6 flex justify-center"
        >
          <div
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{ perspective: 1100 }}
            className="relative w-full max-w-[440px] py-4"
          >
            <motion.div
              style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
              className="relative rounded-2xl bg-white text-slate-900 p-6 sm:p-7 shadow-2xl shadow-neutral-950/15 dark:shadow-black/60 border border-neutral-200/90"
            >
              {/* Floating ATS Badge */}
              <div
                style={{ transform: 'translateZ(26px)' }}
                className="absolute -top-3.5 right-2 sm:-right-3 px-3 py-1.5 rounded-full bg-neutral-950 text-white text-xs font-bold shadow-lg flex items-center gap-1.5 border border-orange-500/40"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-orange-500" />
                <span>98% ATS Score</span>
              </div>

              {/* Mock Resume Header */}
              <div className="border-b border-slate-200 pb-4 mb-4">
                <div className="w-8 h-1 rounded-full bg-orange-600 mb-2" />
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display font-extrabold text-lg text-slate-950">Elena Vance</h3>
                    <p className="text-xs font-semibold text-orange-600">Senior Full-Stack Engineer</p>
                  </div>
                  <div className="text-right text-[10px] text-slate-500 space-y-0.5">
                    <div>San Francisco, CA</div>
                    <div>elena.vance@example.com</div>
                  </div>
                </div>
              </div>

              {/* Mock Experience */}
              <div className="space-y-3.5">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-orange-600 mb-1.5">
                    Experience
                  </div>
                  <div className="pl-2.5 border-l-2 border-orange-200 space-y-1">
                    <div className="flex justify-between text-xs font-bold text-slate-900">
                      <span>Staff Frontend Engineer · Linearity</span>
                      <span className="text-[10px] font-normal text-slate-500">2023–Present</span>
                    </div>
                    <p className="text-[10.5px] text-slate-600 leading-relaxed">
                      • Architected unified React workspace editor for 180K+ weekly teams, cutting bundle size by 38%.
                    </p>
                    <p className="text-[10.5px] text-slate-600 leading-relaxed">
                      • Spearheaded edge-cached GraphQL migration, reducing p95 latency from 420ms to 115ms.
                    </p>
                  </div>
                </div>

                {/* Mock Skills */}
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-orange-600 mb-1.5">
                    Core Skills
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {['TypeScript', 'React 19', 'Node.js', 'PostgreSQL', 'GraphQL', 'AWS'].map((sk) => (
                      <span
                        key={sk}
                        className="px-2 py-0.5 rounded bg-orange-50 text-orange-700 text-[10px] font-semibold"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Mock Education */}
                <div className="pt-1 border-t border-slate-100 flex justify-between items-center text-[10.5px]">
                  <span className="font-semibold text-slate-800">B.S. Computer Science — UT Austin</span>
                  <span className="text-slate-500">GPA 3.87</span>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
