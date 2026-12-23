import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, FolderKanban, LogOut, User, UserCog } from 'lucide-react';
import { useAuth } from '../context/useAuth';

function getUserInitials(name, email) {
  const source = (name || email || 'U').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

export default function UserMenu({ onOpenDashboard, onSignedOut }) {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState('');

  if (!user) return null;

  const displayName =
    profile?.full_name || user.user_metadata?.full_name || user.user_metadata?.name || 'CVSetu User';
  const email = profile?.email || user.email || '';
  const avatarUrl = profile?.avatar_url || user.user_metadata?.avatar_url || '';
  const showAvatar = Boolean(avatarUrl && failedAvatarUrl !== avatarUrl);
  const initials = getUserInitials(displayName, email);

  const handleSignOut = async () => {
    setOpen(false);
    await signOut();
    onSignedOut?.();
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-1.5 p-1 pr-2 rounded-full border border-neutral-200 dark:border-orange-500/35 bg-white/85 dark:bg-neutral-900/85 hover:border-orange-500 shadow-md shadow-black/10 dark:shadow-black/50 transition-all cursor-pointer"
        aria-label="Account menu"
        title={displayName}
      >
        {showAvatar ? (
          <img
            src={avatarUrl}
            alt={displayName}
            referrerPolicy="no-referrer"
            onError={() => setFailedAvatarUrl(avatarUrl)}
            className="w-7 h-7 rounded-full object-cover"
          />
        ) : (
          <span className="w-7 h-7 rounded-full bg-gradient-to-br from-orange-500 to-amber-500 text-white text-[11px] font-extrabold flex items-center justify-center">
            {initials || <User className="w-3.5 h-3.5" />}
          </span>
        )}
        <ChevronDown
          className={`w-3.5 h-3.5 text-neutral-500 dark:text-neutral-300 transition-transform duration-150 ${
            open ? 'rotate-180 text-orange-500' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 6 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-[#1a1411] border border-neutral-200 dark:border-orange-900/50 shadow-2xl overflow-hidden z-50"
            >
              {/* User Name & Email */}
              <div className="px-4 py-3 border-b border-neutral-100 dark:border-orange-950/60 bg-neutral-50/70 dark:bg-black/25">
                <p className="text-xs font-bold text-neutral-950 dark:text-white truncate">
                  {displayName}
                </p>
                {email && (
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
                    {email}
                  </p>
                )}
              </div>

              {/* Menu Options */}
              <div className="p-1.5 space-y-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    navigate('/profile');
                  }}
                  className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-neutral-700 dark:text-neutral-200 hover:bg-orange-50 dark:hover:bg-orange-950/50 hover:text-orange-600 dark:hover:text-orange-400 flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <UserCog className="w-4 h-4 text-orange-500" />
                  <span>My Profile</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    if (onOpenDashboard) onOpenDashboard();
                    else navigate('/my_resumes');
                  }}
                  className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-neutral-700 dark:text-neutral-200 hover:bg-orange-50 dark:hover:bg-orange-950/50 hover:text-orange-600 dark:hover:text-orange-400 flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <FolderKanban className="w-4 h-4 text-orange-500" />
                  <span>My Resumes</span>
                </button>

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
