import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { useScrollLock } from '../utils/useScrollLock';
import { readAndCompressImage } from '../utils/imageResize';

const PASSWORD_REGEX = /^(?=.*[a-zA-Z])(?=.*\d).+$/;

export default function AuthModal({ open, onClose, initialMode = 'signin', reason = '', onSuccess }) {
  useScrollLock(open);
  const {
    signInWithEmail,
    signUpWithEmail,
    resetPassword,
    confirmResetPassword,
    signInWithGoogle,
  } = useAuth();
  const [mode, setMode] = useState(initialMode); // 'signin' | 'signup' | 'forgot' | 'reset'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const avatarInputRef = useRef(null);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setNotice('');
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await readAndCompressImage(file, 160);
      setAvatarUrl(compressed);
    } catch (err) {
      setError(err.message || 'Could not process image.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (mode !== 'reset' && (!email.trim() || !email.includes('@'))) {
      setError('Please enter a valid email address.');
      return;
    }

    if (mode === 'signin') {
      if (!password) {
        setError('Password is required.');
        return;
      }
    } else if (mode === 'signup') {
      if (fullName.trim().length < 2) {
        setError('Name must be at least 2 characters.');
        return;
      }
      if (password.length < 8 || !PASSWORD_REGEX.test(password)) {
        setError('Password must be at least 8 characters and include a letter and a number.');
        return;
      }
    } else if (mode === 'reset') {
      if (!resetToken.trim()) {
        setError('Reset token is required.');
        return;
      }
      if (password.length < 8 || !PASSWORD_REGEX.test(password)) {
        setError('New password must be at least 8 characters and include a letter and a number.');
        return;
      }
      if (password !== confirmNewPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === 'signin') {
        const data = await signInWithEmail(email.trim(), password);
        if (onSuccess) await onSuccess(data?.user);
        else onClose();
      } else if (mode === 'signup') {
        const data = await signUpWithEmail(fullName.trim(), email.trim(), password, avatarUrl);
        if (onSuccess) await onSuccess(data?.user);
        else onClose();
      } else if (mode === 'forgot') {
        const res = await resetPassword(email.trim());
        if (res?.devResetToken) {
          setResetToken(res.devResetToken);
          setPassword('');
          setConfirmNewPassword('');
          setMode('reset');
          setNotice('Dev mode: reset token generated below. Enter your new password.');
        } else {
          setNotice(
            res?.message ||
              'If an account with that email exists, password reset instructions have been sent.'
          );
        }
      } else if (mode === 'reset') {
        const res = await confirmResetPassword(resetToken.trim(), password);
        setPassword('');
        setConfirmNewPassword('');
        setResetToken('');
        setMode('signin');
        setNotice(res?.message || 'Password reset successfully. Please sign in.');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setNotice('');
    setLoading(true);
    try {
      const res = await signInWithGoogle();
      if (res?.user) {
        if (onSuccess) await onSuccess(res.user);
        else onClose();
      }
    } catch (err) {
      setError(err.message || 'Google sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  const showGoogleButton = mode === 'signin' || mode === 'signup';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[92dvh] flex flex-col rounded-2xl bg-white dark:bg-[#111113] border border-neutral-200 dark:border-orange-500/25 shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between bg-neutral-50 dark:bg-[#18181b] shrink-0">
              <div className="flex items-center gap-2.5">
                <img src="/logo.png" alt="CVSetu" className="w-7 h-7 object-contain" />
                <div>
                  <h2 className="font-display font-bold text-base text-neutral-950 dark:text-white">
                    {mode === 'signin'
                      ? 'Welcome to CVSetu'
                      : mode === 'signup'
                        ? 'Create Your Account'
                        : mode === 'forgot'
                          ? 'Forgot Password'
                          : 'Set New Password'}
                  </h2>
                  {reason && (
                    <p className="text-[11px] text-orange-600 dark:text-orange-400 font-medium">{reason}</p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-6 space-y-4 overflow-y-auto">
              {/* Google OAuth */}
              {showGoogleButton && (
                <>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleGoogle}
                    className="w-full py-2.5 px-4 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#18181b] hover:bg-neutral-50 dark:hover:bg-neutral-800 text-sm font-semibold text-neutral-800 dark:text-white flex items-center justify-center gap-2.5 shadow-xs transition-all cursor-pointer disabled:opacity-60"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                      />
                    </svg>
                    <span>Continue with Google</span>
                  </button>

                  <div className="relative flex items-center py-1">
                    <div className="flex-1 border-t border-neutral-200 dark:border-neutral-800" />
                    <span className="px-3 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                      or with email
                    </span>
                    <div className="flex-1 border-t border-neutral-200 dark:border-neutral-800" />
                  </div>
                </>
              )}

              {error && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/60 text-xs text-rose-700 dark:text-rose-300 flex gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {notice && (
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 text-xs text-emerald-700 dark:text-emerald-300 flex gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{notice}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} autoComplete="off" className="space-y-3">
                {mode === 'signup' && (
                  <>
                    {/* Optional Profile Photo on Sign Up */}
                    <div className="flex flex-col items-center text-center gap-2.5 p-3.5 rounded-xl bg-neutral-50 dark:bg-[#09090b] border border-neutral-200 dark:border-neutral-800">
                      <div className="w-20 h-20 rounded-full overflow-hidden bg-neutral-200 dark:bg-neutral-800 border-2 border-orange-500/60 shadow-md shadow-orange-500/15 flex items-center justify-center shrink-0">
                        {avatarUrl ? (
                          <img src={avatarUrl} alt="Avatar preview" className="w-full h-full object-cover" />
                        ) : (
                          <Camera className="w-7 h-7 text-neutral-400" />
                        )}
                      </div>
                      <div className="space-y-1.5">
                        <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                          Profile Photo (Optional)
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => avatarInputRef.current?.click()}
                            className="px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-orange-600 hover:bg-orange-500 text-white shadow-sm shadow-orange-600/25 cursor-pointer"
                          >
                            {avatarUrl ? 'Change Photo' : 'Upload Photo'}
                          </button>
                          {avatarUrl && (
                            <button
                              type="button"
                              onClick={() => setAvatarUrl('')}
                              className="text-[11px] font-semibold text-rose-500 hover:underline cursor-pointer"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                        <input
                          ref={avatarInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleAvatarUpload}
                          className="hidden"
                        />
                      </div>
                    </div>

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
                          placeholder="Elena Vance"
                          className="w-full pl-9 pr-3 py-2.5 rounded-xl text-sm bg-neutral-50 dark:bg-[#09090b] border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-white focus:outline-none focus:border-orange-500"
                        />
                      </div>
                    </div>
                  </>
                )}

                {mode !== 'reset' && (
                  <div>
                    <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        name="cvsetu-auth-email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        onFocus={(e) => e.currentTarget.removeAttribute('readonly')}
                        readOnly
                        autoComplete="off"
                        placeholder="you@example.com"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl text-sm bg-neutral-50 dark:bg-[#09090b] border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-white focus:outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>
                )}

                {mode === 'reset' && (
                  <div>
                    <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                      Reset Token
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={resetToken}
                        onChange={(e) => setResetToken(e.target.value)}
                        placeholder="Paste reset token from email"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl text-sm bg-neutral-50 dark:bg-[#09090b] border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-white focus:outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>
                )}

                {mode !== 'forgot' && (
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-semibold text-neutral-600 dark:text-neutral-400">
                        {mode === 'reset' ? 'New Password' : 'Password'}
                      </label>
                      {mode === 'signin' && (
                        <button
                          type="button"
                          onClick={() => switchMode('forgot')}
                          className="text-[11px] font-semibold text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        name="cvsetu-auth-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        onFocus={(e) => e.currentTarget.removeAttribute('readonly')}
                        readOnly
                        autoComplete="new-password"
                        placeholder={
                          mode === 'signin'
                            ? 'Enter your password'
                            : 'Min 8 chars, letter & number'
                        }
                        className="w-full pl-9 pr-10 py-2.5 rounded-xl text-sm bg-neutral-50 dark:bg-[#09090b] border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-white focus:outline-none focus:border-orange-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((p) => !p)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 cursor-pointer"
                        aria-label="Toggle password visibility"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                )}

                {mode === 'reset' && (
                  <div>
                    <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                        placeholder="Re-enter new password"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl text-sm bg-neutral-50 dark:bg-[#09090b] border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-white focus:outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 px-4 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-orange-500 via-orange-600 to-amber-500 hover:from-orange-400 hover:to-amber-400 shadow-lg shadow-orange-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
                >
                  <span>
                    {loading
                      ? 'Please wait...'
                      : mode === 'signin'
                        ? 'Sign In'
                        : mode === 'signup'
                          ? 'Create Account'
                          : mode === 'forgot'
                            ? 'Send Reset Instructions'
                            : 'Reset Password'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="pt-2 text-center text-xs text-neutral-500 dark:text-neutral-400 space-y-1.5">
                {mode === 'forgot' && (
                  <div>
                    Already have a reset token?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('reset')}
                      className="font-semibold text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
                    >
                      Enter token
                    </button>
                  </div>
                )}
                <div>
                  {mode === 'signin' ? (
                    <>
                      Don’t have an account?{' '}
                      <button
                        type="button"
                        onClick={() => switchMode('signup')}
                        className="font-semibold text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
                      >
                        Sign up free
                      </button>
                    </>
                  ) : (
                    <>
                      Already have an account?{' '}
                      <button
                        type="button"
                        onClick={() => switchMode('signin')}
                        className="font-semibold text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
                      >
                        Sign in
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
