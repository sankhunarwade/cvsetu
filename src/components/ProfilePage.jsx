import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Moon,
  RefreshCw,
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
  const { user, profile, isGoogleUser, updateProfile, changePassword, deleteProfile } = useAuth();

  const initialFullName = profile?.full_name || user?.user_metadata?.full_name || '';
  const initialEmail = profile?.email || user?.email || '';
  const initialAvatarUrl = profile?.avatar_url || user?.user_metadata?.avatar_url || '';

  const [fullName, setFullName] = useState(() => initialFullName);
  const [email, setEmail] = useState(() => initialEmail);
  const [avatarUrl, setAvatarUrl] = useState(() => initialAvatarUrl);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState('');
  const showAvatarImg = Boolean(avatarUrl && failedAvatarUrl !== avatarUrl);
  const avatarInitials = (() => {
    const src = (fullName || email || 'U').trim();
    const parts = src.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return src.slice(0, 2).toUpperCase();
  })();

  const hasProfileChanges =
    fullName.trim() !== initialFullName.trim() ||
    avatarUrl !== initialAvatarUrl;

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const hasPasswordInput = Boolean(currentPassword || newPassword || confirmPassword);

  const [savingDetails, setSavingDetails] = useState(false);
  const [isEditingInfo, setIsEditingInfo] = useState(false);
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
      const compressed = await readAndCompressImage(file, 160);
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
    if (!fullName.trim() || fullName.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    setSavingDetails(true);
    try {
      await updateProfile({
        fullName: fullName.trim(),
        avatarUrl,
      });
      setIsEditingInfo(false);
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
    if (isGoogleUser) {
      setError('Password cannot be changed because your account is signed in with Google.');
      return;
    }
    if (!currentPassword) {
      setError('Please enter your current password.');
      return;
    }
    if (newPassword.length < 8 || !/^(?=.*[a-zA-Z])(?=.*\d).+$/.test(newPassword)) {
      setError('New password must be at least 8 characters and include a letter and a number.');
      return;
    }
    if (newPassword === currentPassword) {
      setError('New password must be different from your current password.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSavingPwd(true);
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword('');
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
            <img src="/logo.png" alt="CVSetu" className="w-8 h-8 object-contain" />
            <span className="font-display font-bold text-base sm:text-lg text-neutral-950 dark:text-white">
              CVSetu
            </span>
          </button>
          <span className="hidden sm:inline-block text-neutral-300 dark:text-neutral-700">/</span>
          <span className="hidden sm:inline-block text-sm font-semibold text-orange-600 dark:text-orange-400">
            My Profile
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
                Profile &amp; Account
              </h1>
              <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
                Update your photo, personal details, password, or manage account deletion.
              </p>
            </div>
          </div>

          <button
            type="submit"
            form="profile-details-form"
            disabled={savingDetails || !hasProfileChanges}
            className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 shadow-lg shadow-orange-600/30 hover:shadow-xl transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed disabled:shadow-none shrink-0"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{savingDetails ? 'Saving...' : 'Save Profile Details'}</span>
          </button>
        </div>

        <div className="space-y-4">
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

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
            {/* Profile Summary Card */}
            <aside className="lg:col-span-4 lg:col-start-1 lg:row-start-1 rounded-2xl bg-white dark:bg-[#1a1411]/90 dark:backdrop-blur-md border border-neutral-200 dark:border-orange-950/60 shadow-xl p-6 sm:p-7 flex flex-col items-center text-center">
              <div className="relative mb-4">
                <div className="w-28 h-28 rounded-full overflow-hidden bg-gradient-to-br from-orange-500 via-orange-600 to-amber-500 ring-4 ring-orange-500/80 shadow-xl shadow-orange-500/20 flex items-center justify-center">
                  {showAvatarImg ? (
                    <img
                      src={avatarUrl}
                      alt={fullName || 'Profile avatar'}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedAvatarUrl(avatarUrl)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-white select-none">
                      {avatarInitials ? (
                        <span className="font-display font-extrabold text-3xl tracking-tight">
                          {avatarInitials}
                        </span>
                      ) : (
                        <User className="w-12 h-12 text-white/90" />
                      )}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  title={showAvatarImg ? 'Change Photo' : 'Upload Photo'}
                  aria-label={showAvatarImg ? 'Change Photo' : 'Upload Photo'}
                  className="absolute bottom-0 right-0 w-9 h-9 rounded-full bg-white dark:bg-[#1e1714] border border-neutral-200 dark:border-orange-500/40 text-orange-600 dark:text-orange-400 shadow-lg flex items-center justify-center hover:scale-105 transition-transform cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </div>

              <h2 className="font-display font-bold text-lg text-neutral-950 dark:text-white">
                {fullName || 'CVSetu User'}
              </h2>

              {showAvatarImg && (
                <button
                  type="button"
                  onClick={() => setAvatarUrl('')}
                  className="mt-1.5 text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                >
                  Remove Photo
                </button>
              )}

              <div className="w-full mt-5 pt-4 border-t border-neutral-200/80 dark:border-orange-950/60 text-xs text-neutral-600 dark:text-neutral-300">
                <div className="flex items-center justify-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                  <span className="truncate">{email || 'No email'}</span>
                </div>
              </div>
            </aside>

            {/* Right Option Cards Column */}
            <div className="lg:col-span-8 lg:col-start-5 lg:row-start-1 lg:row-span-2 space-y-5">
              {/* Card 1: Personal Information */}
              <form
                id="profile-details-form"
                onSubmit={handleSaveDetails}
                className="rounded-2xl bg-white dark:bg-[#1a1411]/90 dark:backdrop-blur-md border border-neutral-200 dark:border-orange-950/60 shadow-xl p-5 sm:p-6 space-y-4"
              >
                <div className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-orange-50 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0">
                      <User className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-display font-bold text-sm sm:text-base text-neutral-950 dark:text-white">
                        Personal Information
                      </h2>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">
                        Update your personal details
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (isEditingInfo) {
                        setFullName(initialFullName);
                        setEmail(initialEmail);
                      }
                      setIsEditingInfo((prev) => !prev);
                    }}
                    className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-neutral-200 dark:border-orange-500/30 bg-neutral-50 dark:bg-black/35 text-neutral-800 dark:text-neutral-100 hover:border-orange-500 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                    <span>{isEditingInfo ? 'Cancel' : 'Edit Profile'}</span>
                  </button>
                </div>

                {isEditingInfo ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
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
                          readOnly
                          disabled
                          className="w-full pl-9 pr-3 py-2.5 rounded-xl text-sm bg-neutral-100 dark:bg-black/60 border border-neutral-200 dark:border-neutral-800 text-neutral-500 dark:text-neutral-400 cursor-not-allowed"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-neutral-100 dark:border-orange-950/40">
                    <div>
                      <p className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">Full Name</p>
                      <p className="text-sm font-semibold text-neutral-950 dark:text-white mt-0.5">
                        {fullName || '—'}
                      </p>
                    </div>
                    <div className="sm:border-l sm:border-neutral-200/80 sm:dark:border-orange-950/50 sm:pl-4">
                      <p className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">Email Address</p>
                      <p className="text-sm font-semibold text-neutral-950 dark:text-white mt-0.5 truncate">
                        {email || '—'}
                      </p>
                    </div>
                  </div>
                )}

                {/* Mobile Edit / Cancel Button below Email section */}
                <button
                  type="button"
                  onClick={() => {
                    if (isEditingInfo) {
                      setFullName(initialFullName);
                      setEmail(initialEmail);
                    }
                    setIsEditingInfo((prev) => !prev);
                  }}
                  className="sm:hidden w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold border border-neutral-200 dark:border-orange-500/30 bg-neutral-50 dark:bg-black/35 text-neutral-800 dark:text-neutral-100 hover:border-orange-500 transition-colors cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                  <span>{isEditingInfo ? 'Cancel' : 'Edit Profile'}</span>
                </button>
              </form>

              {/* Card 2: Change Password */}
              <form
                onSubmit={handleUpdatePassword}
                className="rounded-2xl bg-white dark:bg-[#1a1411]/90 dark:backdrop-blur-md border border-neutral-200 dark:border-orange-950/60 shadow-xl p-5 sm:p-6 space-y-4"
              >
                <div className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-orange-50 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0">
                      <Lock className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-display font-bold text-sm sm:text-base text-neutral-950 dark:text-white">
                        Change Password
                      </h2>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">
                        Keep your account secure
                      </p>
                    </div>
                  </div>

                  {!isGoogleUser && (
                    <button
                      type="submit"
                      disabled={savingPwd || !hasPasswordInput}
                      className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-neutral-200 dark:border-orange-500/30 bg-neutral-50 dark:bg-black/35 text-neutral-800 dark:text-neutral-100 hover:border-orange-500 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shrink-0 whitespace-nowrap"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                      <span>{savingPwd ? 'Updating...' : 'Update Password'}</span>
                    </button>
                  )}
                </div>

                {isGoogleUser ? (
                  <div className="p-3.5 rounded-xl bg-orange-50/80 dark:bg-orange-950/35 border border-orange-200/80 dark:border-orange-500/25 text-xs text-orange-800 dark:text-orange-200 leading-relaxed">
                    <strong>Google Account Connected:</strong> You signed in with Google, so password changes are managed directly through your Google account.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2">
                    <div className="space-y-3">
                      <div className="relative">
                        <input
                          type={showCurrentPwd ? 'text' : 'password'}
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          placeholder="Current Password"
                          className="w-full px-3 pr-9 py-2.5 rounded-xl text-sm bg-neutral-50 dark:bg-black/40 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-white focus:outline-none focus:border-orange-500"
                        />
                        <button
                          type="button"
                          onClick={() => setShowCurrentPwd((p) => !p)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 cursor-pointer"
                          aria-label="Toggle current password visibility"
                        >
                          {showCurrentPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>

                      <div className="relative">
                        <input
                          type={showNewPwd ? 'text' : 'password'}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="New Password (min 8 chars, letter & number)"
                          className="w-full px-3 pr-9 py-2.5 rounded-xl text-sm bg-neutral-50 dark:bg-black/40 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-white focus:outline-none focus:border-orange-500"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPwd((p) => !p)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 cursor-pointer"
                          aria-label="Toggle new password visibility"
                        >
                          {showNewPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>

                      <div className="relative">
                        <input
                          type={showConfirmPwd ? 'text' : 'password'}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Confirm New Password"
                          className="w-full px-3 pr-9 py-2.5 rounded-xl text-sm bg-neutral-50 dark:bg-black/40 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-white focus:outline-none focus:border-orange-500"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPwd((p) => !p)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 cursor-pointer"
                          aria-label="Toggle confirm password visibility"
                        >
                          {showConfirmPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>

                      {/* Mobile Update Password Button below Confirm New Password */}
                      <button
                        type="submit"
                        disabled={savingPwd || !hasPasswordInput}
                        className="sm:hidden w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold border border-neutral-200 dark:border-orange-500/30 bg-neutral-50 dark:bg-black/35 text-neutral-800 dark:text-neutral-100 hover:border-orange-500 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                      >
                        <RefreshCw className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                        <span>{savingPwd ? 'Updating...' : 'Update Password'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </form>
            </div>

            {/* Danger Zone — Delete Profile (Bottom on mobile, below Profile Summary on lg+) */}
            <div className="lg:col-span-4 lg:col-start-1 lg:row-start-2 rounded-2xl bg-rose-50/75 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-900/50 shadow-xl p-5 space-y-3.5">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-xs sm:text-sm font-bold text-rose-700 dark:text-rose-400">
                    Danger Zone — Delete Profile
                  </h2>
                  <p className="text-xs text-rose-700/80 dark:text-rose-300/80 mt-0.5 leading-relaxed">
                    Permanently remove your profile and saved resumes from this account. This cannot be undone.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setDeleteDialogOpen(true)}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-md shadow-rose-600/25 cursor-pointer"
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
