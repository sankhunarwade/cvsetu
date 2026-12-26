import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FolderKanban, LogIn, Menu, Moon, Sparkles, Sun, X } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { useScrollLock } from '../utils/useScrollLock';
import UserMenu from './UserMenu';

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
  onNotify,
}) {
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useScrollLock(mobileMenuOpen);

  const handleTabClick = (id) => {
    onSelectTab(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="no-print sticky top-0 z-40 w-full backdrop-blur-2xl bg-white/80 dark:bg-[#240e05]/80 border-b border-neutral-200/80 dark:border-orange-500/15">
      <div className="relative max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Logo */}
        <button
          type="button"
          onClick={() => handleTabClick('home')}
          className="flex items-center gap-2 sm:gap-2.5 group shrink-0 cursor-pointer"
        >
          <img
            src="/logo.png"
            alt="CVSetu logo"
            className="w-8 h-8 sm:w-9 sm:h-9 object-contain drop-shadow-md group-hover:scale-105 transition-transform"
          />
          <span className="font-display font-extrabold text-base sm:text-lg tracking-tight text-neutral-950 dark:text-white">
            CVSetu
          </span>
        </button>

        {/* Desktop Nav Tabs with Animated Selection (Nouva Floating Pill) */}
        <nav className="hidden md:flex md:flex-1 md:justify-center lg:flex-none lg:absolute lg:left-1/2 lg:-translate-x-1/2 items-center gap-1 p-1 rounded-full bg-neutral-100/80 dark:bg-[#170904]/70 border border-neutral-200/70 dark:border-orange-500/15 backdrop-blur-xl text-xs sm:text-sm font-medium">
          {NAV_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabClick(tab.id)}
                className={`relative px-3.5 py-1.5 rounded-full transition-colors cursor-pointer ${isActive
                  ? 'text-white font-semibold'
                  : 'text-neutral-600 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white'
                  }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="navbar-active-tab"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-orange-600 to-amber-500 shadow-md shadow-orange-600/30 -z-10"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {!user && (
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
            className="p-2 rounded-xl border border-neutral-200 dark:border-orange-900/40 bg-white/80 dark:bg-neutral-900/80 text-neutral-600 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800/80 shadow-md shadow-black/10 dark:shadow-black/50 hover:shadow-lg transition-all cursor-pointer shrink-0"
            aria-label="Toggle theme"
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onStartBuilder}
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 shadow-lg shadow-orange-600/35 hover:shadow-xl hover:shadow-orange-500/45 transition-all cursor-pointer shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            <span>Create</span>
          </button>

          {user && (
            <UserMenu
              onOpenDashboard={onOpenDashboard}
              onSignedOut={() => onNotify?.('You have signed out.', 'info')}
            />
          )}

          {/* Mobile Side-Drawer Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-xl border border-neutral-200 dark:border-orange-900/40 bg-white/80 dark:bg-neutral-900/80 text-neutral-700 dark:text-neutral-200 shadow-md shadow-black/10 dark:shadow-black/50 cursor-pointer shrink-0"
            aria-label="Open navigation menu"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Slide-Over Side Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="md:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="md:hidden fixed top-0 right-0 bottom-0 z-50 w-72 max-w-[85vw] h-[100dvh] bg-white dark:bg-[#160f0c] border-l border-neutral-200 dark:border-orange-950/60 shadow-2xl flex flex-col"
            >
              <div className="px-4 py-4 border-b border-neutral-200 dark:border-orange-950/50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <img src="/logo.png" alt="CVSetu" className="w-7 h-7 object-contain" />
                  <span className="font-display font-bold text-base text-neutral-950 dark:text-white">
                    Menu
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-xl border border-neutral-200 dark:border-orange-900/40 text-neutral-500 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-orange-950/40 cursor-pointer"
                  aria-label="Close navigation menu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto p-4 flex flex-col gap-1.5">
                {NAV_TABS.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleTabClick(tab.id)}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${isActive
                        ? 'bg-gradient-to-r from-orange-600 to-orange-500 text-white shadow-md shadow-orange-600/25'
                        : 'text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-orange-950/40'
                        }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}

                <div className="my-2 border-t border-neutral-200/80 dark:border-orange-950/50" />

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onStartBuilder();
                  }}
                  className="w-full px-4 py-3 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 shadow-lg shadow-orange-600/30 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Create Resume</span>
                </button>

                {user ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenDashboard?.();
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold text-neutral-700 dark:text-neutral-200 border border-neutral-200 dark:border-orange-900/40 hover:border-orange-500 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <FolderKanban className="w-4 h-4 text-orange-500" />
                    <span>My Cloud Resumes</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenAuth();
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold text-orange-600 dark:text-orange-400 border border-orange-500/30 hover:bg-orange-50 dark:hover:bg-orange-950/30 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Sign In / Sign Up</span>
                  </button>
                )}
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
