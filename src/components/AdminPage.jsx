import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  BarChart3,
  Check,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Crown,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  HelpCircle,
  LayoutDashboard,
  Layers,
  Lock,
  LogOut,
  Mail,
  Menu,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Tag,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { TEMPLATES } from '../data/resumeData';
import {
  createFaq,
  DEFAULT_ADMIN_SETTINGS,
  deleteFaq,
  exportPaymentsCsv,
  fetchAdminSettings,
  fetchAdminUsersAndStats,
  fetchFaqs,
  fetchTemplateOverrides,
  getAdminEmailLabel,
  isAdminUser,
  saveAdminSettings,
  saveTemplateOverride,
  toggleUserProStatus,
  updateFaq,
} from '../utils/adminService';

const SIDEBAR_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'templates', label: 'CV Templates', icon: Layers },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'faqs', label: 'FAQs', icon: HelpCircle },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function AdminPage({ onNotify }) {
  const { user, authLoading, isSupabaseConfigured, signInWithEmail, signUpWithEmail, signOut } = useAuth();
  const navigate = useNavigate();

  // Inject noindex, nofollow meta tag on /sanketadmin
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    const prevTitle = document.title;
    document.title = 'CVSetu Admin Console';
    return () => {
      document.head.removeChild(meta);
      document.title = prevTitle;
    };
  }, []);

  // Auth Login Form state (no hardcoded password)
  const [loginEmail, setLoginEmail] = useState(getAdminEmailLabel());
  const [loginPwd, setLoginPwd] = useState('');
  const [showLoginPwd, setShowLoginPwd] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [setupLocalMode, setSetupLocalMode] = useState(false);

  // Layout & Active Module
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  // Module Data
  const [stats, setStats] = useState({
    users: [],
    totalUsers: 0,
    totalResumes: 0,
    totalPaidUnlocks: 0,
    totalRevenue: 0,
    payments: [],
  });
  const [chartRange, setChartRange] = useState('7d'); // '7d' | '30d'
  const [todayIso] = useState(() => new Date().toISOString().slice(0, 10));
  const [tplOverrides, setTplOverrides] = useState({});
  const [faqs, setFaqs] = useState([]);
  const [adminSettings, setAdminSettings] = useState(DEFAULT_ADMIN_SETTINGS);

  // Filters
  const [userSearch, setUserSearch] = useState('');
  const [userFilter, setUserFilter] = useState('all'); // 'all' | 'pro' | 'free'
  const [tplSearch, setTplSearch] = useState('');
  const [paySearch, setPaySearch] = useState('');
  const [payStatusFilter, setPayStatusFilter] = useState('all');

  // FAQ Modal / Form
  const [faqModalOpen, setFaqModalOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState(null);
  const [faqForm, setFaqForm] = useState({ question: '', answer: '', sort_order: 1, published: true });

  // Promo Code input
  const [newPromo, setNewPromo] = useState({ code: '', discount: 20 });

  // Confirmation Dialog (FAQ delete or Pro access revoke)
  const [confirmState, setConfirmState] = useState(null);

  const authorized = isAdminUser(user);

  const loadAllAdminData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [dashboardRes, overridesRes, faqsRes, settingsRes] = await Promise.all([
        fetchAdminUsersAndStats(),
        fetchTemplateOverrides(),
        fetchFaqs({ publishedOnly: false }),
        fetchAdminSettings(),
      ]);
      setStats(dashboardRes);
      setTplOverrides(overridesRes);
      setFaqs(faqsRes);
      setAdminSettings(settingsRes);
    } catch (err) {
      onNotify?.(err.message || 'Failed to load admin data', 'info');
    } finally {
      setLoadingData(false);
    }
  }, [onNotify]);

  useEffect(() => {
    if (!authorized) return undefined;
    let active = true;
    Promise.all([
      fetchAdminUsersAndStats(),
      fetchTemplateOverrides(),
      fetchFaqs({ publishedOnly: false }),
      fetchAdminSettings(),
    ])
      .then(([dashboardRes, overridesRes, faqsRes, settingsRes]) => {
        if (!active) return;
        setStats(dashboardRes);
        setTplOverrides(overridesRes);
        setFaqs(faqsRes);
        setAdminSettings(settingsRes);
      })
      .catch((err) => {
        if (active) onNotify?.(err.message || 'Failed to load admin data', 'info');
      })
      .finally(() => {
        if (active) setLoadingData(false);
      });
    return () => {
      active = false;
    };
  }, [authorized, onNotify]);

  const handleAdminSignIn = async (e) => {
    e.preventDefault();
    setLoginError('');
    if (!loginEmail.trim() || !loginPwd) {
      setLoginError('Please enter admin email and password.');
      return;
    }
    if (loginPwd.length < 6) {
      setLoginError('Password must be at least 6 characters.');
      return;
    }
    setLoginBusy(true);
    try {
      const emailClean = loginEmail.trim();
      if (setupLocalMode && !isSupabaseConfigured) {
        if (emailClean.toLowerCase() !== getAdminEmailLabel()) {
          setLoginError(`Only ${getAdminEmailLabel()} can be created as the admin account.`);
          setLoginBusy(false);
          return;
        }
        await signUpWithEmail('CVSetu Admin', emailClean, loginPwd);
        onNotify?.('Local admin account created & signed in!');
        return;
      }

      const res = await signInWithEmail(emailClean, loginPwd);
      if (!isAdminUser(res?.user)) {
        setLoginError(`Access restricted to ${getAdminEmailLabel()}.`);
      } else {
        onNotify?.('Signed in to CVSetu Admin');
      }
    } catch (err) {
      setLoginError(err.message || 'Invalid admin credentials.');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    onNotify?.('Signed out of Admin Console', 'info');
    navigate('/');
  };

  // Filtered Lists
  const filteredUsers = useMemo(() => {
    return stats.users.filter((u) => {
      const matchesQuery =
        !userSearch.trim() ||
        u.full_name.toLowerCase().includes(userSearch.toLowerCase()) ||
        u.email.toLowerCase().includes(userSearch.toLowerCase());
      const matchesPlan =
        userFilter === 'all' || (userFilter === 'pro' ? u.is_pro : !u.is_pro);
      return matchesQuery && matchesPlan;
    });
  }, [stats.users, userSearch, userFilter]);

  const mergedTemplates = useMemo(() => {
    return TEMPLATES.map((t, idx) => {
      const ov = tplOverrides[t.id] || {};
      return {
        ...t,
        effectivePremium: ov.is_premium !== undefined ? ov.is_premium : Boolean(t.isPremium),
        effectivePrice: ov.price !== undefined ? ov.price : t.price || adminSettings.default_unlock_price || 30,
        effectiveVisible: ov.visible !== undefined ? ov.visible : true,
        sortOrder: ov.sort_order !== undefined ? ov.sort_order : idx,
      };
    })
      .filter(
        (t) =>
          !tplSearch.trim() ||
          t.name.toLowerCase().includes(tplSearch.toLowerCase()) ||
          t.category.toLowerCase().includes(tplSearch.toLowerCase())
      )
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }, [tplOverrides, tplSearch, adminSettings.default_unlock_price]);

  const filteredPayments = useMemo(() => {
    return stats.payments.filter((p) => {
      const matchesQuery =
        !paySearch.trim() ||
        (p.user_email || '').toLowerCase().includes(paySearch.toLowerCase()) ||
        (p.payment_id || '').toLowerCase().includes(paySearch.toLowerCase());
      const matchesStatus = payStatusFilter === 'all' || p.status === payStatusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [stats.payments, paySearch, payStatusFilter]);

  // 7/30 day chart bars
  const chartBars = useMemo(() => {
    const days = chartRange === '7d' ? 7 : 14;
    const baseDate = new Date(`${todayIso}T00:00:00Z`);
    const list = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(baseDate);
      d.setUTCDate(d.getUTCDate() - i);
      const dayKey = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const dayPayments = stats.payments.filter(
        (p) => p.status === 'Success' && (p.created_at || '').slice(0, 10) === dayKey
      );
      const dayRev = dayPayments.reduce((acc, p) => acc + (p.amount || 0), 0);
      const daySignups = stats.users.filter((u) => (u.created_at || '').slice(0, 10) === dayKey).length;
      list.push({ label, revenue: dayRev, signups: daySignups });
    }
    return list;
  }, [chartRange, todayIso, stats.payments, stats.users]);

  const maxChartRev = Math.max(60, ...chartBars.map((b) => b.revenue));

  // Handlers
  const handleToggleUserPro = (u) => {
    if (u.is_pro) {
      setConfirmState({
        title: 'Revoke Pro Access?',
        message: `Remove Pro template unlock status from ${u.email}?`,
        confirmLabel: 'Revoke Access',
        onConfirm: async () => {
          await toggleUserProStatus(u.id, false);
          onNotify?.(`Revoked Pro access for ${u.email}`, 'info');
          await loadAllAdminData();
        },
      });
    } else {
      toggleUserProStatus(u.id, true)
        .then(async () => {
          onNotify?.(`Granted Pro access to ${u.email}`);
          await loadAllAdminData();
        })
        .catch((err) => onNotify?.(err.message || 'Failed to update user', 'info'));
    }
  };

  const handleSaveTemplatePatch = async (tpl, patch) => {
    try {
      const saved = await saveTemplateOverride(tpl.id, patch);
      setTplOverrides((prev) => ({ ...prev, [tpl.id]: saved }));
      onNotify?.(`Updated ${tpl.name}`);
    } catch (err) {
      onNotify?.(err.message || 'Failed to update template', 'info');
    }
  };

  const openFaqEditor = (faq = null) => {
    if (faq) {
      setEditingFaq(faq);
      setFaqForm({
        question: faq.question,
        answer: faq.answer,
        sort_order: faq.sort_order ?? 1,
        published: faq.published !== false,
      });
    } else {
      setEditingFaq(null);
      setFaqForm({
        question: '',
        answer: '',
        sort_order: faqs.length + 1,
        published: true,
      });
    }
    setFaqModalOpen(true);
  };

  const handleSaveFaq = async (e) => {
    e.preventDefault();
    if (!faqForm.question.trim() || !faqForm.answer.trim()) {
      onNotify?.('Question and answer are required.', 'info');
      return;
    }
    try {
      if (editingFaq) {
        await updateFaq(editingFaq.id, faqForm);
        onNotify?.('FAQ updated!');
      } else {
        await createFaq(faqForm);
        onNotify?.('FAQ created!');
      }
      setFaqModalOpen(false);
      await loadAllAdminData();
    } catch (err) {
      onNotify?.(err.message || 'Failed to save FAQ', 'info');
    }
  };

  const handleRequestDeleteFaq = (faq) => {
    setConfirmState({
      title: 'Delete FAQ?',
      message: `Permanently delete "${faq.question}"?`,
      confirmLabel: 'Delete FAQ',
      onConfirm: async () => {
        await deleteFaq(faq.id);
        onNotify?.('FAQ deleted', 'info');
        await loadAllAdminData();
      },
    });
  };

  const handleSaveGlobalSettings = async (nextSettings) => {
    try {
      const saved = await saveAdminSettings(nextSettings);
      setAdminSettings(saved);
      onNotify?.('Admin settings saved!');
    } catch (err) {
      onNotify?.(err.message || 'Failed to save settings', 'info');
    }
  };

  // Loading Session
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#09090b] text-white flex flex-col items-center justify-center gap-3">
        <img src="/loader-logo.png" alt="CVSetu" className="w-12 h-12 object-contain animate-pulse" />
        <p className="text-xs font-semibold text-neutral-400 tracking-wide">Verifying admin session...</p>
      </div>
    );
  }

  // Admin Login Gate (No hardcoded password)
  if (!user) {
    return (
      <div className="dark min-h-screen bg-[#151210] bg-ember-surface text-white flex items-center justify-center p-4 relative overflow-hidden">
        {/* Animated Ember Background Orbs */}
        <motion.div
          animate={{ scale: [1, 1.12, 1], opacity: [0.35, 0.55, 0.35] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-orange-600/25 blur-3xl"
        />
        <motion.div
          animate={{ scale: [1, 1.18, 1], opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          className="pointer-events-none absolute -bottom-24 right-1/4 w-96 h-96 rounded-full bg-amber-500/20 blur-3xl"
        />

        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 w-full max-w-md rounded-2xl bg-[#1a1411]/90 backdrop-blur-xl border border-orange-500/30 shadow-2xl shadow-black/60 overflow-hidden"
        >
          <div className="h-1 w-full bg-gradient-to-r from-orange-600 via-amber-400 to-orange-500" />
          <div className="p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-3">
              <motion.div
                whileHover={{ rotate: 6, scale: 1.05 }}
                className="w-11 h-11 rounded-xl bg-orange-500/15 border border-orange-500/30 flex items-center justify-center shrink-0 shadow-inner"
              >
                <img src="/logo.png" alt="CVSetu" className="w-7 h-7 object-contain" />
              </motion.div>
              <div>
                <h1 className="font-display font-extrabold text-lg text-white">CVSetu Admin Console</h1>
                <p className="text-xs text-neutral-400">Restricted access — Sign in with admin credentials</p>
              </div>
            </div>

            {loginError && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 rounded-xl bg-rose-950/50 border border-rose-800/60 text-xs text-rose-300"
              >
                {loginError}
              </motion.div>
            )}

            <form onSubmit={handleAdminSignIn} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1">Admin Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-orange-400/70 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="admin@cvsetu.com"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl text-sm bg-black/45 border border-orange-950/70 text-white focus:outline-none focus:border-orange-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-orange-400/70 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showLoginPwd ? 'text' : 'password'}
                    value={loginPwd}
                    onChange={(e) => setLoginPwd(e.target.value)}
                    placeholder="Enter admin password"
                    className="w-full pl-9 pr-9 py-2.5 rounded-xl text-sm bg-black/45 border border-orange-950/70 text-white focus:outline-none focus:border-orange-500 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPwd((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-orange-400 cursor-pointer"
                    aria-label="Toggle password visibility"
                  >
                    {showLoginPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loginBusy}
                className="w-full py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 shadow-lg shadow-orange-600/30 transition-all cursor-pointer disabled:opacity-60"
              >
                {loginBusy
                  ? 'Please wait...'
                  : setupLocalMode && !isSupabaseConfigured
                  ? 'Create Local Admin & Sign In'
                  : 'Sign In to Admin'}
              </motion.button>
            </form>

            {!isSupabaseConfigured && (
              <div className="pt-2 border-t border-orange-950/60 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setLoginError('');
                    setSetupLocalMode((p) => !p);
                  }}
                  className="text-xs font-semibold text-orange-400 hover:text-orange-300 cursor-pointer"
                >
                  {setupLocalMode
                    ? 'Already created? Back to Sign In'
                    : 'First time in Local Mode? Create local admin account'}
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    );
  }

  // Non-Admin Authenticated User Blocked
  if (!authorized) {
    return (
      <div className="min-h-screen bg-[#09090b] text-white flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-2xl bg-[#1a1411]/85 backdrop-blur-md border border-rose-500/30 p-7 text-center space-y-4">
          <ShieldAlert className="w-10 h-10 text-rose-500 mx-auto" />
          <h1 className="font-display font-bold text-xl">Admin Access Required</h1>
          <p className="text-xs text-neutral-400 leading-relaxed">
            Signed in as <strong className="text-white">{user.email}</strong>. Only{' '}
            <strong className="text-orange-400">{getAdminEmailLabel()}</strong> is authorized to access this console.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-4 py-2 rounded-xl text-xs font-semibold border border-neutral-800 hover:border-neutral-600 cursor-pointer"
            >
              Return Home
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dark min-h-screen bg-[#151210] bg-ember-surface text-neutral-100 flex relative">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden md:flex flex-col shrink-0 bg-[#16100d]/85 backdrop-blur-xl border-r border-orange-950/60 transition-all duration-200 ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="h-16 px-4 border-b border-orange-950/60 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <img src="/logo.png" alt="CVSetu" className="w-8 h-8 object-contain shrink-0" />
            {!sidebarCollapsed && (
              <div className="truncate">
                <span className="font-display font-extrabold text-sm text-white block">CVSetu</span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-orange-400">Admin Console</span>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setSidebarCollapsed((p) => !p)}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-orange-950/40 cursor-pointer transition-colors"
            aria-label="Collapse sidebar"
          >
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        <nav className="relative z-0 flex-1 p-3 space-y-1">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative w-full px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-3 transition-colors cursor-pointer ${
                  active ? 'text-white' : 'text-neutral-400 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="admin-sidebar-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 shadow-lg shadow-orange-600/25"
                  />
                )}
                <Icon className="w-4 h-4 shrink-0 relative z-10" />
                {!sidebarCollapsed && <span className="truncate relative z-10">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-orange-950/60 space-y-2">
          {!sidebarCollapsed && (
            <div className="px-3 py-2 rounded-xl bg-black/40 border border-orange-950/60 text-[11px] truncate text-neutral-300">
              {user.email}
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="w-full px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-950/40 flex items-center gap-3 cursor-pointer transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {mobileNavOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileNavOpen(false)}
              className="md:hidden fixed inset-0 z-40 bg-black/70 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              className="md:hidden fixed inset-y-0 left-0 z-50 w-64 bg-[#1a1411]/85 backdrop-blur-md border-r border-neutral-800 flex flex-col p-4 space-y-2"
            >
              <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
                <div className="flex items-center gap-2">
                  <img src="/logo.png" alt="CVSetu" className="w-7 h-7 object-contain" />
                  <span className="font-display font-bold text-sm">CVSetu Admin</span>
                </div>
                <button type="button" onClick={() => setMobileNavOpen(false)} className="p-1 text-neutral-400">
                  <X className="w-4 h-4" />
                </button>
              </div>
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileNavOpen(false);
                    }}
                    className={`w-full px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-3 ${
                      active ? 'bg-gradient-to-r from-orange-600 to-amber-500 text-white' : 'text-neutral-300'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={handleLogout}
                className="mt-auto w-full px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-950/40 flex items-center gap-3"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Admin Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 px-4 sm:px-6 border-b border-orange-950/60 bg-[#1a110d]/75 backdrop-blur-xl flex items-center justify-between gap-3 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="md:hidden p-2 rounded-xl border border-orange-900/50 bg-black/30 text-neutral-200"
              aria-label="Open admin menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <h1 className="font-display font-bold text-base sm:text-lg text-white">
              {SIDEBAR_ITEMS.find((s) => s.id === activeTab)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadAllAdminData}
              disabled={loadingData}
              title="Refresh data"
              className="p-2 rounded-xl border border-orange-900/40 bg-black/30 text-neutral-300 hover:text-orange-400 hover:border-orange-500/50 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin text-orange-400' : ''}`} />
            </button>
            {adminSettings.maintenance_mode && (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                Maintenance ON
              </span>
            )}
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-orange-500/15 text-orange-300 border border-orange-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <ShieldCheck className="w-3.5 h-3.5 text-orange-400" />
              Admin Verified
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {loadingData ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-28 rounded-2xl bg-[#1a1411]/85 backdrop-blur-md border border-neutral-800" />
              ))}
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="space-y-6"
              >
                {/* 1. DASHBOARD OVERVIEW */}
                {activeTab === 'dashboard' && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {[
                        { label: 'Total Users', val: stats.totalUsers, icon: Users },
                        { label: 'Total Resumes', val: stats.totalResumes, icon: FileText },
                        { label: 'Paid Unlocks', val: stats.totalPaidUnlocks, icon: Crown },
                        { label: 'Total Revenue', val: `₹${stats.totalRevenue}`, icon: BarChart3 },
                      ].map((kpi, idx) => {
                        const Icon = kpi.icon;
                        return (
                          <motion.div
                            key={kpi.label}
                            initial={{ opacity: 0, y: 16, scale: 0.97 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ duration: 0.35, delay: idx * 0.06 }}
                            whileHover={{ y: -4 }}
                            className="relative overflow-hidden p-5 rounded-2xl bg-[#1a1411]/85 backdrop-blur-md border border-orange-950/60 hover:border-orange-500/50 shadow-lg hover:shadow-orange-950/30 transition-colors"
                          >
                            <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-orange-500/50 to-transparent" />
                            <div className="flex items-center justify-between mb-3">
                              <span className="text-xs font-semibold text-neutral-400">{kpi.label}</span>
                              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500/20 to-amber-500/10 border border-orange-500/25 text-orange-400 flex items-center justify-center">
                                <Icon className="w-4 h-4" />
                              </div>
                            </div>
                            <div className="font-display text-2xl font-extrabold text-white">{kpi.val}</div>
                          </motion.div>
                        );
                      })}
                    </div>

                    {/* Revenue & Signups Chart */}
                    <motion.div
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: 0.15 }}
                      className="p-5 rounded-2xl bg-[#1a1411]/85 backdrop-blur-md border border-orange-950/60 shadow-lg space-y-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <h2 className="font-display font-bold text-sm text-white">Revenue &amp; Signups Trend</h2>
                          <p className="text-xs text-neutral-400">Daily successful unlocks (₹) and new users</p>
                        </div>
                        <div className="relative z-0 inline-flex rounded-xl bg-black/45 p-1 border border-orange-950/60">
                          {[
                            { id: '7d', label: '7 Days' },
                            { id: '30d', label: '14 Days' },
                          ].map((r) => {
                            const active = chartRange === r.id;
                            return (
                              <button
                                key={r.id}
                                type="button"
                                onClick={() => setChartRange(r.id)}
                                className={`relative px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                                  active ? 'text-white' : 'text-neutral-400 hover:text-white'
                                }`}
                              >
                                {active && (
                                  <motion.span
                                    layoutId="admin-chart-range"
                                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                    className="absolute inset-0 rounded-lg bg-gradient-to-r from-orange-600 to-amber-500"
                                  />
                                )}
                                <span className="relative z-10">{r.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="h-44 flex items-end gap-2 pt-4">
                        {chartBars.map((b, idx) => {
                          const hPct = Math.max(8, Math.round((b.revenue / maxChartRev) * 100));
                          return (
                            <div key={b.label} className="flex-1 flex flex-col items-center gap-1.5 min-w-0 group">
                              <div className="w-full flex flex-col items-center justify-end h-32">
                                <span className="text-[10px] text-orange-400 font-bold mb-1 opacity-80 group-hover:opacity-100">
                                  {b.revenue > 0 ? `₹${b.revenue}` : ''}
                                </span>
                                <motion.div
                                  initial={{ height: 0 }}
                                  animate={{ height: `${hPct}%` }}
                                  transition={{ duration: 0.5, delay: idx * 0.03, ease: [0.22, 1, 0.36, 1] }}
                                  className="w-full max-w-[32px] rounded-t-lg bg-gradient-to-t from-orange-600 to-amber-400 group-hover:brightness-110 shadow-md shadow-orange-600/20"
                                  title={`${b.label}: ₹${b.revenue} | ${b.signups} signups`}
                                />
                              </div>
                              <span className="text-[10px] text-neutral-500 truncate w-full text-center">
                                {b.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </motion.div>

                    {/* Recent Signups & Recent Payments */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                      <div className="p-5 rounded-2xl bg-[#1a1411]/85 backdrop-blur-md border border-neutral-800/90 space-y-3">
                        <h2 className="font-display font-bold text-sm text-white">Recent Signups (Last 5)</h2>
                        {stats.users.length === 0 ? (
                          <p className="text-xs text-neutral-500">No registered users yet.</p>
                        ) : (
                          <div className="space-y-2">
                            {stats.users.slice(0, 5).map((u) => (
                              <div
                                key={u.id}
                                className="p-3 rounded-xl bg-[#09090b] border border-neutral-800/80 flex items-center justify-between gap-2 text-xs"
                              >
                                <div className="min-w-0">
                                  <div className="font-bold text-white truncate">{u.full_name}</div>
                                  <div className="text-neutral-400 truncate">{u.email}</div>
                                </div>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-500/15 text-orange-400 shrink-0">
                                  {u.provider}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="p-5 rounded-2xl bg-[#1a1411]/85 backdrop-blur-md border border-neutral-800/90 space-y-3">
                        <h2 className="font-display font-bold text-sm text-white">Recent Payments (Last 5)</h2>
                        <div className="space-y-2">
                          {stats.payments.slice(0, 5).map((p) => (
                            <div
                              key={p.id}
                              className="p-3 rounded-xl bg-[#09090b] border border-neutral-800/80 flex items-center justify-between gap-2 text-xs"
                            >
                              <div className="min-w-0">
                                <div className="font-bold text-white truncate">{p.user_email}</div>
                                <div className="text-neutral-500 font-mono text-[10px]">{p.payment_id}</div>
                              </div>
                              <div className="text-right shrink-0">
                                <div className="font-bold text-orange-400">₹{p.amount}</div>
                                <div
                                  className={`text-[10px] font-semibold ${
                                    p.status === 'Success'
                                      ? 'text-emerald-400'
                                      : p.status === 'Pending'
                                      ? 'text-amber-400'
                                      : 'text-rose-400'
                                  }`}
                                >
                                  {p.status}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* 2. USERS MANAGEMENT */}
                {activeTab === 'users' && (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="relative flex-1 max-w-sm">
                        <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={userSearch}
                          onChange={(e) => setUserSearch(e.target.value)}
                          placeholder="Search users by name or email..."
                          className="w-full pl-9 pr-3 py-2 rounded-xl text-xs bg-[#1a1411]/85 backdrop-blur-md border border-neutral-800 text-white focus:outline-none focus:border-orange-500"
                        />
                      </div>
                      <div className="flex gap-1.5">
                        {['all', 'pro', 'free'].map((f) => (
                          <button
                            key={f}
                            type="button"
                            onClick={() => setUserFilter(f)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize cursor-pointer ${
                              userFilter === f
                                ? 'bg-gradient-to-r from-orange-600 to-amber-500 text-white'
                                : 'bg-[#1a1411]/85 backdrop-blur-md border border-neutral-800 text-neutral-400'
                            }`}
                          >
                            {f}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-2xl bg-[#1a1411]/85 backdrop-blur-md border border-neutral-800 overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-neutral-800 text-neutral-400 uppercase text-[10px] tracking-wider">
                          <tr>
                            <th className="px-4 py-3">User</th>
                            <th className="px-4 py-3">Provider</th>
                            <th className="px-4 py-3">Signup Date</th>
                            <th className="px-4 py-3">Resumes</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3 text-right">Manual Unlock</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-800/80">
                          {filteredUsers.length === 0 ? (
                            <tr>
                              <td colSpan={6} className="px-4 py-8 text-center text-neutral-500">
                                No matching users found.
                              </td>
                            </tr>
                          ) : (
                            filteredUsers.map((u) => (
                              <tr key={u.id} className="hover:bg-white/[0.02]">
                                <td className="px-4 py-3">
                                  <div className="font-bold text-white">{u.full_name}</div>
                                  <div className="text-neutral-400">{u.email}</div>
                                </td>
                                <td className="px-4 py-3 text-neutral-300">{u.provider}</td>
                                <td className="px-4 py-3 text-neutral-400">
                                  {u.created_at ? new Date(u.created_at).toLocaleDateString() : '—'}
                                </td>
                                <td className="px-4 py-3 font-semibold text-white">{u.resumes_count}</td>
                                <td className="px-4 py-3">
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                      u.is_pro
                                        ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white'
                                        : 'bg-neutral-800 text-neutral-300'
                                    }`}
                                  >
                                    {u.is_pro ? 'Pro' : 'Free'}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-right">
                                  <button
                                    type="button"
                                    onClick={() => handleToggleUserPro(u)}
                                    className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${
                                      u.is_pro
                                        ? 'border border-rose-500/40 text-rose-400 hover:bg-rose-950/40'
                                        : 'bg-orange-600 hover:bg-orange-500 text-white'
                                    }`}
                                  >
                                    {u.is_pro ? 'Revoke Pro' : 'Grant Pro'}
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 3. CV TEMPLATES MANAGEMENT */}
                {activeTab === 'templates' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="relative flex-1 max-w-sm">
                        <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={tplSearch}
                          onChange={(e) => setTplSearch(e.target.value)}
                          placeholder="Search templates..."
                          className="w-full pl-9 pr-3 py-2 rounded-xl text-xs bg-[#1a1411]/85 backdrop-blur-md border border-neutral-800 text-white focus:outline-none focus:border-orange-500"
                        />
                      </div>
                      <span className="text-xs text-neutral-400">{mergedTemplates.length} templates</span>
                    </div>

                    <div className="rounded-2xl bg-[#1a1411]/85 backdrop-blur-md border border-neutral-800 overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-neutral-800 text-neutral-400 uppercase text-[10px] tracking-wider">
                          <tr>
                            <th className="px-4 py-3">Order</th>
                            <th className="px-4 py-3">Template</th>
                            <th className="px-4 py-3">Category</th>
                            <th className="px-4 py-3">Plan</th>
                            <th className="px-4 py-3">Price (₹)</th>
                            <th className="px-4 py-3 text-right">Visible</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-800/80">
                          {mergedTemplates.map((tpl) => (
                            <tr key={tpl.id} className="hover:bg-white/[0.02]">
                              <td className="px-4 py-2.5 w-20">
                                <input
                                  type="number"
                                  value={tpl.sortOrder}
                                  onChange={(e) =>
                                    handleSaveTemplatePatch(tpl, { sort_order: Number(e.target.value) })
                                  }
                                  className="w-14 px-2 py-1 rounded-lg bg-[#09090b] border border-neutral-800 text-white text-xs"
                                />
                              </td>
                              <td className="px-4 py-2.5">
                                <div className="font-bold text-white">{tpl.name}</div>
                                <div className="text-[11px] text-neutral-500">{tpl.tagline}</div>
                              </td>
                              <td className="px-4 py-2.5 uppercase text-[10px] font-bold text-neutral-400">
                                {tpl.category}
                              </td>
                              <td className="px-4 py-2.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleSaveTemplatePatch(tpl, { is_premium: !tpl.effectivePremium })
                                  }
                                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer ${
                                    tpl.effectivePremium
                                      ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white'
                                      : 'bg-neutral-800 text-neutral-300'
                                  }`}
                                >
                                  {tpl.effectivePremium ? 'Paid' : 'Free'}
                                </button>
                              </td>
                              <td className="px-4 py-2.5 w-24">
                                <input
                                  type="number"
                                  value={tpl.effectivePrice}
                                  disabled={!tpl.effectivePremium}
                                  onChange={(e) =>
                                    handleSaveTemplatePatch(tpl, { price: Number(e.target.value) || 30 })
                                  }
                                  className="w-16 px-2 py-1 rounded-lg bg-[#09090b] border border-neutral-800 text-white text-xs disabled:opacity-40"
                                />
                              </td>
                              <td className="px-4 py-2.5 text-right">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleSaveTemplatePatch(tpl, { visible: !tpl.effectiveVisible })
                                  }
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                                    tpl.effectiveVisible
                                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                                      : 'bg-neutral-800 text-neutral-400'
                                  }`}
                                >
                                  {tpl.effectiveVisible ? 'Enabled' : 'Hidden'}
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 4. PAYMENT HISTORY (RAZORPAY) */}
                {activeTab === 'payments' && (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex flex-1 gap-2 max-w-lg">
                        <div className="relative flex-1">
                          <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={paySearch}
                            onChange={(e) => setPaySearch(e.target.value)}
                            placeholder="Search by Email or Payment ID (pay_...)..."
                            className="w-full pl-9 pr-3 py-2 rounded-xl text-xs bg-[#1a1411]/85 backdrop-blur-md border border-neutral-800 text-white focus:outline-none focus:border-orange-500"
                          />
                        </div>
                        <select
                          value={payStatusFilter}
                          onChange={(e) => setPayStatusFilter(e.target.value)}
                          className="px-3 py-2 rounded-xl text-xs bg-[#1a1411]/85 backdrop-blur-md border border-neutral-800 text-white"
                        >
                          <option value="all">All Status</option>
                          <option value="Success">Success</option>
                          <option value="Pending">Pending</option>
                          <option value="Failed">Failed</option>
                        </select>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          exportPaymentsCsv(filteredPayments);
                          onNotify?.('Exported payments CSV!');
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-orange-600 to-amber-500 text-white shadow cursor-pointer self-start sm:self-auto"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Export CSV</span>
                      </button>
                    </div>

                    <div className="rounded-2xl bg-[#1a1411]/85 backdrop-blur-md border border-neutral-800 overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-neutral-800 text-neutral-400 uppercase text-[10px] tracking-wider">
                          <tr>
                            <th className="px-4 py-3">Payment ID</th>
                            <th className="px-4 py-3">Order ID</th>
                            <th className="px-4 py-3">User Email</th>
                            <th className="px-4 py-3">Template / Plan</th>
                            <th className="px-4 py-3">Amount</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3">Date / Time</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-800/80">
                          {filteredPayments.map((p) => (
                            <tr key={p.id} className="hover:bg-white/[0.02]">
                              <td className="px-4 py-3 font-mono text-[11px] text-white">{p.payment_id}</td>
                              <td className="px-4 py-3 font-mono text-[11px] text-neutral-400">{p.order_id || '—'}</td>
                              <td className="px-4 py-3 text-neutral-200">{p.user_email}</td>
                              <td className="px-4 py-3 text-neutral-300">{p.template_id}</td>
                              <td className="px-4 py-3 font-bold text-orange-400">₹{p.amount}</td>
                              <td className="px-4 py-3">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    p.status === 'Success'
                                      ? 'bg-emerald-500/15 text-emerald-400'
                                      : p.status === 'Pending'
                                      ? 'bg-amber-500/15 text-amber-400'
                                      : 'bg-rose-500/15 text-rose-400'
                                  }`}
                                >
                                  {p.status}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-neutral-400">
                                {p.created_at ? new Date(p.created_at).toLocaleString() : '—'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 5. FAQS MANAGEMENT */}
                {activeTab === 'faqs' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-neutral-400">
                        Manage live FAQs displayed on the public CVSetu FAQ page.
                      </p>
                      <button
                        type="button"
                        onClick={() => openFaqEditor(null)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-orange-600 to-amber-500 text-white shadow cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add FAQ</span>
                      </button>
                    </div>

                    <div className="space-y-3">
                      {faqs.map((faq) => (
                        <div
                          key={faq.id}
                          className="p-4 rounded-2xl bg-[#1a1411]/85 backdrop-blur-md border border-neutral-800 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                        >
                          <div className="space-y-1 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 rounded bg-neutral-800 text-[10px] font-mono text-neutral-300">
                                #{faq.sort_order ?? 0}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  faq.published !== false
                                    ? 'bg-emerald-500/15 text-emerald-400'
                                    : 'bg-neutral-800 text-neutral-400'
                                }`}
                              >
                                {faq.published !== false ? 'Published' : 'Draft'}
                              </span>
                            </div>
                            <h3 className="font-display font-bold text-sm text-white">{faq.question}</h3>
                            <p className="text-xs text-neutral-400 leading-relaxed">{faq.answer}</p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                updateFaq(faq.id, { published: faq.published === false }).then(() => {
                                  onNotify?.('Updated FAQ status');
                                  loadAllAdminData();
                                })
                              }
                              className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border border-neutral-800 hover:border-orange-500 text-neutral-300 cursor-pointer"
                            >
                              {faq.published !== false ? 'Unpublish' : 'Publish'}
                            </button>
                            <button
                              type="button"
                              onClick={() => openFaqEditor(faq)}
                              className="p-2 rounded-lg border border-neutral-800 hover:border-orange-500 text-neutral-300 cursor-pointer"
                              aria-label="Edit FAQ"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRequestDeleteFaq(faq)}
                              className="p-2 rounded-lg border border-neutral-800 hover:border-rose-500 text-rose-400 cursor-pointer"
                              aria-label="Delete FAQ"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 6. SETTINGS & QUICK CONTROLS */}
                {activeTab === 'settings' && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="p-6 rounded-2xl bg-[#1a1411]/85 backdrop-blur-md border border-neutral-800 space-y-5">
                      <h2 className="font-display font-bold text-base text-white">Pricing &amp; Site Controls</h2>

                      <div>
                        <label className="block text-xs font-semibold text-neutral-400 mb-1.5">
                          Global Default Unlock Price (₹)
                        </label>
                        <input
                          type="number"
                          value={adminSettings.default_unlock_price}
                          onChange={(e) =>
                            setAdminSettings((prev) => ({
                              ...prev,
                              default_unlock_price: Number(e.target.value) || 30,
                            }))
                          }
                          className="w-full px-3 py-2.5 rounded-xl text-sm bg-[#09090b] border border-neutral-800 text-white focus:outline-none focus:border-orange-500"
                        />
                      </div>

                      <div className="p-4 rounded-xl bg-[#09090b] border border-neutral-800 flex items-center justify-between gap-4">
                        <div>
                          <div className="text-xs font-bold text-white">Maintenance Mode</div>
                          <div className="text-[11px] text-neutral-400 mt-0.5">
                            Shows a maintenance notice to public visitors while keeping /sanketadmin accessible.
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleSaveGlobalSettings({
                              ...adminSettings,
                              maintenance_mode: !adminSettings.maintenance_mode,
                            })
                          }
                          className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                            adminSettings.maintenance_mode
                              ? 'bg-amber-500 text-black'
                              : 'bg-neutral-800 text-neutral-300'
                          }`}
                        >
                          {adminSettings.maintenance_mode ? 'Enabled' : 'Disabled'}
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSaveGlobalSettings(adminSettings)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-orange-600 to-amber-500 text-white shadow cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                        <span>Save Settings</span>
                      </button>
                    </div>

                    {/* Promo / Coupon Code Manager */}
                    <div className="p-6 rounded-2xl bg-[#1a1411]/85 backdrop-blur-md border border-neutral-800 space-y-4">
                      <h2 className="font-display font-bold text-base text-white flex items-center gap-2">
                        <Tag className="w-4 h-4 text-orange-400" />
                        <span>Promo / Coupon Codes</span>
                      </h2>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newPromo.code}
                          onChange={(e) => setNewPromo((p) => ({ ...p, code: e.target.value.toUpperCase() }))}
                          placeholder="CODE (e.g. LAUNCH50)"
                          className="flex-1 px-3 py-2 rounded-xl text-xs bg-[#09090b] border border-neutral-800 text-white uppercase"
                        />
                        <input
                          type="number"
                          value={newPromo.discount}
                          onChange={(e) => setNewPromo((p) => ({ ...p, discount: Number(e.target.value) || 0 }))}
                          placeholder="%"
                          className="w-20 px-3 py-2 rounded-xl text-xs bg-[#09090b] border border-neutral-800 text-white"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!newPromo.code.trim()) return;
                            const next = {
                              ...adminSettings,
                              promo_codes: [
                                ...(adminSettings.promo_codes || []),
                                { code: newPromo.code.trim(), discount: newPromo.discount, active: true },
                              ],
                            };
                            setNewPromo({ code: '', discount: 20 });
                            handleSaveGlobalSettings(next);
                          }}
                          className="px-3.5 py-2 rounded-xl text-xs font-bold bg-orange-600 hover:bg-orange-500 text-white cursor-pointer"
                        >
                          Add
                        </button>
                      </div>

                      <div className="space-y-2">
                        {(adminSettings.promo_codes || []).map((pc, idx) => (
                          <div
                            key={`${pc.code}-${idx}`}
                            className="p-3 rounded-xl bg-[#09090b] border border-neutral-800 flex items-center justify-between gap-2 text-xs"
                          >
                            <div>
                              <span className="font-mono font-bold text-white">{pc.code}</span>
                              <span className="ml-2 text-orange-400 font-semibold">{pc.discount}% OFF</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  const nextCodes = adminSettings.promo_codes.map((c, i) =>
                                    i === idx ? { ...c, active: !c.active } : c
                                  );
                                  handleSaveGlobalSettings({ ...adminSettings, promo_codes: nextCodes });
                                }}
                                className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer ${
                                  pc.active ? 'bg-emerald-500/15 text-emerald-400' : 'bg-neutral-800 text-neutral-400'
                                }`}
                              >
                                {pc.active ? 'Active' : 'Paused'}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const nextCodes = adminSettings.promo_codes.filter((_, i) => i !== idx);
                                  handleSaveGlobalSettings({ ...adminSettings, promo_codes: nextCodes });
                                }}
                                className="p-1.5 text-rose-400 hover:bg-rose-950/40 rounded-lg cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </main>
      </div>

      {/* Add / Edit FAQ Modal */}
      <AnimatePresence>
        {faqModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
            onClick={() => setFaqModalOpen(false)}
          >
            <motion.form
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSaveFaq}
              className="w-full max-w-md rounded-2xl bg-[#1a1411]/85 backdrop-blur-md border border-orange-500/30 p-6 space-y-4 shadow-2xl"
            >
              <h3 className="font-display font-bold text-base text-white">
                {editingFaq ? 'Edit FAQ' : 'Create New FAQ'}
              </h3>
              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1">Question</label>
                <input
                  type="text"
                  value={faqForm.question}
                  onChange={(e) => setFaqForm((f) => ({ ...f, question: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl text-sm bg-[#09090b] border border-neutral-800 text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1">Answer</label>
                <textarea
                  rows={4}
                  value={faqForm.answer}
                  onChange={(e) => setFaqForm((f) => ({ ...f, answer: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl text-sm bg-[#09090b] border border-neutral-800 text-white"
                />
              </div>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 mb-1">Order</label>
                  <input
                    type="number"
                    value={faqForm.sort_order}
                    onChange={(e) => setFaqForm((f) => ({ ...f, sort_order: Number(e.target.value) || 0 }))}
                    className="w-24 px-3 py-1.5 rounded-xl text-sm bg-[#09090b] border border-neutral-800 text-white"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs font-semibold text-neutral-200 cursor-pointer pt-4">
                  <input
                    type="checkbox"
                    checked={faqForm.published}
                    onChange={(e) => setFaqForm((f) => ({ ...f, published: e.target.checked }))}
                    className="accent-orange-500"
                  />
                  Published
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setFaqModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold border border-neutral-800 text-neutral-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-orange-600 to-amber-500 text-white cursor-pointer"
                >
                  Save FAQ
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {confirmState && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
            onClick={() => setConfirmState(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl bg-[#1a1411]/85 backdrop-blur-md border border-rose-500/30 p-6 space-y-4 shadow-2xl"
            >
              <div className="flex items-center gap-2 text-rose-400">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="font-display font-bold text-base text-white">{confirmState.title}</h3>
              </div>
              <p className="text-xs text-neutral-400 leading-relaxed">{confirmState.message}</p>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmState(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold border border-neutral-800 text-neutral-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const fn = confirmState.onConfirm;
                    setConfirmState(null);
                    await fn?.();
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white cursor-pointer"
                >
                  {confirmState.confirmLabel}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
