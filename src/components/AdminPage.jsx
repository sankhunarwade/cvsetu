import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Check,
  ChevronDown,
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
  Save,
  Search,
  Settings,
  ShieldAlert,
  SlidersHorizontal,
  Tag,
  Trash2,
  Upload,
  User,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { SAMPLE_RESUME, TEMPLATES } from '../data/resumeData';
import ResumeRenderer from '../templates/ResumeRenderer';
import { useScrollLock } from '../utils/useScrollLock';
import {
  createCustomTemplate,
  createFaq,
  DEFAULT_ADMIN_SETTINGS,
  deleteAdminUser,
  deleteFaq,
  exportPaymentsCsv,
  fetchAdminSettings,
  fetchAdminUsersAndStats,
  fetchFaqs,
  fetchTemplateOverrides,
  getAdminEmailLabel,
  getCustomTemplates,
  isAdminUser,
  saveAdminSettings,
  saveTemplateOverride,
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

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatDateDDMMMYYYY(dateInput) {
  if (!dateInput) return '—';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '—';
  const dd = String(d.getDate()).padStart(2, '0');
  const mmm = MONTHS_SHORT[d.getMonth()];
  const yyyy = d.getFullYear();
  return `${dd}-${mmm}-${yyyy}`;
}

export default function AdminPage({ onNotify }) {
  const {
    user,
    profile,
    authLoading,
    signInAsAdmin,
    signOut,
    updateProfile,
    changePassword,
  } = useAuth();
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
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPwd, setLoginPwd] = useState('');
  const [showLoginPwd, setShowLoginPwd] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Layout & Active Module (persisted across page refresh)
  const VALID_ADMIN_TABS = ['dashboard', 'users', 'templates', 'payments', 'faqs', 'settings', 'profile'];
  const [activeTab, setActiveTab] = useState(() => {
    const saved = sessionStorage.getItem('cvsetu_admin_active_tab');
    return VALID_ADMIN_TABS.includes(saved) ? saved : 'dashboard';
  });
  const [prevTab, setPrevTab] = useState(() => {
    const saved = sessionStorage.getItem('cvsetu_admin_prev_tab');
    return VALID_ADMIN_TABS.includes(saved) && saved !== 'profile' ? saved : 'dashboard';
  });
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    () => sessionStorage.getItem('cvsetu_admin_sidebar_collapsed') === '1'
  );
  const [sidebarTooltip, setSidebarTooltip] = useState(null);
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
  const [userFilterOpen, setUserFilterOpen] = useState(false);
  const [userProviderFilter, setUserProviderFilter] = useState('all'); // 'all' | 'Direct Signup' | 'Google'
  const [selectedMemberId, setSelectedMemberId] = useState(
    () => sessionStorage.getItem('cvsetu_admin_selected_member') || null
  );
  const [tplSearch, setTplSearch] = useState('');
  const [tplFilterOpen, setTplFilterOpen] = useState(false);
  const [tplPlanFilter, setTplPlanFilter] = useState('all'); // 'all' | 'free' | 'paid'
  const [tplCategoryFilter, setTplCategoryFilter] = useState('all'); // 'all' | 'ats' | 'non-ats' | 'creative' | 'photo'
  const [orderDrafts, setOrderDrafts] = useState({});
  const [priceDrafts, setPriceDrafts] = useState({});
  const [paySearch, setPaySearch] = useState('');
  const [payStatusFilter, setPayStatusFilter] = useState('all');
  const [payStatusMenuOpen, setPayStatusMenuOpen] = useState(false);

  // FAQ Modal / Form
  const [faqModalOpen, setFaqModalOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState(null);
  const [faqForm, setFaqForm] = useState({ question: '', answer: '', sort_order: 1, published: true });

  // Promo Code input
  const [newPromo, setNewPromo] = useState({ code: '', discount: 20 });

  // Confirmation Dialog (FAQ delete or Pro access revoke)
  const [confirmState, setConfirmState] = useState(null);

  // Template Preview & Add Template Modal
  const [customTemplates, setCustomTemplates] = useState(() => getCustomTemplates());
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [addTplModalOpen, setAddTplModalOpen] = useState(false);
  const [addTplForm, setAddTplForm] = useState({
    name: '',
    tagline: '',
    category: 'ats',
    layoutStyle: 'single',
    baseTemplateId: 'minimalist-ats',
    fontFamily: 'Inter',
    defaultAccent: '#ea580c',
    isPremium: false,
    price: 30,
    enabled: true,
    customHtml: '',
    previewImage: '',
    fileName: '',
  });
  const [addTplError, setAddTplError] = useState('');
  const [addTplBusy, setAddTplBusy] = useState(false);

  // Admin Profile state
  const [adminName, setAdminName] = useState(null);
  const [savingAdminProfile, setSavingAdminProfile] = useState(false);
  const [adminCurrentPwd, setAdminCurrentPwd] = useState('');
  const [adminNewPwd, setAdminNewPwd] = useState('');
  const [adminConfirmPwd, setAdminConfirmPwd] = useState('');
  const [showAdminCurrentPwd, setShowAdminCurrentPwd] = useState(false);
  const [showAdminNewPwd, setShowAdminNewPwd] = useState(false);
  const [showAdminConfirmPwd, setShowAdminConfirmPwd] = useState(false);
  const [savingAdminPwd, setSavingAdminPwd] = useState(false);
  const [adminProfileError, setAdminProfileError] = useState('');
  const [adminProfileMsg, setAdminProfileMsg] = useState('');

  const savedAdminName =
    profile?.full_name || user?.user_metadata?.full_name || user?.user_metadata?.name || 'CVSetu Admin';
  const resolvedAdminName = adminName ?? savedAdminName;
  const hasAdminProfileChanges = resolvedAdminName.trim() !== savedAdminName.trim();
  const hasAdminPasswordInput = Boolean(adminCurrentPwd || adminNewPwd || adminConfirmPwd);

  useScrollLock(
    mobileNavOpen ||
    faqModalOpen ||
    Boolean(confirmState) ||
    Boolean(previewTemplate) ||
    addTplModalOpen ||
    tplFilterOpen ||
    userFilterOpen ||
    payStatusMenuOpen
  );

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
    const emailClean = loginEmail.trim();
    if (!emailClean) {
      setLoginError('Please enter your admin email.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailClean)) {
      setLoginError('Please enter a valid email address.');
      return;
    }
    if (!loginPwd) {
      setLoginError('Please enter your admin password.');
      return;
    }
    if (loginPwd.length < 6) {
      setLoginError('Password must be at least 6 characters.');
      return;
    }
    setLoginBusy(true);
    try {
      if (emailClean.toLowerCase() !== getAdminEmailLabel()) {
        setLoginError(`Access restricted to ${getAdminEmailLabel()} only.`);
        setLoginBusy(false);
        return;
      }

      const res = await signInAsAdmin(emailClean, loginPwd);
      if (!isAdminUser(res?.user)) {
        setLoginError(`Access restricted to ${getAdminEmailLabel()} (super_admin role required).`);
      } else {
        onNotify?.('Signed in to CVSetu Super Admin');
      }
    } catch (err) {
      setLoginError(err.message || 'Invalid admin credentials.');
    } finally {
      setLoginBusy(false);
    }
  };

  useEffect(() => {
    sessionStorage.setItem('cvsetu_admin_active_tab', activeTab);
  }, [activeTab]);

  useEffect(() => {
    sessionStorage.setItem('cvsetu_admin_prev_tab', prevTab);
  }, [prevTab]);

  useEffect(() => {
    sessionStorage.setItem('cvsetu_admin_sidebar_collapsed', sidebarCollapsed ? '1' : '0');
  }, [sidebarCollapsed]);

  useEffect(() => {
    if (selectedMemberId) {
      sessionStorage.setItem('cvsetu_admin_selected_member', selectedMemberId);
    } else {
      sessionStorage.removeItem('cvsetu_admin_selected_member');
    }
  }, [selectedMemberId]);

  const handleLogout = async () => {
    setMobileNavOpen(false);
    setLoginEmail('');
    setLoginPwd('');
    setLoginError('');
    setSelectedMemberId(null);
    sessionStorage.removeItem('cvsetu_admin_active_tab');
    sessionStorage.removeItem('cvsetu_admin_prev_tab');
    sessionStorage.removeItem('cvsetu_admin_selected_member');
    await signOut();
    onNotify?.('Signed out of Admin Console', 'info');
    navigate('/sanketadmin', { replace: true });
  };

  const showSidebarTooltip = (e, label) => {
    if (!sidebarCollapsed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setSidebarTooltip({ label, top: rect.top + rect.height / 2 });
  };

  const handleTabChange = (tabId) => {
    if (tabId === 'profile' && activeTab !== 'profile') {
      setPrevTab(activeTab);
    }
    setActiveTab(tabId);
    setMobileNavOpen(false);
    setSelectedMemberId(null);
    setAdminProfileError('');
    setAdminProfileMsg('');
    if (tabId !== 'profile') {
      setCustomTemplates(getCustomTemplates());
      loadAllAdminData();
    }
  };

  const handleTemplateFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAddTplError('');
    const lower = file.name.toLowerCase();
    const reader = new FileReader();

    if (lower.endsWith('.html') || lower.endsWith('.htm')) {
      reader.onload = () => {
        setAddTplForm((p) => ({
          ...p,
          customHtml: String(reader.result || ''),
          previewImage: '',
          fileName: file.name,
          name: p.name || file.name.replace(/\.(html|htm)$/i, ''),
        }));
      };
      reader.readAsText(file);
    } else if (lower.endsWith('.json')) {
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || '{}'));
          setAddTplForm((p) => ({
            ...p,
            name: parsed.name || p.name,
            tagline: parsed.tagline || p.tagline,
            category: parsed.category || p.category,
            layoutStyle: parsed.layoutStyle || p.layoutStyle,
            fontFamily: parsed.fontFamily || p.fontFamily,
            defaultAccent: parsed.defaultAccent || p.defaultAccent,
            isPremium: parsed.isPremium !== undefined ? Boolean(parsed.isPremium) : p.isPremium,
            price: parsed.price !== undefined ? Number(parsed.price) : p.price,
            customHtml: parsed.customHtml || '',
            previewImage: '',
            fileName: file.name,
          }));
        } catch {
          setAddTplError('Invalid JSON template file.');
        }
      };
      reader.readAsText(file);
    } else if (file.type.startsWith('image/')) {
      reader.onload = () => {
        setAddTplForm((p) => ({
          ...p,
          previewImage: String(reader.result || ''),
          customHtml: '',
          fileName: file.name,
          name: p.name || file.name.replace(/\.[^.]+$/, ''),
        }));
      };
      reader.readAsDataURL(file);
    } else {
      setAddTplError('Please upload an .html, .json, or image (.png, .jpg, .svg) template file.');
    }
    e.target.value = '';
  };

  const handleCreateCustomTemplate = async (e) => {
    e.preventDefault();
    setAddTplError('');
    if (!addTplForm.name.trim()) {
      setAddTplError('Please enter a template name.');
      return;
    }
    setAddTplBusy(true);
    try {
      const created = await createCustomTemplate(addTplForm);
      setCustomTemplates((prev) => [...prev, created]);
      setAddTplModalOpen(false);
      setAddTplForm({
        name: '',
        tagline: '',
        category: 'ats',
        layoutStyle: 'single',
        baseTemplateId: 'minimalist-ats',
        fontFamily: 'Inter',
        defaultAccent: '#ea580c',
        isPremium: false,
        price: 30,
        enabled: true,
        customHtml: '',
        previewImage: '',
        fileName: '',
      });
      onNotify?.(`Template "${created.name}" added!`);
    } catch (err) {
      setAddTplError(err.message || 'Failed to add template.');
    } finally {
      setAddTplBusy(false);
    }
  };

  const handleSaveAdminProfile = async (e) => {
    e.preventDefault();
    setAdminProfileError('');
    setAdminProfileMsg('');
    const trimmedName = resolvedAdminName.trim();
    if (!trimmedName) {
      setAdminProfileError('Admin name cannot be empty.');
      return;
    }
    setSavingAdminProfile(true);
    try {
      await updateProfile({
        fullName: trimmedName,
        email: user.email,
        avatarUrl: '',
      });
      setAdminProfileMsg('Admin profile updated successfully!');
      onNotify?.('Admin profile updated!');
    } catch (err) {
      setAdminProfileError(err.message || 'Failed to update admin profile.');
    } finally {
      setSavingAdminProfile(false);
    }
  };

  const handleChangeAdminPassword = async (e) => {
    e.preventDefault();
    setAdminProfileError('');
    setAdminProfileMsg('');
    if (!adminCurrentPwd) {
      setAdminProfileError('Please enter your current password.');
      return;
    }
    if (adminNewPwd.length < 8 || !/^(?=.*[a-zA-Z])(?=.*\d).+$/.test(adminNewPwd)) {
      setAdminProfileError('New password must be at least 8 characters and include a letter and a number.');
      return;
    }
    if (adminNewPwd === adminCurrentPwd) {
      setAdminProfileError('New password must be different from your current password.');
      return;
    }
    if (adminNewPwd !== adminConfirmPwd) {
      setAdminProfileError('New passwords do not match.');
      return;
    }
    setSavingAdminPwd(true);
    try {
      await changePassword(adminCurrentPwd, adminNewPwd);
      setAdminCurrentPwd('');
      setAdminNewPwd('');
      setAdminConfirmPwd('');
      setAdminProfileMsg('Admin password updated successfully!');
      onNotify?.('Admin password updated!');
    } catch (err) {
      setAdminProfileError(err.message || 'Failed to update password.');
    } finally {
      setSavingAdminPwd(false);
    }
  };

  // Filtered Lists
  const selectedMember = useMemo(
    () => stats.users.find((u) => u.id === selectedMemberId) || null,
    [stats.users, selectedMemberId]
  );

  const filteredUsers = useMemo(() => {
    return stats.users.filter((u) => {
      const matchesQuery =
        !userSearch.trim() ||
        u.full_name.toLowerCase().includes(userSearch.toLowerCase()) ||
        u.email.toLowerCase().includes(userSearch.toLowerCase());
      const matchesProvider =
        userProviderFilter === 'all' || u.provider === userProviderFilter;
      return matchesQuery && matchesProvider;
    });
  }, [stats.users, userSearch, userProviderFilter]);

  const activeTplFilterCount =
    (tplPlanFilter !== 'all' ? 1 : 0) + (tplCategoryFilter !== 'all' ? 1 : 0);

  const allOrderedTemplates = useMemo(() => {
    const mapped = [...TEMPLATES, ...customTemplates].map((t, idx) => {
      const ov = tplOverrides[t.id] || {};
      const rawOrder = ov.sort_order;
      const safeOrder =
        typeof rawOrder === 'number' && Number.isFinite(rawOrder) && rawOrder >= 1
          ? rawOrder
          : idx + 1;
      return {
        ...t,
        effectivePremium: ov.is_premium !== undefined ? ov.is_premium : Boolean(t.isPremium),
        effectivePrice: ov.price !== undefined ? ov.price : t.price || adminSettings.default_unlock_price || 30,
        effectiveVisible: ov.visible !== undefined ? ov.visible : t.enabled !== false,
        rawSortOrder: safeOrder,
        originalIndex: idx,
      };
    });
    mapped.sort((a, b) => a.rawSortOrder - b.rawSortOrder || a.originalIndex - b.originalIndex);
    return mapped.map((t, idx) => ({
      ...t,
      sortOrder: idx + 1,
    }));
  }, [customTemplates, tplOverrides, adminSettings.default_unlock_price]);

  const mergedTemplates = useMemo(() => {
    return allOrderedTemplates.filter((t) => {
      const matchesSearch =
        !tplSearch.trim() ||
        t.name.toLowerCase().includes(tplSearch.toLowerCase()) ||
        t.category.toLowerCase().includes(tplSearch.toLowerCase());
      const matchesPlan =
        tplPlanFilter === 'all' ||
        (tplPlanFilter === 'paid' ? t.effectivePremium : !t.effectivePremium);
      const matchesCategory =
        tplCategoryFilter === 'all' ||
        (tplCategoryFilter === 'ats' && t.category === 'ats' && !t.isNonAts) ||
        (tplCategoryFilter === 'non-ats' && (t.isNonAts || t.category === 'non-ats')) ||
        (tplCategoryFilter === 'creative' && t.category === 'creative') ||
        (tplCategoryFilter === 'photo' && (t.category === 'photo' || t.supportsPhoto));
      return matchesSearch && matchesPlan && matchesCategory;
    });
  }, [allOrderedTemplates, tplSearch, tplPlanFilter, tplCategoryFilter]);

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
  const handleDeleteMember = (u) => {
    setConfirmState({
      title: 'Delete Member?',
      message: `Permanently delete ${u.full_name || u.email} (${u.email}) and their saved resumes? This cannot be undone.`,
      confirmLabel: 'Delete Member',
      onConfirm: async () => {
        try {
          await deleteAdminUser(u.id);
          if (selectedMemberId === u.id) {
            setSelectedMemberId(null);
          }
          onNotify?.(`Deleted ${u.email}`, 'info');
          await loadAllAdminData();
        } catch (err) {
          onNotify?.(err.message || 'Failed to delete member', 'info');
        }
      },
    });
  };

  const handleSaveTemplatePatch = async (tpl, patch) => {
    try {
      const saved = await saveTemplateOverride(tpl.id, patch);
      setTplOverrides((prev) => ({ ...prev, [tpl.id]: saved }));
      if ('visible' in patch) {
        onNotify?.(
          `${tpl.name} has been ${patch.visible ? 'enabled' : 'disabled'}`,
          patch.visible ? 'success' : 'info'
        );
      } else {
        onNotify?.(`Updated ${tpl.name}`);
      }
    } catch (err) {
      onNotify?.(err.message || 'Failed to update template', 'info');
    }
  };

  const handleReorderTemplate = async (tpl, rawValue) => {
    setOrderDrafts((prev) => {
      const next = { ...prev };
      delete next[tpl.id];
      return next;
    });
    const parsed = Number.parseInt(String(rawValue), 10);
    if (!Number.isFinite(parsed)) return;

    const total = allOrderedTemplates.length;
    const clampedTarget = Math.max(1, Math.min(total, parsed));
    if (clampedTarget === tpl.sortOrder) return;

    const list = [...allOrderedTemplates];
    const currentIdx = list.findIndex((item) => item.id === tpl.id);
    if (currentIdx === -1) return;

    const [moved] = list.splice(currentIdx, 1);
    list.splice(clampedTarget - 1, 0, moved);

    try {
      const changed = list.filter((item, idx) => item.sortOrder !== idx + 1 || item.id === tpl.id);
      const savedEntries = await Promise.all(
        changed.map((item) => {
          const newOrder = list.findIndex((x) => x.id === item.id) + 1;
          return saveTemplateOverride(item.id, { sort_order: newOrder }).then((saved) => [item.id, saved]);
        })
      );
      setTplOverrides((prev) => {
        const next = { ...prev };
        savedEntries.forEach(([id, saved]) => {
          next[id] = saved;
        });
        return next;
      });
      onNotify?.(`Moved "${tpl.name}" to position #${clampedTarget}`);
    } catch (err) {
      onNotify?.(err.message || 'Failed to reorder template', 'info');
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
      <div className="min-h-screen bg-[#07130e] bg-admin-surface text-white flex flex-col items-center justify-center gap-3">
        <img src="/loader-logo.png" alt="CVSetu" className="w-12 h-12 object-contain animate-pulse" />
        <p className="px-3.5 py-1.5 rounded-full bg-[#09130f]/75 backdrop-blur-md border border-white/10 text-xs font-semibold text-neutral-100 tracking-wide">
          Verifying admin session...
        </p>
      </div>
    );
  }

  // Admin Login Gate (No hardcoded password)
  if (!user) {
    return (
      <div className="dark min-h-screen bg-[#07130e] bg-admin-surface text-white flex items-center justify-center p-4 relative overflow-hidden">
        {/* Animated Lime & Teal Background Orbs */}
        <motion.div
          animate={{ scale: [1, 1.12, 1], opacity: [0.35, 0.55, 0.35] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-lime-400/25 blur-3xl"
        />
        <motion.div
          animate={{ scale: [1, 1.18, 1], opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          className="pointer-events-none absolute -bottom-24 right-1/4 w-96 h-96 rounded-full bg-teal-500/25 blur-3xl"
        />

        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 w-full max-w-md rounded-2xl bg-[#1a1411]/90 backdrop-blur-xl border border-orange-500/30 shadow-2xl shadow-black/60 overflow-hidden"
        >
          <div className="h-1 w-full bg-gradient-to-r from-orange-600 via-amber-400 to-orange-500" />
          <div className="p-6 sm:p-8 space-y-5">
            <div className="flex flex-col items-center text-center gap-3">
              <motion.div
                whileHover={{ rotate: 6, scale: 1.05 }}
                className="w-16 h-16 rounded-2xl bg-orange-500/15 border border-orange-500/30 flex items-center justify-center shrink-0 shadow-inner"
              >
                <img src="/logo.png" alt="CVSetu" className="w-11 h-11 object-contain" />
              </motion.div>
              <div>
                <h1 className="font-display font-extrabold text-xl text-white">CVSetu Admin Console</h1>
                <p className="text-xs text-neutral-400 mt-0.5">Restricted access — Sign in with admin credentials</p>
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

            <form onSubmit={handleAdminSignIn} noValidate className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1">Admin Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-orange-400/70 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => {
                      setLoginEmail(e.target.value);
                      if (loginError) setLoginError('');
                    }}
                    placeholder="Enter admin email"
                    autoComplete="email"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl text-sm bg-black/45 border border-orange-950/70 text-white placeholder:text-neutral-500 focus:outline-none focus:border-orange-500 transition-colors"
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
                    onChange={(e) => {
                      setLoginPwd(e.target.value);
                      if (loginError) setLoginError('');
                    }}
                    placeholder="Enter admin password"
                    autoComplete="current-password"
                    className="w-full pl-9 pr-9 py-2.5 rounded-xl text-sm bg-black/45 border border-orange-950/70 text-white placeholder:text-neutral-500 focus:outline-none focus:border-orange-500 transition-colors"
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
                {loginBusy ? 'Please wait...' : 'Sign In to Admin'}
              </motion.button>
            </form>
          </div>
        </motion.div>
      </div>
    );
  }

  // Non-Admin Authenticated User Blocked
  if (!authorized) {
    return (
      <div className="min-h-screen bg-[#07130e] bg-admin-surface text-white flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-2xl bg-[#0b1310]/85 backdrop-blur-md border border-rose-500/30 p-7 text-center space-y-4">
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
    <div className="dark min-h-screen bg-[#07130e] bg-admin-surface text-neutral-100 flex relative">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden md:flex flex-col shrink-0 sticky top-0 self-start h-screen z-30 bg-[#09130f]/75 backdrop-blur-xl border-r border-white/10 transition-all duration-200 ${sidebarCollapsed ? 'w-20' : 'w-64'
          }`}
      >
        <div
          className={`h-16 border-b border-white/10 flex items-center transition-all ${sidebarCollapsed ? 'px-2 justify-center' : 'px-4 justify-start'
            }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/logo.png"
              alt="CVSetu"
              className={`object-contain shrink-0 transition-all ${sidebarCollapsed ? 'w-9 h-9' : 'w-8 h-8'
                }`}
            />
            {!sidebarCollapsed && (
              <div className="truncate">
                <span className="font-display font-extrabold text-sm text-white block">CVSetu</span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-orange-400">Admin Console</span>
              </div>
            )}
          </div>
        </div>

        <nav
          onScroll={() => setSidebarTooltip(null)}
          className="relative z-0 flex-1 overflow-y-auto p-3 space-y-1"
        >
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleTabChange(item.id)}
                onMouseEnter={(e) => showSidebarTooltip(e, item.label)}
                onMouseLeave={() => setSidebarTooltip(null)}
                aria-label={item.label}
                className={`relative w-full px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center transition-colors cursor-pointer ${sidebarCollapsed ? 'justify-center' : 'gap-3'
                  } ${active ? 'text-white' : 'text-neutral-400 hover:text-white hover:bg-white/[0.04]'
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

        <div className="p-3 border-t border-orange-950/60">
          <button
            type="button"
            onClick={handleLogout}
            onMouseEnter={(e) => showSidebarTooltip(e, 'Logout')}
            onMouseLeave={() => setSidebarTooltip(null)}
            aria-label="Logout"
            className={`w-full px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-950/40 flex items-center cursor-pointer transition-colors ${sidebarCollapsed ? 'justify-center' : 'gap-3'
              }`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Collapsed Sidebar Hover Tooltip (rendered outside <aside> stacking context) */}
      {sidebarCollapsed && sidebarTooltip && (
        <div
          style={{ top: sidebarTooltip.top }}
          className="hidden md:block fixed left-[88px] -translate-y-1/2 z-50 pointer-events-none px-3 py-1.5 rounded-lg bg-[#09130f]/95 backdrop-blur-md border border-white/15 text-xs font-semibold text-white shadow-xl whitespace-nowrap"
        >
          <span className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rotate-45 bg-[#09130f]/95 border-l border-b border-white/15" />
          <span className="relative z-10">{sidebarTooltip.label}</span>
        </div>
      )}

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
                    onClick={() => handleTabChange(item.id)}
                    className={`w-full px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-3 ${active ? 'bg-gradient-to-r from-orange-600 to-amber-500 text-white' : 'text-neutral-300'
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
        <header className="h-16 px-4 sm:px-6 border-b border-white/10 bg-[#09130f]/70 backdrop-blur-xl flex items-center justify-between gap-3 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="md:hidden p-2 rounded-xl border border-orange-900/50 bg-black/30 text-neutral-200"
              aria-label="Open admin menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setSidebarTooltip(null);
                setSidebarCollapsed((p) => !p);
              }}
              className="hidden md:inline-flex p-2 rounded-xl border border-white/10 bg-black/30 text-neutral-300 hover:text-white hover:border-orange-500/40 cursor-pointer transition-colors shrink-0"
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
            <h1 className="font-display font-bold text-base sm:text-lg text-white">
              {activeTab === 'profile'
                ? 'Admin Profile'
                : activeTab === 'users' && selectedMember
                  ? 'Member Details'
                  : SIDEBAR_ITEMS.find((s) => s.id === activeTab)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            {adminSettings.maintenance_mode && (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                Maintenance ON
              </span>
            )}
            <button
              type="button"
              onClick={() => handleTabChange('profile')}
              aria-label="Admin Profile"
              title="Admin Profile"
              className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all cursor-pointer ${activeTab === 'profile'
                ? 'bg-gradient-to-br from-orange-600 to-amber-500 text-white border-orange-400 shadow-lg shadow-orange-600/30'
                : 'bg-black/40 text-orange-300 border-orange-500/35 hover:border-orange-400 hover:bg-orange-500/15'
                }`}
            >
              <User className="w-4 h-4" />
            </button>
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
                                className={`relative px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${active ? 'text-white' : 'text-neutral-400 hover:text-white'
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
                          <p className="text-xs text-neutral-500">No registered members yet.</p>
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
                                  className={`text-[10px] font-semibold ${p.status === 'Success'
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

                {/* 2. MEMBERS MANAGEMENT */}
                {activeTab === 'users' && (
                  selectedMember ? (
                    <div className="space-y-5 max-w-5xl">
                      <div className="flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setSelectedMemberId(null)}
                          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#09130f]/80 backdrop-blur-md border border-white/15 text-xs font-semibold text-neutral-100 hover:bg-[#09130f] hover:border-orange-500/50 transition-all cursor-pointer shadow-md"
                        >
                          <ArrowLeft className="w-3.5 h-3.5 text-orange-400" />
                          <span>Back to Members</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteMember(selectedMember)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#09130f]/80 border border-rose-500/50 text-rose-300 hover:bg-rose-950/60 cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete Member</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                        {/* Member Identity Card */}
                        <div className="lg:col-span-4 rounded-2xl bg-[#1a1411]/85 backdrop-blur-md border border-neutral-800 p-6 flex flex-col items-center text-center">
                          <div className="w-24 h-24 rounded-full overflow-hidden bg-gradient-to-br from-orange-500/20 to-amber-500/15 border-2 border-orange-500/40 flex items-center justify-center shadow-lg mb-4">
                            {selectedMember.avatar_url ? (
                              <img
                                src={selectedMember.avatar_url}
                                alt={selectedMember.full_name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <User className="w-11 h-11 text-orange-400" />
                            )}
                          </div>
                          <h2 className="font-display font-bold text-base text-white">
                            {selectedMember.full_name}
                          </h2>
                          <p className="text-xs text-neutral-400 mt-1 break-all">{selectedMember.email}</p>
                          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${selectedMember.is_pro
                                ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white'
                                : 'bg-neutral-800 text-neutral-300'
                                }`}
                            >
                              {selectedMember.is_pro ? 'Pro Member' : 'Free Member'}
                            </span>
                            <span
                              className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${selectedMember.provider === 'Google'
                                ? 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                                : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                }`}
                            >
                              {selectedMember.provider === 'Google' ? 'Google Signup' : 'Direct Signup'}
                            </span>
                          </div>
                        </div>

                        {/* Mandatory Member Details */}
                        <div className="lg:col-span-8 space-y-5">
                          <div className="rounded-2xl bg-[#1a1411]/85 backdrop-blur-md border border-neutral-800 p-6 space-y-4">
                            <h3 className="font-display font-bold text-sm text-white">Member Account Details</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                              <div className="p-3 rounded-xl bg-[#09090b] border border-neutral-800/80">
                                <div className="text-[10px] uppercase tracking-wider text-neutral-500 font-semibold">
                                  Member ID
                                </div>
                                <div className="font-mono text-neutral-200 mt-1 truncate">{selectedMember.id}</div>
                              </div>
                              <div className="p-3 rounded-xl bg-[#09090b] border border-neutral-800/80">
                                <div className="text-[10px] uppercase tracking-wider text-neutral-500 font-semibold">
                                  Email Address
                                </div>
                                <div className="text-white font-semibold mt-1 break-all">
                                  {selectedMember.email || '—'}
                                </div>
                              </div>
                              <div className="p-3 rounded-xl bg-[#09090b] border border-neutral-800/80">
                                <div className="text-[10px] uppercase tracking-wider text-neutral-500 font-semibold">
                                  Signup Method
                                </div>
                                <div className="text-white font-semibold mt-1">
                                  {selectedMember.provider === 'Google' ? 'Google OAuth' : 'Direct Signup (Email)'}
                                </div>
                              </div>
                              <div className="p-3 rounded-xl bg-[#09090b] border border-neutral-800/80">
                                <div className="text-[10px] uppercase tracking-wider text-neutral-500 font-semibold">
                                  Resumes Created
                                </div>
                                <div className="text-white font-bold mt-1">{selectedMember.resumes_count}</div>
                              </div>
                              <div className="p-3 rounded-xl bg-[#09090b] border border-neutral-800/80">
                                <div className="text-[10px] uppercase tracking-wider text-neutral-500 font-semibold">
                                  Signup Date &amp; Time
                                </div>
                                <div className="text-neutral-200 mt-1">
                                  {formatDateDDMMMYYYY(selectedMember.created_at)}
                                </div>
                              </div>
                              <div className="p-3 rounded-xl bg-[#09090b] border border-neutral-800/80">
                                <div className="text-[10px] uppercase tracking-wider text-neutral-500 font-semibold">
                                  Last Login
                                </div>
                                <div className="text-neutral-200 mt-1">
                                  {formatDateDDMMMYYYY(selectedMember.last_login_at)}
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Unlocked Templates */}
                          <div className="rounded-2xl bg-[#1a1411]/85 backdrop-blur-md border border-neutral-800 p-6 space-y-3">
                            <h3 className="font-display font-bold text-sm text-white">Unlocked Templates</h3>
                            {selectedMember.unlocked_templates?.length ? (
                              <div className="flex flex-wrap gap-2">
                                {selectedMember.unlocked_templates.map((tid) => (
                                  <span
                                    key={tid}
                                    className="px-2.5 py-1 rounded-lg bg-orange-500/15 border border-orange-500/30 text-xs font-semibold text-orange-300"
                                  >
                                    {TEMPLATES.find((t) => t.id === tid)?.name || tid}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <p className="text-xs text-neutral-500">No Pro templates unlocked yet.</p>
                            )}
                          </div>

                          {/* Member Payments */}
                          <div className="rounded-2xl bg-[#1a1411]/85 backdrop-blur-md border border-neutral-800 p-6 space-y-3">
                            <h3 className="font-display font-bold text-sm text-white">Payment History</h3>
                            {(() => {
                              const memberPayments = stats.payments.filter(
                                (p) => p.user_email?.toLowerCase() === selectedMember.email?.toLowerCase()
                              );
                              if (memberPayments.length === 0) {
                                return <p className="text-xs text-neutral-500">No payments recorded for this member.</p>;
                              }
                              return (
                                <div className="space-y-2">
                                  {memberPayments.map((p) => (
                                    <div
                                      key={p.id}
                                      className="p-3 rounded-xl bg-[#09090b] border border-neutral-800/80 flex items-center justify-between gap-3 text-xs"
                                    >
                                      <div className="min-w-0">
                                        <div className="font-mono text-white truncate">{p.payment_id}</div>
                                        <div className="text-neutral-400 text-[11px]">{p.template_id}</div>
                                      </div>
                                      <div className="text-right shrink-0">
                                        <div className="font-bold text-orange-400">₹{p.amount}</div>
                                        <div className="text-[10px] text-neutral-400">
                                          {p.status} · {new Date(p.created_at).toLocaleDateString()}
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              );
                            })()}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="relative flex-1 max-w-sm">
                          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 z-10 pointer-events-none" />
                          <input
                            type="text"
                            value={userSearch}
                            onChange={(e) => setUserSearch(e.target.value)}
                            placeholder="Search members by name or email..."
                            className="w-full pl-9 pr-8 py-2 rounded-xl text-xs bg-[#1a1411]/85 backdrop-blur-md border border-neutral-800 text-white placeholder:text-neutral-400 focus:outline-none focus:border-orange-500"
                          />
                          {userSearch && (
                            <button
                              type="button"
                              onClick={() => setUserSearch('')}
                              aria-label="Clear search"
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 p-0.5 rounded-full text-neutral-400 hover:text-white hover:bg-white/10 cursor-pointer transition-colors"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        {/* Filter Button & Popover (Signup Method) */}
                        <div className="relative">
                          <button
                            type="button"
                            onClick={() => setUserFilterOpen((p) => !p)}
                            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                              userFilterOpen || userProviderFilter !== 'all'
                                ? 'bg-[#09130f]/90 border-orange-500/60 text-orange-300'
                                : 'bg-[#09130f]/75 backdrop-blur-md border-white/15 text-neutral-100 hover:border-orange-500/40'
                            }`}
                          >
                            <SlidersHorizontal className="w-3.5 h-3.5 text-orange-400" />
                            <span>Filter</span>
                            {userProviderFilter !== 'all' && (
                              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-orange-500 text-white">
                                1
                              </span>
                            )}
                          </button>

                          {userFilterOpen && (
                            <>
                              <div
                                className="fixed inset-0 z-20"
                                onClick={() => setUserFilterOpen(false)}
                              />
                              <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-[#1a1411]/95 backdrop-blur-xl border border-orange-500/30 shadow-2xl p-4 space-y-3 z-30">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-bold text-white">Filter Users</span>
                                  {userProviderFilter !== 'all' && (
                                    <button
                                      type="button"
                                      onClick={() => setUserProviderFilter('all')}
                                      className="text-[11px] font-semibold text-orange-400 hover:text-orange-300 cursor-pointer"
                                    >
                                      Clear
                                    </button>
                                  )}
                                </div>

                                <div className="space-y-1.5">
                                  <span className="block text-[10px] uppercase tracking-wider text-neutral-400 font-semibold">
                                    Signup Method
                                  </span>
                                  <div className="flex flex-wrap gap-1.5">
                                    {[
                                      { id: 'all', label: 'All' },
                                      { id: 'Direct Signup', label: 'Direct Signup' },
                                      { id: 'Google', label: 'Google' },
                                    ].map((opt) => (
                                      <button
                                        key={opt.id}
                                        type="button"
                                        onClick={() => setUserProviderFilter(opt.id)}
                                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${
                                          userProviderFilter === opt.id
                                            ? 'bg-gradient-to-r from-orange-600 to-amber-500 text-white'
                                            : 'bg-black/40 border border-neutral-800 text-neutral-300 hover:border-neutral-600'
                                        }`}
                                      >
                                        {opt.label}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="rounded-2xl bg-[#1a1411]/85 backdrop-blur-md border border-neutral-800 overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="border-b border-neutral-800 text-neutral-400 uppercase text-[10px] tracking-wider">
                            <tr>
                              <th className="px-4 py-3">User</th>
                              <th className="px-4 py-3">Signup Method</th>
                              <th className="px-4 py-3">Signup Date</th>
                              <th className="px-4 py-3">Resumes</th>
                              <th className="px-4 py-3 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-neutral-800/80">
                            {filteredUsers.length === 0 ? (
                              <tr>
                                <td colSpan={5} className="px-4 py-8 text-center text-neutral-500">
                                  No matching members found.
                                </td>
                              </tr>
                            ) : (
                              filteredUsers.map((u) => (
                                <tr
                                  key={u.id}
                                  onClick={() => setSelectedMemberId(u.id)}
                                  className="hover:bg-white/[0.04] cursor-pointer transition-colors"
                                >
                                  <td className="px-4 py-3">
                                    <div className="font-bold text-white">{u.full_name}</div>
                                    <div className="text-neutral-400">{u.email}</div>
                                  </td>
                                  <td className="px-4 py-3">
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${u.provider === 'Google'
                                        ? 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                                        : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                        }`}
                                    >
                                      {u.provider}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 text-neutral-400">
                                    {formatDateDDMMMYYYY(u.created_at)}
                                  </td>
                                  <td className="px-4 py-3 font-semibold text-white">{u.resumes_count}</td>
                                  <td className="px-4 py-3 text-right">
                                    <div className="inline-flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                                      <button
                                        type="button"
                                        onClick={() => setSelectedMemberId(u.id)}
                                        title={`View details for ${u.full_name || u.email}`}
                                        aria-label={`View details for ${u.full_name || u.email}`}
                                        className="p-1.5 rounded-lg border border-neutral-700/80 bg-black/30 text-orange-400 hover:border-orange-500/60 hover:text-orange-300 hover:bg-orange-500/10 cursor-pointer transition-colors"
                                      >
                                        <Eye className="w-4 h-4" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteMember(u)}
                                        title={`Delete ${u.full_name || u.email}`}
                                        aria-label={`Delete ${u.full_name || u.email}`}
                                        className="p-1.5 rounded-lg border border-rose-500/40 text-rose-400 hover:bg-rose-950/50 hover:text-rose-300 cursor-pointer transition-colors"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )
                )}

                {/* 3. CV TEMPLATES MANAGEMENT */}
                {activeTab === 'templates' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="relative flex-1 min-w-[220px] max-w-sm">
                        <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 z-10 pointer-events-none" />
                        <input
                          type="text"
                          value={tplSearch}
                          onChange={(e) => setTplSearch(e.target.value)}
                          placeholder="Search templates..."
                          className="w-full pl-9 pr-8 py-2 rounded-xl text-xs bg-[#1a1411]/85 backdrop-blur-md border border-neutral-800 text-white placeholder:text-neutral-400 focus:outline-none focus:border-orange-500"
                        />
                        {tplSearch && (
                          <button
                            type="button"
                            onClick={() => setTplSearch('')}
                            aria-label="Clear search"
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 p-0.5 rounded-full text-neutral-400 hover:text-white hover:bg-white/10 cursor-pointer transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-2.5 flex-wrap">
                        {/* Filter Button & Popover */}
                        <div className="relative">
                          <button
                            type="button"
                            onClick={() => setTplFilterOpen((p) => !p)}
                            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${tplFilterOpen || activeTplFilterCount > 0
                              ? 'bg-[#09130f]/90 border-orange-500/60 text-orange-300'
                              : 'bg-[#09130f]/75 backdrop-blur-md border-white/15 text-neutral-100 hover:border-orange-500/40'
                              }`}
                          >
                            <SlidersHorizontal className="w-3.5 h-3.5 text-orange-400" />
                            <span>Filter</span>
                            {activeTplFilterCount > 0 && (
                              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-orange-500 text-white">
                                {activeTplFilterCount}
                              </span>
                            )}
                          </button>

                          {tplFilterOpen && (
                            <>
                              <div
                                className="fixed inset-0 z-20"
                                onClick={() => setTplFilterOpen(false)}
                              />
                              <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-[#1a1411]/95 backdrop-blur-xl border border-orange-500/30 shadow-2xl p-4 space-y-4 z-30">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-bold text-white">Filter Templates</span>
                                  {activeTplFilterCount > 0 && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setTplPlanFilter('all');
                                        setTplCategoryFilter('all');
                                      }}
                                      className="text-[11px] font-semibold text-orange-400 hover:text-orange-300 cursor-pointer"
                                    >
                                      Clear all
                                    </button>
                                  )}
                                </div>

                                <div className="space-y-1.5">
                                  <span className="block text-[10px] uppercase tracking-wider text-neutral-400 font-semibold">
                                    Plan
                                  </span>
                                  <div className="flex flex-wrap gap-1.5">
                                    {[
                                      { id: 'all', label: 'All' },
                                      { id: 'free', label: 'Free' },
                                      { id: 'paid', label: 'Paid (Pro)' },
                                    ].map((opt) => (
                                      <button
                                        key={opt.id}
                                        type="button"
                                        onClick={() => setTplPlanFilter(opt.id)}
                                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${tplPlanFilter === opt.id
                                          ? 'bg-gradient-to-r from-orange-600 to-amber-500 text-white'
                                          : 'bg-black/40 border border-neutral-800 text-neutral-300 hover:border-neutral-600'
                                          }`}
                                      >
                                        {opt.label}
                                      </button>
                                    ))}
                                  </div>
                                </div>

                                <div className="space-y-1.5">
                                  <span className="block text-[10px] uppercase tracking-wider text-neutral-400 font-semibold">
                                    Category
                                  </span>
                                  <div className="flex flex-wrap gap-1.5">
                                    {[
                                      { id: 'all', label: 'All' },
                                      { id: 'ats', label: 'ATS' },
                                      { id: 'non-ats', label: 'Non-ATS' },
                                      { id: 'creative', label: 'Creative' },
                                      { id: 'photo', label: 'Photo' },
                                    ].map((opt) => (
                                      <button
                                        key={opt.id}
                                        type="button"
                                        onClick={() => setTplCategoryFilter(opt.id)}
                                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${tplCategoryFilter === opt.id
                                          ? 'bg-gradient-to-r from-orange-600 to-amber-500 text-white'
                                          : 'bg-black/40 border border-neutral-800 text-neutral-300 hover:border-neutral-600'
                                          }`}
                                      >
                                        {opt.label}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </>
                          )}
                        </div>

                        <span className="px-3 py-1.5 rounded-xl bg-[#09130f]/75 backdrop-blur-md border border-white/10 text-xs font-medium text-neutral-100 shrink-0">
                          {mergedTemplates.length} templates
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setAddTplError('');
                            setAddTplModalOpen(true);
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white shadow-lg shadow-orange-600/25 cursor-pointer shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Template</span>
                        </button>
                      </div>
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
                            <th className="px-4 py-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-800/80">
                          {mergedTemplates.length === 0 ? (
                            <tr>
                              <td colSpan={6} className="px-4 py-8 text-center text-neutral-500">
                                No matching templates found.
                              </td>
                            </tr>
                          ) : (
                            mergedTemplates.map((tpl) => (
                              <tr key={tpl.id} className="hover:bg-white/[0.02]">
                                <td className="px-4 py-2.5 w-20">
                                  <input
                                    type="number"
                                    min={1}
                                    max={allOrderedTemplates.length}
                                    value={orderDrafts[tpl.id] ?? tpl.sortOrder}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      if (val === '') {
                                        setOrderDrafts((prev) => ({ ...prev, [tpl.id]: '' }));
                                        return;
                                      }
                                      const digits = val.replace(/[^0-9]/g, '');
                                      if (!digits) return;
                                      setOrderDrafts((prev) => ({ ...prev, [tpl.id]: digits }));
                                    }}
                                    onKeyDown={(e) => {
                                      if (['-', '+', 'e', 'E', '.'].includes(e.key)) {
                                        e.preventDefault();
                                        return;
                                      }
                                      if (e.key === 'Enter') {
                                        e.currentTarget.blur();
                                      }
                                    }}
                                    onBlur={(e) => handleReorderTemplate(tpl, e.target.value)}
                                    className="w-16 px-2 py-1 rounded-lg bg-[#09090b] border border-neutral-800 text-white text-xs text-center focus:outline-none focus:border-orange-500"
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
                                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer ${tpl.effectivePremium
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
                                    min={0}
                                    value={priceDrafts[tpl.id] ?? tpl.effectivePrice}
                                    disabled={!tpl.effectivePremium}
                                    onChange={(e) => {
                                      const digits = e.target.value.replace(/[^0-9]/g, '');
                                      setPriceDrafts((prev) => ({ ...prev, [tpl.id]: digits }));
                                    }}
                                    onKeyDown={(e) => {
                                      if (['-', '+', 'e', 'E', '.'].includes(e.key)) {
                                        e.preventDefault();
                                        return;
                                      }
                                      if (e.key === 'Enter') {
                                        e.currentTarget.blur();
                                      }
                                    }}
                                    onBlur={(e) => {
                                      const raw = e.target.value;
                                      setPriceDrafts((prev) => {
                                        const next = { ...prev };
                                        delete next[tpl.id];
                                        return next;
                                      });
                                      if (raw === '') return;
                                      const nextPrice = Math.max(0, Number.parseInt(raw, 10) || 0);
                                      if (nextPrice !== tpl.effectivePrice) {
                                        handleSaveTemplatePatch(tpl, { price: nextPrice });
                                      }
                                    }}
                                    className="w-16 px-2 py-1 rounded-lg bg-[#09090b] border border-neutral-800 text-white text-xs disabled:opacity-40 focus:outline-none focus:border-orange-500"
                                  />
                                </td>
                                <td className="px-4 py-2.5 text-right">
                                  <div className="inline-flex items-center justify-end gap-3">
                                    <button
                                      type="button"
                                      onClick={() => setPreviewTemplate(tpl)}
                                      title="Preview Template"
                                      aria-label={`Preview ${tpl.name}`}
                                      className="p-1.5 rounded-lg border border-neutral-700/80 bg-black/30 text-orange-400 hover:border-orange-500/60 hover:text-orange-300 hover:bg-orange-500/10 cursor-pointer transition-colors"
                                    >
                                      <Eye className="w-4 h-4" />
                                    </button>
                                    <button
                                      type="button"
                                      role="switch"
                                      aria-checked={tpl.effectiveVisible}
                                      aria-label={`Toggle ${tpl.name} active status`}
                                      title={tpl.effectiveVisible ? 'Active (click to deactivate)' : 'Inactive (click to activate)'}
                                      onClick={() =>
                                        handleSaveTemplatePatch(tpl, { visible: !tpl.effectiveVisible })
                                      }
                                      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${tpl.effectiveVisible ? 'bg-emerald-500' : 'bg-neutral-700'
                                        }`}
                                    >
                                      <span
                                        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${tpl.effectiveVisible ? 'translate-x-[18px]' : 'translate-x-[3px]'
                                          }`}
                                      />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))
                          )}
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
                          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 z-10 pointer-events-none" />
                          <input
                            type="text"
                            value={paySearch}
                            onChange={(e) => setPaySearch(e.target.value)}
                            placeholder="Search by Email or Payment ID (pay_...)..."
                            className="w-full pl-9 pr-8 py-2 rounded-xl text-xs bg-[#1a1411]/85 backdrop-blur-md border border-neutral-800 text-white placeholder:text-neutral-400 focus:outline-none focus:border-orange-500"
                          />
                          {paySearch && (
                            <button
                              type="button"
                              onClick={() => setPaySearch('')}
                              aria-label="Clear search"
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 p-0.5 rounded-full text-neutral-400 hover:text-white hover:bg-white/10 cursor-pointer transition-colors"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        {/* Custom Status Dropdown */}
                        <div className="relative shrink-0">
                          {(() => {
                            const statusOptions = [
                              { value: 'all', label: 'All Status', dot: 'bg-neutral-400' },
                              { value: 'Success', label: 'Success', dot: 'bg-emerald-400' },
                              { value: 'Pending', label: 'Pending', dot: 'bg-amber-400' },
                              { value: 'Failed', label: 'Failed', dot: 'bg-rose-400' },
                            ];
                            const current = statusOptions.find((o) => o.value === payStatusFilter) || statusOptions[0];
                            return (
                              <>
                                <button
                                  type="button"
                                  onClick={() => setPayStatusMenuOpen((p) => !p)}
                                  className={`inline-flex items-center justify-between gap-2.5 min-w-[132px] px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${payStatusMenuOpen || payStatusFilter !== 'all'
                                    ? 'bg-[#1a1411]/95 border-orange-500/60 text-white shadow-lg shadow-orange-950/30'
                                    : 'bg-[#1a1411]/85 backdrop-blur-md border-neutral-800 text-neutral-200 hover:border-orange-500/40'
                                    }`}
                                >
                                  <span className="inline-flex items-center gap-2">
                                    <span className={`w-2 h-2 rounded-full ${current.dot}`} />
                                    <span>{current.label}</span>
                                  </span>
                                  <ChevronDown
                                    className={`w-3.5 h-3.5 text-neutral-400 transition-transform duration-150 ${payStatusMenuOpen ? 'rotate-180 text-orange-400' : ''
                                      }`}
                                  />
                                </button>

                                <AnimatePresence>
                                  {payStatusMenuOpen && (
                                    <>
                                      <div
                                        className="fixed inset-0 z-20"
                                        onClick={() => setPayStatusMenuOpen(false)}
                                      />
                                      <motion.div
                                        initial={{ opacity: 0, y: 6, scale: 0.96 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 4, scale: 0.96 }}
                                        transition={{ duration: 0.14 }}
                                        className="absolute right-0 mt-2 w-44 rounded-2xl bg-[#1a1411]/95 backdrop-blur-xl border border-orange-500/30 shadow-2xl p-1.5 space-y-0.5 z-30"
                                      >
                                        {statusOptions.map((opt) => {
                                          const active = payStatusFilter === opt.value;
                                          return (
                                            <button
                                              key={opt.value}
                                              type="button"
                                              onClick={() => {
                                                setPayStatusFilter(opt.value);
                                                setPayStatusMenuOpen(false);
                                              }}
                                              className={`w-full px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer ${active
                                                ? 'bg-gradient-to-r from-orange-600/25 to-amber-500/15 text-white border border-orange-500/30'
                                                : 'text-neutral-300 hover:text-white hover:bg-white/[0.05] border border-transparent'
                                                }`}
                                            >
                                              <span className="inline-flex items-center gap-2">
                                                <span className={`w-2 h-2 rounded-full ${opt.dot}`} />
                                                <span>{opt.label}</span>
                                              </span>
                                              {active && <Check className="w-3.5 h-3.5 text-orange-400" />}
                                            </button>
                                          );
                                        })}
                                      </motion.div>
                                    </>
                                  )}
                                </AnimatePresence>
                              </>
                            );
                          })()}
                        </div>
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
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${p.status === 'Success'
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
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="px-3.5 py-2 rounded-xl bg-[#09130f]/75 backdrop-blur-md border border-white/10 text-xs font-medium text-neutral-100">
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
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${faq.published !== false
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
                          className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${adminSettings.maintenance_mode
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
                                className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer ${pc.active ? 'bg-emerald-500/15 text-emerald-400' : 'bg-neutral-800 text-neutral-400'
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

                {/* 7. ADMIN PROFILE */}
                {activeTab === 'profile' && (
                  <div className="space-y-4 max-w-4xl">
                    <div className="flex items-center">
                      <button
                        type="button"
                        onClick={() => handleTabChange(prevTab || 'dashboard')}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#09130f]/80 backdrop-blur-md border border-white/15 text-xs font-semibold text-neutral-100 hover:bg-[#09130f] hover:border-orange-500/50 transition-all cursor-pointer shadow-md"
                      >
                        <ArrowLeft className="w-3.5 h-3.5 text-orange-400" />
                        <span>Back</span>
                      </button>
                    </div>

                    {adminProfileError && (
                      <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-800/60 text-xs text-rose-300">
                        {adminProfileError}
                      </div>
                    )}
                    {adminProfileMsg && (
                      <div className="p-3 rounded-xl bg-emerald-950/50 border border-emerald-800/60 text-xs text-emerald-300 flex items-center gap-2">
                        <Check className="w-4 h-4 shrink-0" />
                        <span>{adminProfileMsg}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                      {/* Non-changeable Profile Logo Card */}
                      <div className="lg:col-span-4 rounded-2xl bg-[#1a1411]/85 backdrop-blur-md border border-neutral-800 p-6 flex flex-col items-center text-center">
                        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-orange-500/20 to-amber-500/15 border-2 border-orange-500/40 flex items-center justify-center shadow-lg shadow-orange-500/15 mb-4 select-none">
                          <User className="w-11 h-11 text-orange-400" />
                        </div>
                        <h2 className="font-display font-bold text-base text-white">
                          {resolvedAdminName.trim() || 'CVSetu Admin'}
                        </h2>
                        <p className="text-xs text-neutral-400 mt-1 break-all">{user.email}</p>
                        <span className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-orange-500/15 text-orange-300 border border-orange-500/30">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                          Administrator
                        </span>
                      </div>

                      {/* Right Column: Name & Email + Change Password */}
                      <div className="lg:col-span-8 space-y-5">
                        {/* Profile Details */}
                        <form
                          onSubmit={handleSaveAdminProfile}
                          noValidate
                          className="rounded-2xl bg-[#1a1411]/85 backdrop-blur-md border border-neutral-800 p-6 space-y-4"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <h3 className="font-display font-bold text-sm text-white">Profile Details</h3>
                              <p className="text-[11px] text-neutral-400 mt-0.5">
                                Update your admin display name and view your account email.
                              </p>
                            </div>
                            <button
                              type="submit"
                              disabled={savingAdminProfile || !hasAdminProfileChanges}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white shadow cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed disabled:shadow-none shrink-0"
                            >
                              <Save className="w-3.5 h-3.5" />
                              <span>{savingAdminProfile ? 'Saving...' : 'Save'}</span>
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-semibold text-neutral-400 mb-1.5">Name</label>
                              <input
                                type="text"
                                value={resolvedAdminName}
                                onChange={(e) => {
                                  setAdminName(e.target.value);
                                  if (adminProfileError) setAdminProfileError('');
                                }}
                                placeholder="Enter admin name"
                                className="w-full px-3 py-2.5 rounded-xl text-sm bg-[#09090b] border border-neutral-800 text-white placeholder:text-neutral-500 focus:outline-none focus:border-orange-500"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-neutral-400 mb-1.5">Email</label>
                              <input
                                type="email"
                                value={user.email || ''}
                                readOnly
                                className="w-full px-3 py-2.5 rounded-xl text-sm bg-[#09090b]/60 border border-neutral-800 text-neutral-400 cursor-not-allowed focus:outline-none"
                              />
                            </div>
                          </div>
                        </form>

                        {/* Change Password */}
                        <form
                          onSubmit={handleChangeAdminPassword}
                          noValidate
                          className="rounded-2xl bg-[#1a1411]/85 backdrop-blur-md border border-neutral-800 p-6 space-y-4"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <h3 className="font-display font-bold text-sm text-white">Change Password</h3>
                              <p className="text-[11px] text-neutral-400 mt-0.5">
                                Choose a strong password with at least 6 characters.
                              </p>
                            </div>
                            <button
                              type="submit"
                              disabled={savingAdminPwd || !hasAdminPasswordInput}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white shadow cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed disabled:shadow-none shrink-0"
                            >
                              <Lock className="w-3.5 h-3.5" />
                              <span>{savingAdminPwd ? 'Updating...' : 'Update Password'}</span>
                            </button>
                          </div>

                          <div className="space-y-3">
                            <div className="relative">
                              <input
                                type={showAdminCurrentPwd ? 'text' : 'password'}
                                value={adminCurrentPwd}
                                onChange={(e) => {
                                  setAdminCurrentPwd(e.target.value);
                                  if (adminProfileError) setAdminProfileError('');
                                }}
                                placeholder="Current Password"
                                autoComplete="current-password"
                                className="w-full px-3 pr-9 py-2.5 rounded-xl text-sm bg-[#09090b] border border-neutral-800 text-white placeholder:text-neutral-500 focus:outline-none focus:border-orange-500"
                              />
                              <button
                                type="button"
                                onClick={() => setShowAdminCurrentPwd((p) => !p)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-orange-400 cursor-pointer"
                                aria-label="Toggle current password visibility"
                              >
                                {showAdminCurrentPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                              </button>
                            </div>

                            <div className="relative">
                              <input
                                type={showAdminNewPwd ? 'text' : 'password'}
                                value={adminNewPwd}
                                onChange={(e) => {
                                  setAdminNewPwd(e.target.value);
                                  if (adminProfileError) setAdminProfileError('');
                                }}
                                placeholder="New Password (min 6 chars)"
                                autoComplete="new-password"
                                className="w-full px-3 pr-9 py-2.5 rounded-xl text-sm bg-[#09090b] border border-neutral-800 text-white placeholder:text-neutral-500 focus:outline-none focus:border-orange-500"
                              />
                              <button
                                type="button"
                                onClick={() => setShowAdminNewPwd((p) => !p)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-orange-400 cursor-pointer"
                                aria-label="Toggle new password visibility"
                              >
                                {showAdminNewPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                              </button>
                            </div>

                            <div className="relative">
                              <input
                                type={showAdminConfirmPwd ? 'text' : 'password'}
                                value={adminConfirmPwd}
                                onChange={(e) => {
                                  setAdminConfirmPwd(e.target.value);
                                  if (adminProfileError) setAdminProfileError('');
                                }}
                                placeholder="Confirm New Password"
                                autoComplete="new-password"
                                className="w-full px-3 pr-9 py-2.5 rounded-xl text-sm bg-[#09090b] border border-neutral-800 text-white placeholder:text-neutral-500 focus:outline-none focus:border-orange-500"
                              />
                              <button
                                type="button"
                                onClick={() => setShowAdminConfirmPwd((p) => !p)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-orange-400 cursor-pointer"
                                aria-label="Toggle confirm password visibility"
                              >
                                {showAdminConfirmPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                              </button>
                            </div>
                          </div>
                        </form>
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

      {/* Template Resume Preview Modal */}
      <AnimatePresence>
        {previewTemplate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={() => setPreviewTemplate(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl max-h-[90vh] rounded-2xl bg-[#1a1411]/95 backdrop-blur-xl border border-orange-500/30 shadow-2xl flex flex-col overflow-hidden"
            >
              <div className="px-5 py-3.5 border-b border-neutral-800 flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-display font-bold text-sm sm:text-base text-white">
                    {previewTemplate.name}
                  </h3>
                  <p className="text-[11px] text-neutral-400">
                    {previewTemplate.tagline} · {previewTemplate.category?.toUpperCase()} ·{' '}
                    {previewTemplate.effectivePremium ? `PRO (₹${previewTemplate.effectivePrice})` : 'Free'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewTemplate(null)}
                  className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 cursor-pointer"
                  aria-label="Close preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto overflow-x-auto p-4 sm:p-6 bg-neutral-900/70">
                {previewTemplate.previewImage ? (
                  <img
                    src={previewTemplate.previewImage}
                    alt={previewTemplate.name}
                    className="mx-auto max-h-[76vh] w-auto object-contain rounded-lg shadow-2xl bg-white"
                  />
                ) : (
                  <div className="mx-auto w-fit shadow-2xl rounded-lg bg-white text-neutral-900 [zoom:0.44] sm:[zoom:0.58] md:[zoom:0.65]">
                    <ResumeRenderer
                      templateId={previewTemplate.baseTemplateId || previewTemplate.id}
                      resume={SAMPLE_RESUME}
                      accentColor={previewTemplate.defaultAccent || '#ea580c'}
                      fontFamily={previewTemplate.fontFamily || 'Inter'}
                      spacing="md"
                    />
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Template Modal */}
      <AnimatePresence>
        {addTplModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={() => setAddTplModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl max-h-[92vh] rounded-2xl bg-[#1a1411]/95 backdrop-blur-xl border border-orange-500/30 shadow-2xl flex flex-col overflow-hidden"
            >
              <div className="px-5 py-3.5 border-b border-neutral-800 flex items-center justify-between">
                <h3 className="font-display font-bold text-base text-white">Add New CV Template</h3>
                <button
                  type="button"
                  onClick={() => setAddTplModalOpen(false)}
                  className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateCustomTemplate} noValidate className="flex-1 overflow-y-auto p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-6 space-y-3.5">
                  {addTplError && (
                    <div className="p-2.5 rounded-xl bg-rose-950/50 border border-rose-800/60 text-xs text-rose-300">
                      {addTplError}
                    </div>
                  )}

                  {/* Upload Template File / Thumbnail */}
                  <div>
                    <label className="block text-xs font-semibold text-neutral-400 mb-1">
                      Upload Template File (HTML, JSON, or Image)
                    </label>
                    <label className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-dashed border-orange-500/40 bg-black/40 hover:bg-black/60 hover:border-orange-400 transition-colors cursor-pointer">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Upload className="w-4 h-4 text-orange-400 shrink-0" />
                        <span className="text-xs text-neutral-200 truncate">
                          {addTplForm.fileName || 'Choose .html, .json, .png, .jpg, or .svg file'}
                        </span>
                      </div>
                      {addTplForm.fileName ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            setAddTplForm((p) => ({
                              ...p,
                              customHtml: '',
                              previewImage: '',
                              fileName: '',
                            }));
                          }}
                          className="text-[11px] font-semibold text-rose-400 hover:underline shrink-0 cursor-pointer"
                        >
                          Remove
                        </button>
                      ) : (
                        <span className="px-2.5 py-1 rounded-lg bg-orange-500/15 text-orange-300 text-[11px] font-semibold shrink-0">
                          Browse
                        </span>
                      )}
                      <input
                        type="file"
                        accept=".html,.htm,.json,image/*"
                        onChange={handleTemplateFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-400 mb-1">Template Name</label>
                    <input
                      type="text"
                      value={addTplForm.name}
                      onChange={(e) => {
                        setAddTplForm((p) => ({ ...p, name: e.target.value }));
                        if (addTplError) setAddTplError('');
                      }}
                      placeholder="e.g. Executive Emerald Pro"
                      className="w-full px-3 py-2 rounded-xl text-sm bg-[#09090b] border border-neutral-800 text-white placeholder:text-neutral-500 focus:outline-none focus:border-orange-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-400 mb-1">Tagline / Description</label>
                    <input
                      type="text"
                      value={addTplForm.tagline}
                      onChange={(e) => setAddTplForm((p) => ({ ...p, tagline: e.target.value }))}
                      placeholder="e.g. Clean ATS Two-Column Layout"
                      className="w-full px-3 py-2 rounded-xl text-sm bg-[#09090b] border border-neutral-800 text-white placeholder:text-neutral-500 focus:outline-none focus:border-orange-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-neutral-400 mb-1">Category</label>
                      <select
                        value={addTplForm.category}
                        onChange={(e) => setAddTplForm((p) => ({ ...p, category: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl text-xs bg-[#09090b] border border-neutral-800 text-white focus:outline-none focus:border-orange-500"
                      >
                        <option value="ats">ATS</option>
                        <option value="non-ats">Non-ATS</option>
                        <option value="creative">Creative</option>
                        <option value="photo">With Photo</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-neutral-400 mb-1">Accent Color</label>
                      <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-[#09090b] border border-neutral-800">
                        <input
                          type="color"
                          value={addTplForm.defaultAccent}
                          onChange={(e) => setAddTplForm((p) => ({ ...p, defaultAccent: e.target.value }))}
                          className="w-6 h-6 rounded cursor-pointer bg-transparent border-0"
                        />
                        <span className="text-xs font-mono text-neutral-300">{addTplForm.defaultAccent}</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-neutral-400 mb-1">Layout Structure</label>
                      <select
                        value={addTplForm.layoutStyle}
                        onChange={(e) => {
                          const val = e.target.value;
                          const map = {
                            single: 'minimalist-ats',
                            'left-sidebar': 'corporate-split',
                            'right-sidebar': 'right-sidebar-clean',
                            banner: 'modern-slate-band',
                          };
                          setAddTplForm((p) => ({
                            ...p,
                            layoutStyle: val,
                            baseTemplateId: map[val] || 'minimalist-ats',
                          }));
                        }}
                        className="w-full px-3 py-2 rounded-xl text-xs bg-[#09090b] border border-neutral-800 text-white focus:outline-none focus:border-orange-500"
                      >
                        <option value="single">Single Column</option>
                        <option value="left-sidebar">Two-Column Left Sidebar</option>
                        <option value="right-sidebar">Two-Column Right Sidebar</option>
                        <option value="banner">Top Banner Header</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-neutral-400 mb-1">Font Family</label>
                      <select
                        value={addTplForm.fontFamily}
                        onChange={(e) => setAddTplForm((p) => ({ ...p, fontFamily: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl text-xs bg-[#09090b] border border-neutral-800 text-white focus:outline-none focus:border-orange-500"
                      >
                        <option value="Inter">Inter (Modern Sans)</option>
                        <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                        <option value="Merriweather">Merriweather (Serif)</option>
                        <option value="JetBrains Mono">JetBrains Mono</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-neutral-400 mb-1">Plan</label>
                      <select
                        value={addTplForm.isPremium ? 'pro' : 'free'}
                        onChange={(e) =>
                          setAddTplForm((p) => ({ ...p, isPremium: e.target.value === 'pro' }))
                        }
                        className="w-full px-3 py-2 rounded-xl text-xs bg-[#09090b] border border-neutral-800 text-white focus:outline-none focus:border-orange-500"
                      >
                        <option value="free">Free</option>
                        <option value="pro">Pro</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-400 mb-1">Price (₹)</label>
                      <input
                        type="number"
                        value={addTplForm.price}
                        disabled={!addTplForm.isPremium}
                        onChange={(e) => setAddTplForm((p) => ({ ...p, price: Number(e.target.value) || 0 }))}
                        className="w-full px-3 py-2 rounded-xl text-xs bg-[#09090b] border border-neutral-800 text-white disabled:opacity-45"
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setAddTplModalOpen(false)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold border border-neutral-800 text-neutral-300 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={addTplBusy}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-orange-600 to-amber-500 text-white shadow cursor-pointer disabled:opacity-60"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{addTplBusy ? 'Adding...' : 'Add Template'}</span>
                    </button>
                  </div>
                </div>

                {/* Live Mini Preview */}
                <div className="lg:col-span-6 rounded-xl bg-neutral-900/70 border border-neutral-800 p-3 flex flex-col items-center overflow-hidden">
                  <span className="text-[10px] uppercase tracking-wider text-neutral-400 font-semibold mb-2">
                    Live Resume Preview
                  </span>
                  <div className="w-full h-[400px] overflow-hidden flex justify-center">
                    {addTplForm.previewImage ? (
                      <img
                        src={addTplForm.previewImage}
                        alt="Uploaded template preview"
                        className="h-full w-auto object-contain rounded shadow-xl bg-white"
                      />
                    ) : addTplForm.customHtml ? (
                      <div className="origin-top scale-[0.34] bg-white text-neutral-900 shadow-xl rounded">
                        <div
                          className="a4-sheet bg-white text-neutral-900 w-[210mm] min-h-[297mm] p-8 overflow-hidden"
                          dangerouslySetInnerHTML={{ __html: addTplForm.customHtml }}
                        />
                      </div>
                    ) : (
                      <div className="origin-top scale-[0.34] bg-white text-neutral-900 shadow-xl rounded">
                        <ResumeRenderer
                          templateId={addTplForm.baseTemplateId}
                          resume={SAMPLE_RESUME}
                          accentColor={addTplForm.defaultAccent}
                          fontFamily={addTplForm.fontFamily}
                          spacing="md"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
