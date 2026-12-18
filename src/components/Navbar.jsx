import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FolderKanban, LogIn, Menu, Moon, Sparkles, Sun, X } from 'lucide-react';
import { useAuth } from '../context/useAuth';

const NAV_TABS = [
  { id: 'home', label: 'Home' },
  { id: 'templates', label: 'Templates' },
  { id: 'features', label: 'Features' },
  { id: 'guide', label: 'Resume Guide' },
  { id: 'faq', label: 'FAQ' },
];

export default function Navbar({
  theme,
  activeTab,
  onSelectTab,
  onToggleTheme,
  onStartBuilder,
  onOpenAuth,
  onOpenDashboard,
}) {
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleTabClick = (id) => {
    onSelectTab(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="no-print sticky top-0 z-40 w-full backdrop-blur-xl bg-white/85 dark:bg-[#2a1107]/75 border-b border-neutral-200/80 dark:border-orange-900/35">
      <div className="relative max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Logo */}
        <button
          type="button"
          onClick={() => handleTabClick('home')}
          className="flex items-center gap-2 sm:gap-2.5 group shrink-0 cursor-pointer"
        >
          <img
            src="/logo.png"
            alt="Resumova logo"
            className="w-8 h-8 sm:w-9 sm:h-9 object-contain drop-shadow-md group-hover:scale-105 transition-transform"
          />
          <span className="font-display font-bold text-base sm:text-lg tracking-tight text-neutral-950 dark:text-white">
            Resumova
          </span>
        </button>

        {/* Desktop Nav Tabs with Animated Selection (True Center on lg+) */}
        <nav className="hidden md:flex md:flex-1 md:justify-center lg:flex-none lg:absolute lg:left-1/2 lg:-translate-x-1/2 items-center gap-1 lg:gap-1.5 text-sm font-medium">
          {NAV_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabClick(tab.id)}
                className={`relative px-3.5 py-1.5 rounded-full transition-colors cursor-pointer ${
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
              </button>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {user ? (
            <button
              type="button"
              onClick={onOpenDashboard}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-neutral-200 dark:border-orange-500/30 bg-white/80 dark:bg-neutral-900/80 text-neutral-800 dark:text-neutral-200 hover:border-orange-500 shadow-sm cursor-pointer"
            >
              <FolderKanban className="w-3.5 h-3.5 text-orange-500" />
              <span>My Resumes</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-neutral-200 dark:border-neutral-800 bg-white/80 dark:bg-neutral-900/80 text-neutral-700 dark:text-neutral-200 hover:border-orange-500 shadow-sm cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5 text-orange-500" />
              <span>Sign In</span>
            </button>
          )}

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
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 shadow-lg shadow-orange-600/35 hover:shadow-xl hover:shadow-orange-500/45 transition-all cursor-pointer shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">Create Resume</span>
            <span className="sm:hidden">Create</span>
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
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleTabClick(tab.id)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-gradient-to-r from-orange-600 to-orange-500 text-white shadow-sm'
                        : 'text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-orange-950/40'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenDashboard();
                  }}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold text-orange-500 hover:bg-orange-950/30 flex items-center gap-2 cursor-pointer"
                >
                  <FolderKanban className="w-4 h-4" />
                  <span>My Resumes</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAuth();
                  }}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold text-orange-500 hover:bg-orange-950/30 flex items-center gap-2 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign In / Sign Up</span>
                </button>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
