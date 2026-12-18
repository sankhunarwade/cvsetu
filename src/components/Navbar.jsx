import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FileText, Menu, Moon, Sparkles, Sun, X } from 'lucide-react';

const NAV_TABS = [
  { id: 'top', label: 'Home', href: '#top' },
  { id: 'templates', label: 'Templates', href: '#templates' },
  { id: 'features', label: 'Features', href: '#features' },
  { id: 'guide', label: 'Resume Guide', href: '#guide' },
  { id: 'faq', label: 'FAQ', href: '#faq' },
];

export default function Navbar({ theme, activeTab, onSelectTab, onToggleTheme, onStartBuilder }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleTabClick = (id) => {
    onSelectTab(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="no-print sticky top-0 z-40 w-full backdrop-blur-xl bg-white/85 dark:bg-[#2a1107]/75 border-b border-neutral-200/80 dark:border-orange-900/35">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Logo */}
        <a
          href="#top"
          onClick={() => handleTabClick('top')}
          className="flex items-center gap-2 sm:gap-2.5 group shrink-0"
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center text-white shadow-md shadow-orange-500/25 group-hover:scale-105 transition-transform">
            <FileText className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <span className="font-display font-bold text-base sm:text-lg tracking-tight text-neutral-950 dark:text-white">
            Resumova
          </span>
        </a>

        {/* Desktop Nav Tabs with Animated Selection */}
        <nav className="hidden md:flex items-center gap-1.5 text-sm font-medium">
          {NAV_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <a
                key={tab.id}
                href={tab.href}
                onClick={() => handleTabClick(tab.id)}
                className={`relative px-3.5 py-1.5 rounded-full transition-colors ${
                  isActive
                    ? 'text-white font-semibold'
                    : 'text-neutral-600 dark:text-neutral-300 hover:text-orange-600 dark:hover:text-orange-400'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="navbar-active-tab"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-orange-600 to-orange-500 shadow-md shadow-orange-600/30 -z-10"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </a>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            className="p-2 rounded-xl border border-neutral-200 dark:border-orange-900/40 bg-white/80 dark:bg-neutral-900/80 text-neutral-600 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800/80 shadow-md shadow-black/10 dark:shadow-black/50 hover:shadow-lg transition-all cursor-pointer"
            aria-label="Toggle theme"
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onStartBuilder}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 shadow-lg shadow-orange-600/35 hover:shadow-xl hover:shadow-orange-500/45 transition-all cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>Create Resume</span>
          </button>

          {/* Mobile Hamburger Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-xl border border-neutral-200 dark:border-orange-900/40 bg-white/80 dark:bg-neutral-900/80 text-neutral-700 dark:text-neutral-200 shadow-md shadow-black/10 dark:shadow-black/50 cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden overflow-hidden border-t border-neutral-200/80 dark:border-orange-950/60 bg-white/95 dark:bg-[#1e1714]/95 backdrop-blur-xl"
          >
            <div className="px-4 py-3 flex flex-col gap-1">
              {NAV_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <a
                    key={tab.id}
                    href={tab.href}
                    onClick={() => handleTabClick(tab.id)}
                    className={`px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-gradient-to-r from-orange-600 to-orange-500 text-white shadow-sm'
                        : 'text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-orange-950/40'
                    }`}
                  >
                    {tab.label}
                  </a>
                );
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
