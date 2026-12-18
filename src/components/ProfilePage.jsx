import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  Moon,
  Save,
  Sun,
  Trash2,
  User,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { readAndCompressImage } from '../utils/imageResize';
import { useScrollLock } from '../utils/useScrollLock';
import UserMenu from './UserMenu';

export default function ProfilePage({ theme, onToggleTheme, onBack, onOpenDashboard, onNotify, onProfileDeleted }) {
  const { user, profile, updateProfile, changePassword, deleteProfile } = useAuth();

  const [fullName, setFullName] = useState(
    () => profile?.full_name || user?.user_metadata?.full_name || ''
  );
  const [email, setEmail] = useState(() => profile?.email || user?.email || '');
  const [avatarUrl, setAvatarUrl] = useState(
    () => profile?.avatar_url || user?.user_metadata?.avatar_url || ''
  );

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPwd, setShowNewPwd] = useState(false);

  const [savingDetails, setSavingDetails] = useState(false);
  const [savingPwd, setSavingPwd] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useScrollLock(deleteDialogOpen);

  const fileRef = useRef(null);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const compressed = await readAndCompressImage(file, 256);
      setAvatarUrl(compressed);
    } catch (err) {
      setError(err.message || 'Could not process photo.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSaveDetails = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    if (!fullName.trim()) {
      setError('Full name cannot be empty.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email.');
      return;
    }
    setSavingDetails(true);
    try {
      await updateProfile({
        fullName: fullName.trim(),
        email: email.trim(),
        avatarUrl,
      });
      setSuccessMsg('Profile details updated!');
      onNotify?.('Profile updated!');
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setSavingDetails(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSavingPwd(true);
    try {
      await changePassword(newPassword);
      setNewPassword('');
      setConfirmPassword('');
      onNotify?.('Password updated successfully!');
    } catch (err) {
      setError(err.message || 'Could not change password.');
    } finally {
      setSavingPwd(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    setError('');
    try {
      await deleteProfile();
      onNotify?.('Profile deleted', 'info');
      onProfileDeleted?.();
    } catch (err) {
      setError(err.message || 'Could not delete profile.');
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-neutral-50 dark:bg-transparent bg-ember-surface text-neutral-900 dark:text-neutral-100">
      {/* Top Bar */}
      <header className="no-print sticky top-0 z-40 h-16 px-4 sm:px-6 lg:px-10 bg-white/85 dark:bg-[#2a1107]/75 backdrop-blur-xl border-b border-neutral-200 dark:border-orange-900/35 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <img src="/logo.png" alt="Resumova" className="w-8 h-8 object-contain" />
            <span className="font-display font-bold text-base sm:text-lg text-neutral-950 dark:text-white">
              Resumova
            </span>
          </button>
          <span className="hidden sm:inline-block text-neutral-300 dark:text-neutral-700">/</span>
          <span className="hidden sm:inline-block text-sm font-semibold text-orange-600 dark:text-orange-400">
            Edit Profile
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onToggleTheme}
            className="p-2 rounded-xl border border-neutral-200 dark:border-orange-900/40 bg-white/80 dark:bg-neutral-900/80 text-neutral-600 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800/80 shadow-md shadow-black/10 dark:shadow-black/50 hover:shadow-lg transition-all cursor-pointer"
            aria-label="Toggle theme"
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <UserMenu
            onOpenDashboard={onOpenDashboard}
            onSignedOut={() => {
              onNotify?.('You have signed out.', 'info');
              onBack();
            }}
          />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Page Heading with Back Icon beside it & Save Button on Right */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={onBack}
              className="mt-0.5 p-2 rounded-xl bg-white/80 dark:bg-neutral-900/80 border border-neutral-200/80 dark:border-orange-900/40 text-neutral-600 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 shadow-sm shadow-black/10 dark:shadow-black/50 hover:shadow-md transition-all cursor-pointer shrink-0"
              aria-label="Back"
              title="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-neutral-950 dark:text-white">
                Edit Profile &amp; Account
              </h1>
              <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
                Update your photo, personal details, password, or manage account deletion.
              </p>
            </div>
          </div>

          <button
            type="submit"
            form="profile-details-form"
            disabled={savingDetails}
            className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 shadow-lg shadow-orange-600/30 hover:shadow-xl transition-all cursor-pointer disabled:opacity-60 shrink-0"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{savingDetails ? 'Saving...' : 'Save Profile Details'}</span>
          </button>
        </div>

        <div className="max-w-3xl mx-auto rounded-2xl bg-white dark:bg-[#1a1411]/90 dark:backdrop-blur-md border border-neutral-200 dark:border-orange-950/60 shadow-xl p-6 sm:p-8 space-y-7">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/60 text-xs text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}
          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Section 1: Photo & Profile Details */}
          <form id="profile-details-form" onSubmit={handleSaveDetails} className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full overflow-hidden bg-neutral-200 dark:bg-neutral-800 border-2 border-orange-500/50 flex items-center justify-center shrink-0">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Profile avatar" className="w-full h-full object-cover" />
                ) : (
                  <Camera className="w-6 h-6 text-neutral-400" />
                )}
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                  Profile Photo
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-orange-600 hover:bg-orange-500 text-white cursor-pointer"
                  >
                    {avatarUrl ? 'Change Photo' : 'Upload Photo'}
                  </button>
                  {avatarUrl && (
                    <button
                      type="button"
                      onClick={() => setAvatarUrl('')}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl text-sm bg-neutral-50 dark:bg-black/40 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl text-sm bg-neutral-50 dark:bg-black/40 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>
            </div>
          </form>

          {/* Section 2: Change Password */}
          <form onSubmit={handleUpdatePassword} className="pt-6 border-t border-neutral-200 dark:border-orange-950/60 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300 flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-orange-500" />
              <span>Change Password</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="relative">
                <input
                  type={showNewPwd ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password (min 6 chars)"
                  className="w-full px-3 pr-9 py-2.5 rounded-xl text-sm bg-neutral-50 dark:bg-black/40 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-white focus:outline-none focus:border-orange-500"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPwd((p) => !p)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showNewPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <input
                type={showNewPwd ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                className="w-full px-3 py-2.5 rounded-xl text-sm bg-neutral-50 dark:bg-black/40 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-white focus:outline-none focus:border-orange-500"
              />
            </div>

            <button
              type="submit"
              disabled={savingPwd}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 hover:border-orange-500 text-neutral-800 dark:text-neutral-200 cursor-pointer disabled:opacity-60"
            >
              <KeyRound className="w-3.5 h-3.5 text-orange-500" />
              <span>{savingPwd ? 'Updating...' : 'Update Password'}</span>
            </button>
          </form>

          {/* Section 3: Delete Profile */}
          <div className="pt-6 border-t border-neutral-200 dark:border-orange-950/60">
            <div className="p-4 rounded-xl bg-rose-50/70 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-900/50 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-rose-700 dark:text-rose-400">
                <AlertTriangle className="w-4 h-4" />
                <span>Danger Zone — Delete Profile</span>
              </div>
              <p className="text-xs text-rose-700/80 dark:text-rose-300/80">
                Permanently remove your profile and saved resumes from this account. This cannot be undone.
              </p>
              <button
                type="button"
                onClick={() => setDeleteDialogOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Profile</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Delete Profile Confirmation Dialog Box */}
      <AnimatePresence>
        {deleteDialogOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
            onClick={() => !deleting && setDeleteDialogOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 6 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#1a1411] border border-neutral-200 dark:border-rose-900/50 p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center gap-2.5 text-rose-600 dark:text-rose-400">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <h3 className="font-display font-bold text-lg text-neutral-950 dark:text-white">
                  Delete Profile?
                </h3>
              </div>
              <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                Are you sure you want to permanently delete your profile and all saved resumes? This action cannot be undone.
              </p>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setDeleteDialogOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleDeleteAccount}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white cursor-pointer disabled:opacity-60"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{deleting ? 'Deleting...' : 'Confirm Delete'}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
