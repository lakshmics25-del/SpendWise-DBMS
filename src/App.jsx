import React, { useState, useEffect, useMemo } from 'react';
import {
  LayoutDashboard,
  ArrowLeftRight,
  PieChart as PieChartIcon,
  Target,
  Repeat,
  Wallet,
  Bell,
  Plus,
  Search,
  LogOut,
  CheckCircle2,
  TrendingUp,
  ArrowUpRight,
  ArrowDownLeft,
  Landmark,
  Trash2,
  Edit3,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  X,
  RefreshCw,
  UserCheck,
  Settings,
  Bot,
  Send,
  Upload,
  Sun,
  Moon,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Label,
} from 'recharts';
import { api, getToken, setToken } from './api.js';

const CURRENCY_SYMBOLS = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
  AED: 'AED ',
  SGD: 'S$',
};

const RAINING_COINS = [
  { id: 1, left: '6%', delay: '0s', duration: '2.4s', size: 'w-8 h-8 text-sm' },
  { id: 2, left: '14%', delay: '0.35s', duration: '2.7s', size: 'w-10 h-10 text-base' },
  { id: 3, left: '22%', delay: '0.15s', duration: '2.2s', size: 'w-7 h-7 text-xs' },
  { id: 4, left: '31%', delay: '0.55s', duration: '2.6s', size: 'w-9 h-9 text-sm' },
  { id: 5, left: '40%', delay: '0.2s', duration: '2.3s', size: 'w-11 h-11 text-base' },
  { id: 6, left: '49%', delay: '0.7s', duration: '2.8s', size: 'w-8 h-8 text-sm' },
  { id: 7, left: '58%', delay: '0.1s', duration: '2.5s', size: 'w-10 h-10 text-base' },
  { id: 8, left: '67%', delay: '0.45s', duration: '2.3s', size: 'w-7 h-7 text-xs' },
  { id: 9, left: '75%', delay: '0.25s', duration: '2.7s', size: 'w-9 h-9 text-sm' },
  { id: 10, left: '84%', delay: '0.6s', duration: '2.4s', size: 'w-10 h-10 text-base' },
  { id: 11, left: '92%', delay: '0.3s', duration: '2.6s', size: 'w-8 h-8 text-sm' },
  { id: 12, left: '18%', delay: '0.85s', duration: '2.5s', size: 'w-9 h-9 text-sm' },
  { id: 13, left: '44%', delay: '0.95s', duration: '2.4s', size: 'w-8 h-8 text-xs' },
  { id: 14, left: '71%', delay: '0.8s', duration: '2.6s', size: 'w-10 h-10 text-base' },
];

const WALKTHROUGH_STEPS = [
  {
    target: 'overview-kpis',
    title: 'Your Money Summary',
    message:
      "Hi! I'm Penny 👋 Right here you can see your Total Income, Total Expenses, Net Savings, and Active Account Balance at a glance.",
  },
  {
    target: 'add-tx-btn',
    title: 'Record Income or Expenses',
    message:
      'Click "+ Add Transaction" up here anytime to log a new expense or salary credit in seconds.',
  },
  {
    target: 'nav-transactions',
    title: 'View & Edit All Transactions',
    message:
      'Open "Transactions" right here to search, filter, tag, or edit any past income and expense entries.',
  },
  {
    target: 'nav-analytics',
    title: 'Explore Category Insights',
    message:
      'Check "Category Analytics" to view weekly and monthly spending trends for Food, Transport, Shopping, and more.',
  },
  {
    target: 'nav-budgets',
    title: 'Set Budgets & Savings Goals',
    message:
      'Use "Budgets & Goals" to set monthly spending caps and track progress toward your savings targets.',
  },
  {
    target: 'penny-fab',
    title: 'Chat with Me Anytime!',
    message:
      'Tap "Ask Penny" down here whenever you want money-saving tips, plain-English expense logging, or CSV/Excel sheet checks!',
  },
];

// Full-bodied animated SVG Robot Character ("Penny")
function PennyRobotCharacter({ isWalking, pointDirection = 'left' }) {
  const flipClass = pointDirection === 'left' ? '-scale-x-100' : '';
  return (
    <div className={`relative w-24 h-28 shrink-0 select-none ${isWalking ? 'animate-robot-bob' : ''}`}>
      {/* Soft Ground Shadow */}
      <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-14 h-2.5 rounded-full bg-cyan-400/30 blur-sm" />

      <svg
        viewBox="0 0 100 120"
        className={`w-full h-full overflow-visible transition-transform duration-300 ${flipClass}`}
      >
        <defs>
          <linearGradient id="pennyBodyGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#10b981" />
          </linearGradient>
          <linearGradient id="pennyVisorGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
        </defs>

        {/* Left Leg */}
        <g className={isWalking ? 'animate-robot-leg-l' : ''}>
          <rect x="37" y="82" width="10" height="22" rx="5" fill="#334155" stroke="#22d3ee" strokeWidth="1.5" />
          <rect x="34" y="100" width="16" height="8" rx="4" fill="url(#pennyBodyGrad)" />
        </g>

        {/* Right Leg */}
        <g className={isWalking ? 'animate-robot-leg-r' : ''}>
          <rect x="53" y="82" width="10" height="22" rx="5" fill="#334155" stroke="#22d3ee" strokeWidth="1.5" />
          <rect x="50" y="100" width="16" height="8" rx="4" fill="url(#pennyBodyGrad)" />
        </g>

        {/* Back Arm */}
        <rect x="20" y="52" width="9" height="24" rx="4.5" fill="#334155" stroke="#22d3ee" strokeWidth="1.5" />
        <circle cx="24.5" cy="78" r="4.5" fill="url(#pennyBodyGrad)" />

        {/* Torso */}
        <rect
          x="29"
          y="48"
          width="42"
          height="38"
          rx="11"
          fill="url(#pennyBodyGrad)"
          stroke="#cffafe"
          strokeWidth="1.5"
        />
        {/* Chest Display Screen */}
        <rect x="36" y="55" width="28" height="22" rx="6" fill="#0f172a" />
        <text x="50" y="70" textAnchor="middle" fill="#34d399" fontSize="13" fontWeight="900">
          ₹
        </text>

        {/* Neck */}
        <rect x="44" y="42" width="12" height="7" rx="3" fill="#475569" />

        {/* Antenna */}
        <line x1="50" y1="14" x2="50" y2="5" stroke="#22d3ee" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="50" cy="4" r="4" fill="#fbbf24" />

        {/* Head */}
        <rect
          x="24"
          y="13"
          width="52"
          height="31"
          rx="13"
          fill="url(#pennyBodyGrad)"
          stroke="#cffafe"
          strokeWidth="1.5"
        />
        {/* Ear Pods */}
        <rect x="19" y="22" width="5" height="12" rx="2.5" fill="#0ea5e9" />
        <rect x="76" y="22" width="5" height="12" rx="2.5" fill="#0ea5e9" />

        {/* Face Visor */}
        <rect x="30" y="18" width="40" height="20" rx="8" fill="url(#pennyVisorGrad)" />
        {/* Expressive Eyes */}
        <circle cx="41" cy="27" r="3.5" fill="#22d3ee" />
        <circle cx="59" cy="27" r="3.5" fill="#22d3ee" />
        <circle cx="42" cy="26" r="1.2" fill="#ffffff" />
        <circle cx="60" cy="26" r="1.2" fill="#ffffff" />
        {/* Friendly Smile */}
        <path
          d="M 44 33 Q 50 37 56 33"
          fill="none"
          stroke="#34d399"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Front Pointing Arm (points toward target element) */}
        <g className="animate-robot-point">
          <rect x="70" y="50" width="24" height="9" rx="4.5" fill="#334155" stroke="#22d3ee" strokeWidth="1.5" />
          <circle cx="96" cy="54.5" r="5" fill="#fbbf24" />
        </g>
      </svg>
    </div>
  );
}

function formatMoney(amount, currency = 'INR') {
  const num = Number(amount) || 0;
  try {
    return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(num);
  } catch {
    return `${CURRENCY_SYMBOLS[currency] || '₹'}${Math.round(num).toLocaleString()}`;
  }
}

function formatShortDate(dateStr) {
  if (!dateStr) return '';
  const clean = String(dateStr).slice(0, 10);
  const d = new Date(`${clean}T12:00:00`);
  if (Number.isNaN(d.getTime())) return clean;
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function App() {
  // Theme State (Dark / Light)
  const [theme, setTheme] = useState(() => localStorage.getItem('spendwise_theme') || 'dark');
  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    localStorage.setItem('spendwise_theme', next);
  };

  // Navigation & Auth State
  const [user, setUser] = useState(() => {
    try {
      const saved = sessionStorage.getItem('spendwise_user');
      return saved && getToken() ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [showSplash, setShowSplash] = useState(() => !sessionStorage.getItem('spendwise_user'));
  const [introPlaying, setIntroPlaying] = useState(true);

  useEffect(() => {
    if (!introPlaying) return;
    const timer = setTimeout(() => setIntroPlaying(false), 3000);
    return () => clearTimeout(timer);
  }, [introPlaying]);

  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({
    full_name: '',
    email: '',
    password: '',
    currency_code: 'INR',
  });
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Interactive Walking Robot Walkthrough State
  const [tourOpen, setTourOpen] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [isRobotWalking, setIsRobotWalking] = useState(false);
  const [robotCoords, setRobotCoords] = useState({
    top: 180,
    left: 320,
    pointDirection: 'left',
  });

  // Onboarding Wizard State
  const [wizardStep, setWizardStep] = useState(1);
  const [wizardBank, setWizardBank] = useState({
    account_name: 'Primary Salary Account',
    institution: 'HDFC Bank',
    account_type: 'bank',
    opening_balance: '25000',
  });
  const [wizardSalary, setWizardSalary] = useState({
    source: 'Monthly Salary',
    amount: '65000',
    credit_date: new Date().toISOString().slice(0, 10),
  });
  const [wizardExpenses, setWizardExpenses] = useState([
    { description: 'Rent & Maintenance', amount: '15000', category: 'Bills', payment_method: 'Bank Transfer', date: new Date().toISOString().slice(0, 10) },
    { description: 'Groceries & Essentials', amount: '3200', category: 'Food', payment_method: 'UPI', date: new Date().toISOString().slice(0, 10) },
  ]);
  const [wizardSaving, setWizardSaving] = useState(false);

  // Workspace Live Data State
  const [loadingWorkspace, setLoadingWorkspace] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [budgetsVsActual, setBudgetsVsActual] = useState([]);
  const [monthlySummary, setMonthlySummary] = useState([]);
  const [goals, setGoals] = useState([]);
  const [recurring, setRecurring] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);

  // Modals & Interactive Drawers
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [txForm, setTxForm] = useState({
    description: '',
    amount: '',
    transaction_type: 'expense',
    category_id: '',
    account_id: '',
    payment_method: 'UPI',
    transaction_date: new Date().toISOString().slice(0, 10),
    transaction_time: '12:30',
    tagsInput: '',
  });
  const [txSearch, setTxSearch] = useState('');
  const [txTypeFilter, setTxTypeFilter] = useState('all');

  // Category Drill-down State
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [categoryDrilldown, setCategoryDrilldown] = useState(null);
  const [drilldownView, setDrilldownView] = useState('monthly');

  // Budget, Goal, Account & Profile Modals
  const [budgetModal, setBudgetModal] = useState(null);
  const [budgetAmountInput, setBudgetAmountInput] = useState('');
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [goalForm, setGoalForm] = useState({ goal_name: '', target_amount: '', current_amount: '0', target_date: '2027-06-30' });
  const [contributeModal, setContributeModal] = useState(null);
  const [contributeAmount, setContributeAmount] = useState('');
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [accountForm, setAccountForm] = useState({ account_name: '', account_type: 'bank', institution: '', opening_balance: '0', account_color: '#14b8a6' });
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileForm, setProfileForm] = useState({ full_name: '', email: '', currency_code: 'INR' });
  const [toast, setToast] = useState('');

  // Penny (Popping AI Robot Assistant) State
  const [aiMessages, setAiMessages] = useState([
    {
      role: 'bot',
      text: "Hey there! 🤖 I'm Penny, your SpendWise helper. Ask me about your spending, add an expense in plain English (e.g., \"Spent ₹250 on Food for lunch\"), or upload a CSV/Excel sheet!",
    },
  ]);
  const [aiInput, setAiInput] = useState('');
  const [aiSending, setAiSending] = useState(false);
  const [aiFile, setAiFile] = useState(null);
  const [aiImportToLedger, setAiImportToLedger] = useState(true);
  const [aiUploading, setAiUploading] = useState(false);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const currency = user?.currency_code || 'INR';

  // Trigger Walkthrough: Always for Demo Account, Only Once for Real Created Accounts
  useEffect(() => {
    if (!user || !user.onboarding_completed || loadingWorkspace) return;
    const isDemo = user.email === 'aarav.sharma@spendwise.io';
    if (isDemo) {
      setActiveTab('overview');
      setTourStep(0);
      setTourOpen(true);
      return;
    }
    const seenKey = `spendwise_tour_seen_${user.user_id || user.email}`;
    if (!localStorage.getItem(seenKey)) {
      localStorage.setItem(seenKey, 'true');
      setActiveTab('overview');
      setTourStep(0);
      setTourOpen(true);
    }
  }, [user?.user_id, user?.email, user?.onboarding_completed, loadingWorkspace]);

  // Walk Penny across the screen to stand next to the active highlighted section
  useEffect(() => {
    if (!tourOpen) return;
    const step = WALKTHROUGH_STEPS[tourStep];
    if (!step) return;

    setIsRobotWalking(true);
    const walkTimer = setTimeout(() => setIsRobotWalking(false), 700);

    const updateRobotPosition = () => {
      const el = document.querySelector(`[data-tour="${step.target}"]`);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const guideWidth = Math.min(440, vw - 24);
      const guideHeight = 195;

      if (!el) {
        setRobotCoords({
          top: Math.max(80, vh - guideHeight - 30),
          left: Math.max(16, (vw - guideWidth) / 2),
          pointDirection: 'left',
        });
        return;
      }

      const rect = el.getBoundingClientRect();
      let top = rect.top + rect.height / 2 - guideHeight / 2;
      let left = rect.right + 18;
      let pointDirection = 'left'; // Target is to Penny's left

      // If target is on the right side (e.g., "+ Add Transaction" or "Ask Penny"), stand to its left and point right
      if (left + guideWidth > vw - 16) {
        left = rect.left - guideWidth - 18;
        pointDirection = 'right';
      }

      // If target is wide (e.g., Overview KPI row), place Penny right below it pointing up/left
      if (left < 16) {
        left = Math.max(16, Math.min(rect.left + 20, vw - guideWidth - 16));
        top = rect.bottom + 16;
        pointDirection = 'left';
      }

      // Clamp inside viewport bounds
      top = Math.max(76, Math.min(top, vh - guideHeight - 16));
      left = Math.max(12, Math.min(left, vw - guideWidth - 12));

      setRobotCoords({ top, left, pointDirection });
    };

    const raf = requestAnimationFrame(updateRobotPosition);
    window.addEventListener('resize', updateRobotPosition);

    return () => {
      clearTimeout(walkTimer);
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', updateRobotPosition);
    };
  }, [tourOpen, tourStep, activeTab]);

  const closeTour = () => {
    if (user && user.email !== 'aarav.sharma@spendwise.io') {
      const seenKey = `spendwise_tour_seen_${user.user_id || user.email}`;
      localStorage.setItem(seenKey, 'true');
    }
    setTourOpen(false);
    setIsRobotWalking(false);
  };

  const activeTourStep = tourOpen ? WALKTHROUGH_STEPS[tourStep] : null;
  const isHighlighted = (targetId) => activeTourStep?.target === targetId;

  // Derived Analytics & Month Filtering
  const availableMonths = useMemo(() => {
    const set = new Set(transactions.map((t) => String(t.transaction_date).slice(0, 7)));
    return Array.from(set).sort().reverse();
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const mMatch = selectedMonth === 'all' || String(t.transaction_date).startsWith(selectedMonth);
      const typeMatch = txTypeFilter === 'all' || t.transaction_type === txTypeFilter;
      const q = txSearch.trim().toLowerCase();
      const searchMatch =
        !q ||
        t.description?.toLowerCase().includes(q) ||
        t.category_name?.toLowerCase().includes(q) ||
        t.payment_method?.toLowerCase().includes(q) ||
        (t.tags || []).some((tag) => tag.toLowerCase().includes(q));
      return mMatch && typeMatch && searchMatch;
    });
  }, [transactions, selectedMonth, txTypeFilter, txSearch]);

  const periodTransactions = useMemo(() => {
    if (selectedMonth === 'all') return transactions;
    return transactions.filter((t) => String(t.transaction_date).startsWith(selectedMonth));
  }, [transactions, selectedMonth]);

  const totalIncome = useMemo(
    () => periodTransactions.filter((t) => t.transaction_type === 'income').reduce((s, t) => s + Number(t.amount), 0),
    [periodTransactions]
  );

  const totalExpense = useMemo(
    () => periodTransactions.filter((t) => t.transaction_type === 'expense').reduce((s, t) => s + Number(t.amount), 0),
    [periodTransactions]
  );

  const netSavings = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? Math.round((netSavings / totalIncome) * 100) : 0;

  const categoryBreakdown = useMemo(() => {
    const expTxs = periodTransactions.filter((t) => t.transaction_type === 'expense');
    return categories
      .filter((c) => c.category_type === 'expense')
      .map((c) => {
        const spent = expTxs
          .filter((t) => Number(t.category_id) === Number(c.category_id))
          .reduce((s, t) => s + Number(t.amount), 0);
        return { ...c, spent };
      })
      .filter((c) => c.spent > 0)
      .sort((a, b) => b.spent - a.spent);
  }, [categories, periodTransactions]);

  // Pre-defined offline rulebook + live dashboard analyzer
  const getLocalPennyReply = (question) => {
    const q = question.toLowerCase();

    if (q.includes('highest') || q.includes('top category') || q.includes('most')) {
      const top = categoryBreakdown[0];
      if (!top) {
        return "You haven't recorded any expenses yet. Add a few transactions and I'll spot your top spending category right away!";
      }
      const breakdown = categoryBreakdown
        .slice(0, 4)
        .map((c, idx) => `${idx + 1}. ${c.name}: ${formatMoney(c.spent, currency)}`)
        .join('\n');
      return `Your highest spending category is **${top.name}** at **${formatMoney(top.spent, currency)}**.\n\nHere is your category ranking:\n${breakdown}`;
    }

    if (q.includes('recent') || q.includes('last') || q.includes('latest')) {
      if (!transactions.length) {
        return 'No transactions recorded yet. Click "+ Add Transaction" at the top right to log your first one!';
      }
      const recent = transactions
        .slice(0, 5)
        .map(
          (t) =>
            `• ${t.description} (${t.category_name}) — ${t.transaction_type === 'income' ? '+' : '-'}${formatMoney(t.amount, currency)}`
        )
        .join('\n');
      return `Here are your latest transactions:\n\n${recent}`;
    }

    if (q.includes('summary') || q.includes('balance') || q.includes('total') || q.includes('how much')) {
      return `Here is your current money snapshot:\n\n• Total Income: ${formatMoney(totalIncome, currency)}\n• Total Expenses: ${formatMoney(totalExpense, currency)}\n• Net Savings: ${formatMoney(netSavings, currency)} (${savingsRate}% saved)`;
    }

    const matchedCat = categoryBreakdown.find((c) => q.includes(c.name.toLowerCase()));
    if (matchedCat) {
      return `You have spent **${formatMoney(matchedCat.spent, currency)}** on **${matchedCat.name}** so far. Setting a monthly cap under "Budgets & Goals" can help keep this on track!`;
    }

    if (q.includes('food') || q.includes('dining') || q.includes('eat')) {
      return `Here are 3 easy ways to cut down on Food expenses:\n\n• Set a weekly dining-out limit in "Budgets & Goals"\n• Batch-prep weekday lunches instead of ordering delivery\n• Track small daily snacks—they often add up to 20–30% of monthly food spend`;
    }

    if (q.includes('save') || q.includes('saving') || q.includes('tip') || q.includes('budget')) {
      return `Try the **50 / 30 / 20 Rule** to grow your savings:\n\n• **50% Needs:** Rent, groceries, utilities, and transport\n• **30% Wants:** Dining out, shopping, and entertainment\n• **20% Savings:** Transfer straight to a Savings Goal as soon as income arrives`;
    }

    if (q.includes('transport') || q.includes('travel') || q.includes('fuel') || q.includes('cab')) {
      return `Quick ways to lower Transport costs:\n\n• Use metro or bus passes for regular commutes instead of surge-priced cabs\n• Group errands into a single trip\n• Review your monthly Transport limit under "Budgets & Goals"`;
    }

    if (q.includes('hello') || q.includes('hi') || q.includes('hey') || q.includes('help')) {
      return `Hey there! 🤖 Here is what I can help you with anytime:\n\n• Check your highest spending category or recent expenses\n• Give practical tips to save more on Food, Transport, or Shopping\n• Analyze uploaded CSV/Excel expense sheets`;
    }

    return `Here is a quick financial check-in based on your current records:\n\n• Total Spent: ${formatMoney(totalExpense, currency)} | Net Savings: ${formatMoney(netSavings, currency)}\n• Tip: Try keeping monthly expenses under 80% of your income (${formatMoney(totalIncome * 0.8, currency)}) and move the remaining 20% into a Savings Goal.`;
  };

  const handleSendAiMessage = async (e) => {
    e?.preventDefault();
    const trimmed = aiInput.trim();
    if (!trimmed || aiSending) return;

    setAiMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setAiInput('');
    setAiSending(true);

    try {
      const res = await api.sendAiMessage(trimmed);
      setAiMessages((prev) => [...prev, { role: 'bot', text: res.reply }]);
      if (res.actionTaken === 'TRANSACTION_ADDED') {
        await loadWorkspace(true);
      }
    } catch {
      const fallbackReply = getLocalPennyReply(trimmed);
      setAiMessages((prev) => [...prev, { role: 'bot', text: fallbackReply }]);
    } finally {
      setAiSending(false);
    }
  };

  const handleUploadAiFile = async () => {
    if (!aiFile || aiUploading) return;
    setAiUploading(true);
    setAiMessages((prev) => [
      ...prev,
      { role: 'user', text: `Uploaded statement: ${aiFile.name}` },
    ]);

    try {
      const data = await api.uploadExpenseFile(aiFile, aiImportToLedger);
      const breakdownLines = Object.entries(data.category_totals || {})
        .map(([cat, amt]) => `• ${cat}: ${formatMoney(amt, currency)}`)
        .join('\n');

      const summary = `${data.message}\n\nTotal Expenses: ${formatMoney(data.total_expenses, currency)} (${data.total_transactions} items)\nHighest Category: ${data.highest_category}\n\nCategory Breakdown:\n${breakdownLines}`;
      setAiMessages((prev) => [...prev, { role: 'bot', text: summary }]);
      setAiFile(null);
      if (data.imported_count > 0) {
        await loadWorkspace(true);
      }
    } catch (err) {
      setAiMessages((prev) => [...prev, { role: 'bot', text: err.message }]);
    } finally {
      setAiUploading(false);
    }
  };

  // Load live data from server
  const loadWorkspace = async (silent = false) => {
    if (!getToken()) return;
    if (!silent) setLoadingWorkspace(true);
    else setSyncing(true);

    try {
      const [boot, txs] = await Promise.all([
        api.getBootstrap(),
        api.getTransactions(),
      ]);

      setCategories(boot.categories || []);
      setAccounts(boot.accounts || []);
      setBudgetsVsActual(boot.budget_vs_actual || []);
      setMonthlySummary(boot.monthly_summary || []);
      setGoals(boot.savings_goals || []);
      setRecurring(boot.recurring_transactions || []);
      setNotifications(boot.notifications || []);
      setAuditLogs(boot.audit_logs || []);
      setTransactions(txs || []);

      if (!selectedCategoryId && boot.categories?.length > 0) {
        const firstExp = boot.categories.find((c) => c.category_type === 'expense') || boot.categories[0];
        setSelectedCategoryId(firstExp.category_id);
      }
    } catch (err) {
      console.error('Failed to sync workspace:', err);
      if (err.message.includes('401') || err.message.toLowerCase().includes('token')) {
        handleLogout();
      } else {
        showToast(err.message);
      }
    } finally {
      setLoadingWorkspace(false);
      setSyncing(false);
    }
  };

  useEffect(() => {
    if (user && getToken() && user.onboarding_completed) {
      setProfileForm({
        full_name: user.full_name || '',
        email: user.email || '',
        currency_code: user.currency_code || 'INR',
      });
      loadWorkspace();
    }
  }, [user?.user_id, user?.onboarding_completed]);

  useEffect(() => {
    if (!selectedCategoryId || !user?.onboarding_completed || !getToken()) return;
    api
      .getCategoryAnalytics(selectedCategoryId)
      .then((data) => setCategoryDrilldown(data))
      .catch(() => setCategoryDrilldown(null));
  }, [selectedCategoryId, transactions.length]);

  // Auth & Navigation Handlers
  const goToAuthScreen = (mode) => {
    setToken(null);
    sessionStorage.removeItem('spendwise_user');
    setUser(null);
    setAuthError('');
    setAuthMode(mode);
    setIntroPlaying(false);
    setShowSplash(false);
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res =
        authMode === 'register'
          ? await api.register(authForm)
          : await api.login({ email: authForm.email, password: authForm.password });

      setToken(res.token);
      sessionStorage.setItem('spendwise_user', JSON.stringify(res.user));
      setUser(res.user);
      setShowSplash(false);
    } catch (err) {
      setAuthError(err.message || 'Unable to sign in. Please check your details and try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleShowcaseLogin = async () => {
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await api.login({ email: 'aarav.sharma@spendwise.io', password: 'demo' });
      setToken(res.token);
      sessionStorage.setItem('spendwise_user', JSON.stringify(res.user));
      setUser(res.user);
      setShowSplash(false);
    } catch (err) {
      setAuthError(err.message || 'Could not open the demo account right now. Please make sure the backend server is running.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    setToken(null);
    sessionStorage.removeItem('spendwise_user');
    setUser(null);
    setTourOpen(false);
    setTransactions([]);
    setActiveTab('overview');
    setAuthError('');
    setShowSplash(true);
  };

  const handleSwitchToDemo = async () => {
    setToken(null);
    sessionStorage.removeItem('spendwise_user');
    setUser(null);
    setTourOpen(false);
    setTransactions([]);
    setActiveTab('overview');
    await handleShowcaseLogin();
  };

  const handleMarkAllNotificationsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setNotifOpen(false);
    showToast('All notifications marked as read');
    try {
      await api.markNotificationsRead();
    } catch {
      // Keep UI updated cleanly
    }
  };

  // Onboarding Submission
  const handleCompleteOnboarding = async () => {
    setWizardSaving(true);
    try {
      const res = await api.completeOnboarding({
        bank: wizardBank,
        salary: wizardSalary,
        initialExpenses: wizardExpenses,
      });
      sessionStorage.setItem('spendwise_user', JSON.stringify(res.user));
      setUser(res.user);
      showToast('Your account setup is complete!');
    } catch (err) {
      showToast(err.message);
    } finally {
      setWizardSaving(false);
    }
  };

  // Transaction CRUD Handlers
  const openCreateTxModal = () => {
    setEditingTx(null);
    const defaultCat = categories.find((c) => c.category_type === 'expense') || categories[0];
    const defaultAcc = accounts[0];
    setTxForm({
      description: '',
      amount: '',
      transaction_type: 'expense',
      category_id: defaultCat?.category_id || '',
      account_id: defaultAcc?.account_id || '',
      payment_method: 'UPI',
      transaction_date: new Date().toISOString().slice(0, 10),
      transaction_time: new Date().toTimeString().slice(0, 5),
      tagsInput: '',
    });
    setTxModalOpen(true);
  };

  const openEditTxModal = (tx) => {
    setEditingTx(tx);
    setTxForm({
      description: tx.description,
      amount: String(tx.amount),
      transaction_type: tx.transaction_type,
      category_id: tx.category_id,
      account_id: tx.account_id || '',
      payment_method: tx.payment_method || 'UPI',
      transaction_date: String(tx.transaction_date).slice(0, 10),
      transaction_time: tx.transaction_time || '12:00',
      tagsInput: Array.isArray(tx.tags) ? tx.tags.join(', ') : '',
    });
    setTxModalOpen(true);
  };

  const handleSaveTransaction = async (e) => {
    e.preventDefault();
    if (!txForm.description.trim() || Number(txForm.amount) <= 0) return;

    const payload = {
      category_id: Number(txForm.category_id),
      transaction_type: txForm.transaction_type,
      amount: Number(txForm.amount),
      description: txForm.description.trim(),
      transaction_date: txForm.transaction_date,
      transaction_time: txForm.transaction_time,
      payment_method: txForm.payment_method,
      account_id: txForm.account_id ? Number(txForm.account_id) : null,
      tags: txForm.tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };

    try {
      if (editingTx) {
        await api.updateTransaction(editingTx.transaction_id, payload);
        showToast('Transaction updated');
      } else {
        await api.createTransaction(payload);
        showToast('Transaction saved');
      }
      setTxModalOpen(false);
      await loadWorkspace(true);
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleDeleteTransaction = async (txId) => {
    if (!window.confirm('Delete this transaction permanently?')) return;
    try {
      await api.deleteTransaction(txId);
      showToast('Transaction deleted');
      await loadWorkspace(true);
    } catch (err) {
      showToast(err.message);
    }
  };

  // Budget, Goal, Account & Recurring Handlers
  const handleSaveBudget = async (e) => {
    e.preventDefault();
    if (!budgetModal || Number(budgetAmountInput) <= 0) return;
    const monthStart =
      selectedMonth === 'all'
        ? `${new Date().toISOString().slice(0, 7)}-01`
        : `${selectedMonth}-01`;
    try {
      await api.upsertBudget({
        category_id: budgetModal.category_id,
        month_start: monthStart,
        amount: Number(budgetAmountInput),
      });
      setBudgetModal(null);
      showToast('Monthly budget updated');
      await loadWorkspace(true);
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleCreateGoal = async (e) => {
    e.preventDefault();
    try {
      await api.createGoal(goalForm);
      setGoalModalOpen(false);
      setGoalForm({ goal_name: '', target_amount: '', current_amount: '0', target_date: '2027-06-30' });
      showToast('Savings goal created');
      await loadWorkspace(true);
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleContributeGoal = async (e) => {
    e.preventDefault();
    if (!contributeModal || Number(contributeAmount) <= 0) return;
    try {
      await api.contributeGoal(contributeModal.goal_id, { amount: Number(contributeAmount) });
      setContributeModal(null);
      setContributeAmount('');
      showToast('Contribution added to goal');
      await loadWorkspace(true);
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleRunRecurring = async (recId) => {
    try {
      await api.runRecurring(recId);
      showToast('Recurring item posted to your account');
      await loadWorkspace(true);
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleCreateAccount = async (e) => {
    e.preventDefault();
    try {
      await api.createAccount(accountForm);
      setAccountModalOpen(false);
      setAccountForm({ account_name: '', account_type: 'bank', institution: '', opening_balance: '0', account_color: '#14b8a6' });
      showToast('Account added');
      await loadWorkspace(true);
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await api.updateProfile(profileForm);
      sessionStorage.setItem('spendwise_user', JSON.stringify(res.user));
      setUser(res.user);
      showToast('Profile & currency updated');
    } catch (err) {
      showToast(err.message);
    }
  };

  const cashflowChartData = useMemo(() => {
    if (selectedMonth === 'all' && monthlySummary.length > 0) {
      return monthlySummary.map((m) => ({
        label: String(m.month_start).slice(0, 7),
        income: Number(m.total_income || 0),
        expense: Number(m.total_expense || 0),
      }));
    }
    const buckets = [
      { label: 'Days 1-7', start: 1, end: 7 },
      { label: 'Days 8-14', start: 8, end: 14 },
      { label: 'Days 15-21', start: 15, end: 21 },
      { label: 'Days 22-31', start: 22, end: 31 },
    ];
    return buckets.map((b) => {
      const slice = periodTransactions.filter((t) => {
        const day = Number(String(t.transaction_date).slice(8, 10));
        return day >= b.start && day <= b.end;
      });
      return {
        label: b.label,
        income: slice.filter((t) => t.transaction_type === 'income').reduce((s, t) => s + Number(t.amount), 0),
        expense: slice.filter((t) => t.transaction_type === 'expense').reduce((s, t) => s + Number(t.amount), 0),
      };
    });
  }, [selectedMonth, monthlySummary, periodTransactions]);

  const drilldownSeries = useMemo(() => {
    const catTxs = transactions.filter((t) => Number(t.category_id) === Number(selectedCategoryId));
    if (catTxs.length > 0) {
      const grouped = {};
      for (const t of catTxs) {
        const dateStr = String(t.transaction_date).slice(0, 10);
        let key = dateStr.slice(0, 7);
        if (drilldownView === 'weekly') {
          const d = new Date(`${dateStr}T12:00:00`);
          const day = d.getDay();
          const diff = d.getDate() - day + (day === 0 ? -6 : 1);
          const monday = new Date(d.setDate(diff));
          key = monday.toISOString().slice(0, 10);
        }
        if (!grouped[key]) grouped[key] = { label: key, total: 0, count: 0 };
        grouped[key].total += Number(t.amount || 0);
        grouped[key].count += 1;
      }
      return Object.values(grouped).sort((a, b) => a.label.localeCompare(b.label));
    }

    if (!categoryDrilldown) return [];
    const raw = drilldownView === 'weekly' ? categoryDrilldown.weekly : categoryDrilldown.monthly;
    return (raw || []).map((row) => ({
      label: String(row.week_start || row.month_start).slice(0, 10),
      total: Number(row.total || 0),
      count: Number(row.count || 0),
    }));
  }, [transactions, selectedCategoryId, categoryDrilldown, drilldownView]);

  const rootThemeClass = theme === 'light' ? 'theme-light' : '';

  // =========================================================================
  // 0. ANIMATED BRAND SPLASH INTRO WITH RAINING COINS
  // =========================================================================
  if (introPlaying) {
    return (
      <div
        onClick={() => setIntroPlaying(false)}
        className="min-h-screen bg-[#060b14] text-slate-100 flex flex-col items-center justify-center p-6 relative overflow-hidden cursor-pointer select-none"
      >
        <div className="absolute w-[480px] h-[480px] rounded-full bg-cyan-500/15 blur-3xl animate-pulse pointer-events-none" />
        <div className="absolute w-[340px] h-[340px] rounded-full bg-amber-400/10 blur-3xl animate-pulse pointer-events-none" />

        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {RAINING_COINS.map((coin) => (
            <div
              key={coin.id}
              style={{
                left: coin.left,
                animationDelay: coin.delay,
                animationDuration: coin.duration,
              }}
              className={`absolute -top-12 ${coin.size} rounded-full bg-gradient-to-br from-amber-300 via-yellow-400 to-amber-600 border-2 border-amber-200/80 text-slate-950 font-black flex items-center justify-center shadow-lg shadow-amber-500/30 animate-coin-fall`}
            >
              ₹
            </div>
          ))}
        </div>

        <div className="relative z-10 flex flex-col items-center text-center space-y-6 animate-splash-text">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-cyan-400 via-teal-400 to-emerald-400 text-slate-950 font-black text-3xl flex items-center justify-center shadow-2xl shadow-cyan-500/30 animate-splash-logo">
            SW
          </div>
          <div className="space-y-1.5">
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white">
              Spend<span className="text-cyan-400">Wise</span>
            </h1>
            <p className="text-xs uppercase tracking-[0.25em] text-slate-300">
              Personal Finance &amp; Analytics
            </p>
          </div>
          <div className="w-56 h-1.5 rounded-full bg-slate-800/90 overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-amber-300 to-emerald-400 animate-splash-bar" />
          </div>
          <p className="text-[11px] text-slate-500">Click anywhere to skip</p>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 1. LANDING / WELCOME SCREEN
  // =========================================================================
  if (showSplash && !user) {
    return (
      <div className={`min-h-screen bg-[#060b14] text-slate-100 flex flex-col justify-between p-6 md:p-12 relative overflow-x-hidden ${rootThemeClass}`}>
        <div className="fixed -top-40 -right-40 w-[520px] h-[520px] rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
        <div className="fixed -bottom-40 -left-40 w-[520px] h-[520px] rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

        <header className="relative z-20 flex items-center justify-between max-w-6xl w-full mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-emerald-400 text-slate-950 font-black flex items-center justify-center shadow-lg shadow-cyan-500/20">
              SW
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight text-white">SpendWise</span>
              <span className="block text-[10px] uppercase tracking-widest text-cyan-400">Personal Finance</span>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-slate-300 hover:border-cyan-500/50 transition cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
            </button>
            <button
              type="button"
              onClick={() => goToAuthScreen('login')}
              className="px-4 py-2 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-cyan-500/50 text-sm font-medium text-slate-200 transition cursor-pointer"
            >
              Sign In
            </button>
          </div>
        </header>

        <main className="relative z-20 max-w-5xl w-full mx-auto my-auto py-12 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-xs font-medium">
              <Sparkles className="w-3.5 h-3.5" />
              Smart cash flow, budgets &amp; savings goals in one place
            </div>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-[1.1] text-white">
              Master every rupee with{' '}
              <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 bg-clip-text text-transparent">
                clarity and control.
              </span>
            </h1>
            <p className="text-slate-400 text-base md:text-lg max-w-xl leading-relaxed">
              Track daily expenses across UPI, cards, and bank accounts, monitor monthly category budgets, and get instant help from Penny—your built-in money assistant.
            </p>

            {authError && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs max-w-md">
                {authError}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => goToAuthScreen('register')}
                className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-bold text-sm flex items-center gap-2 shadow-lg shadow-cyan-500/25 transition cursor-pointer"
              >
                Create Free Account
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleShowcaseLogin}
                disabled={authLoading}
                className="px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold text-sm flex items-center gap-2 transition cursor-pointer disabled:opacity-60"
              >
                <UserCheck className="w-4 h-4 text-emerald-400" />
                {authLoading ? 'Opening Demo...' : 'Explore Live Demo Workspace'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-slate-900/80 border border-slate-800/90 p-6 shadow-2xl space-y-5 backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-400">Net Monthly Savings</p>
                  <p className="text-2xl font-bold text-white mt-0.5">₹36,850</p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-400 text-xs font-semibold">
                  +24.5% saved
                </span>
              </div>
              <div className="space-y-3">
                {[
                  { name: 'Food & Dining', pct: 64, color: 'bg-orange-400', amt: '₹3,840 / ₹6,000' },
                  { name: 'Transport & Metro', pct: 38, color: 'bg-blue-400', amt: '₹950 / ₹2,500' },
                  { name: 'Emergency Fund Goal', pct: 72, color: 'bg-emerald-400', amt: '₹36,000 / ₹50,000' },
                ].map((item) => (
                  <div key={item.name} className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80">
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-slate-300 font-medium">{item.name}</span>
                      <span className="text-slate-400">{item.amt}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div className={`h-full rounded-full ${item.color}`} style={{ width: `${item.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>

        <footer className="relative z-20 max-w-6xl w-full mx-auto flex justify-between text-xs text-slate-500">
          <span>© 2026 SpendWise Personal Finance</span>
          <span>Simple • Fast • Always Synced</span>
        </footer>
      </div>
    );
  }

  // =========================================================================
  // 2. SIGN IN / ACCOUNT CREATION SCREEN
  // =========================================================================
  if (!user) {
    return (
      <div className={`min-h-screen bg-[#060b14] text-slate-100 flex items-center justify-center p-4 ${rootThemeClass}`}>
        <div className="w-full max-w-md rounded-2xl bg-slate-900/90 border border-slate-800 p-8 shadow-2xl space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-emerald-400 text-slate-950 font-black flex items-center justify-center">
                SW
              </div>
              <div>
                <h2 className="font-bold text-lg text-white">
                  {authMode === 'login' ? 'Welcome back' : 'Create your account'}
                </h2>
                <p className="text-xs text-slate-400">
                  {authMode === 'login' ? 'Sign in to access your money dashboard' : 'Start tracking your income & expenses'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setAuthError('');
                setShowSplash(true);
              }}
              className="text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              Back
            </button>
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
              {authError}
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {authMode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">Full Name</label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Anurag"
                    value={authForm.full_name}
                    onChange={(e) => setAuthForm({ ...authForm, full_name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:border-cyan-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">Preferred Currency</label>
                  <select
                    value={authForm.currency_code}
                    onChange={(e) => setAuthForm({ ...authForm, currency_code: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:border-cyan-500 outline-none"
                  >
                    <option value="INR">INR (₹) — Indian Rupee</option>
                    <option value="USD">USD ($) — US Dollar</option>
                    <option value="EUR">EUR (€) — Euro</option>
                    <option value="GBP">GBP (£) — British Pound</option>
                  </select>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Email Address</label>
              <input
                required
                type="email"
                placeholder="you@example.com"
                value={authForm.email}
                onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:border-cyan-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Password</label>
              <input
                required
                type="password"
                placeholder="••••••••"
                value={authForm.password}
                onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:border-cyan-500 outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-bold text-sm transition cursor-pointer"
            >
              {authLoading ? 'Please wait...' : authMode === 'login' ? 'Sign In' : 'Create Account & Continue'}
            </button>
          </form>

          <div className="pt-2 border-t border-slate-800 space-y-3">
            <button
              type="button"
              onClick={handleShowcaseLogin}
              disabled={authLoading}
              className="w-full py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-cyan-400 flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Instant Demo Sign-In (Aarav Sharma)
            </button>

            <p className="text-center text-xs text-slate-400">
              {authMode === 'login' ? "Don't have an account? " : 'Already have an account? '}
              <button
                type="button"
                onClick={() => {
                  setAuthError('');
                  setAuthMode(authMode === 'login' ? 'register' : 'login');
                }}
                className="text-cyan-400 font-semibold hover:underline cursor-pointer"
              >
                {authMode === 'login' ? 'Create one' : 'Sign in'}
              </button>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 3. 3-STEP ONBOARDING WIZARD FOR NEW ACCOUNTS
  // =========================================================================
  if (!user.onboarding_completed) {
    return (
      <div className={`min-h-screen bg-[#060b14] text-slate-100 flex items-center justify-center p-4 ${rootThemeClass}`}>
        <div className="w-full max-w-2xl rounded-2xl bg-slate-900 border border-slate-800 p-8 shadow-2xl space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                Step {wizardStep} of 3 · Account Setup
              </span>
              <h2 className="text-2xl font-bold text-white mt-1">
                {wizardStep === 1 && 'Connect your primary bank account'}
                {wizardStep === 2 && 'Set your monthly income & salary'}
                {wizardStep === 3 && 'Add expenses already done this month'}
              </h2>
            </div>
            <button onClick={handleLogout} className="text-xs text-slate-400 hover:text-rose-400">
              Sign out
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`h-1.5 rounded-full transition ${s <= wizardStep ? 'bg-cyan-400' : 'bg-slate-800'}`}
              />
            ))}
          </div>

          {wizardStep === 1 && (
            <div className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Account Label</label>
                  <input
                    type="text"
                    value={wizardBank.account_name}
                    onChange={(e) => setWizardBank({ ...wizardBank, account_name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Bank / Institution Name</label>
                  <input
                    type="text"
                    value={wizardBank.institution}
                    onChange={(e) => setWizardBank({ ...wizardBank, institution: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm"
                  />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Account Type</label>
                  <select
                    value={wizardBank.account_type}
                    onChange={(e) => setWizardBank({ ...wizardBank, account_type: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm"
                  >
                    <option value="bank">Checking / Salary Bank</option>
                    <option value="savings">Savings Account</option>
                    <option value="cash">Cash Wallet</option>
                    <option value="credit">Credit Card</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">
                    Current Available Balance ({CURRENCY_SYMBOLS[currency] || '₹'})
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={wizardBank.opening_balance}
                    onChange={(e) => setWizardBank({ ...wizardBank, opening_balance: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {wizardStep === 2 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Primary Income Source</label>
                <input
                  type="text"
                  value={wizardSalary.source}
                  onChange={(e) => setWizardSalary({ ...wizardSalary, source: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm"
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">
                    Monthly Salary / Allowance ({CURRENCY_SYMBOLS[currency] || '₹'})
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={wizardSalary.amount}
                    onChange={(e) => setWizardSalary({ ...wizardSalary, amount: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Latest Credit Date</label>
                  <input
                    type="date"
                    value={wizardSalary.credit_date}
                    onChange={(e) => setWizardSalary({ ...wizardSalary, credit_date: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {wizardStep === 3 && (
            <div className="space-y-3">
              <p className="text-xs text-slate-400">
                Add any expenses you have already made this month so your budgets and insights start accurately.
              </p>
              {wizardExpenses.map((exp, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <input
                    placeholder="Description"
                    value={exp.description}
                    onChange={(e) => {
                      const copy = [...wizardExpenses];
                      copy[idx].description = e.target.value;
                      setWizardExpenses(copy);
                    }}
                    className="col-span-5 px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs"
                  />
                  <select
                    value={exp.category}
                    onChange={(e) => {
                      const copy = [...wizardExpenses];
                      copy[idx].category = e.target.value;
                      setWizardExpenses(copy);
                    }}
                    className="col-span-3 px-2 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs"
                  >
                    {['Food', 'Transport', 'Shopping', 'Bills', 'Health', 'Education', 'Entertainment', 'Other'].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    placeholder="Amount"
                    value={exp.amount}
                    onChange={(e) => {
                      const copy = [...wizardExpenses];
                      copy[idx].amount = e.target.value;
                      setWizardExpenses(copy);
                    }}
                    className="col-span-3 px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setWizardExpenses(wizardExpenses.filter((_, i) => i !== idx))}
                    className="col-span-1 text-slate-500 hover:text-rose-400 flex justify-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setWizardExpenses([
                    ...wizardExpenses,
                    { description: '', amount: '', category: 'Food', payment_method: 'UPI', date: new Date().toISOString().slice(0, 10) },
                  ])
                }
                className="text-xs text-cyan-400 font-semibold flex items-center gap-1.5 hover:underline"
              >
                <Plus className="w-3.5 h-3.5" /> Add another expense row
              </button>
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t border-slate-800">
            {wizardStep > 1 ? (
              <button
                type="button"
                onClick={() => setWizardStep(wizardStep - 1)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 text-xs font-semibold flex items-center gap-1.5"
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>
            ) : (
              <div />
            )}

            {wizardStep < 3 ? (
              <button
                type="button"
                onClick={() => setWizardStep(wizardStep + 1)}
                className="px-5 py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs flex items-center gap-1.5"
              >
                Continue <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={wizardSaving}
                onClick={handleCompleteOnboarding}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold text-xs flex items-center gap-1.5"
              >
                {wizardSaving ? 'Saving...' : 'Launch My Dashboard'}
                <CheckCircle2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 4. MAIN AUTHENTICATED WORKSPACE
  // =========================================================================
  const navTabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard, tourId: 'nav-overview' },
    { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight, badge: transactions.length, tourId: 'nav-transactions' },
    { id: 'analytics', label: 'Category Analytics', icon: PieChartIcon, tourId: 'nav-analytics' },
    { id: 'budgets', label: 'Budgets & Goals', icon: Target, tourId: 'nav-budgets' },
    { id: 'recurring', label: 'Recurring & Accounts', icon: Repeat, tourId: 'nav-recurring' },
    { id: 'assistant', label: 'Ask Penny (AI)', icon: Bot, tourId: 'nav-assistant' },
    { id: 'settings', label: 'Profile & Activity', icon: Settings, tourId: 'nav-settings' },
  ];

  const selectedCategoryObj =
    categories.find((c) => Number(c.category_id) === Number(selectedCategoryId)) || categories[0];

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <div className={`min-h-screen bg-[#060b14] text-slate-100 flex ${rootThemeClass}`}>
      {/* Dimmed Backdrop during Interactive Walking Robot Walkthrough */}
      {tourOpen && (
        <div className="fixed inset-0 bg-black/65 backdrop-blur-[2px] z-30 transition-opacity" />
      )}

      {/* Full-Bodied Walking & Pointing Penny Robot Guide */}
      {activeTourStep && (
        <div
          style={{
            top: `${robotCoords.top}px`,
            left: `${robotCoords.left}px`,
            transition: 'top 0.7s cubic-bezier(0.22, 1, 0.36, 1), left 0.7s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className={`fixed z-50 w-[92vw] max-w-[440px] flex items-end gap-3 ${
            robotCoords.pointDirection === 'right' ? 'flex-row-reverse' : 'flex-row'
          }`}
        >
          {/* Animated Full-Bodied Robot Character */}
          <PennyRobotCharacter
            isWalking={isRobotWalking}
            pointDirection={robotCoords.pointDirection}
          />

          {/* Speech Bubble Card */}
          <div className="flex-1 rounded-3xl bg-slate-900 border-2 border-cyan-400 p-4 shadow-2xl shadow-cyan-500/30 space-y-3">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-400">
                  Penny Guide • {tourStep + 1} / {WALKTHROUGH_STEPS.length}
                </span>
                <button
                  type="button"
                  onClick={closeTour}
                  className="text-xs font-bold text-slate-400 hover:text-rose-400 cursor-pointer"
                >
                  Skip Tour
                </button>
              </div>
              <h3 className="text-sm font-extrabold text-white">{activeTourStep.title}</h3>
              <p className="text-xs text-slate-300 leading-relaxed">{activeTourStep.message}</p>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800">
              <div className="flex gap-1.5">
                {WALKTHROUGH_STEPS.map((_, i) => (
                  <span
                    key={i}
                    className={`h-1.5 rounded-full transition-all ${
                      i === tourStep ? 'w-5 bg-cyan-400' : 'w-1.5 bg-slate-700'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-2">
                {tourStep > 0 && (
                  <button
                    type="button"
                    onClick={() => setTourStep(tourStep - 1)}
                    className="px-3 py-1 rounded-xl bg-slate-800 text-xs font-semibold text-slate-200 cursor-pointer"
                  >
                    Back
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (tourStep < WALKTHROUGH_STEPS.length - 1) {
                      setTourStep(tourStep + 1);
                    } else {
                      closeTour();
                    }
                  }}
                  className="px-3.5 py-1 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 font-extrabold text-xs cursor-pointer"
                >
                  {tourStep < WALKTHROUGH_STEPS.length - 1 ? 'Next →' : 'Got It!'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast Feedback */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-slate-900 border border-cyan-500/40 text-cyan-200 text-xs font-semibold shadow-2xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          {toast}
        </div>
      )}

      {/* Sidebar */}
      <aside className={`w-64 hidden lg:flex flex-col bg-[#080e1a] border-r border-slate-800/80 p-5 fixed inset-y-0 left-0 ${tourOpen ? 'z-40' : 'z-20'}`}>
        <button
          type="button"
          onClick={handleLogout}
          title="Return to Welcome Screen"
          className="flex items-center gap-3 pb-7 text-left group cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-emerald-400 text-slate-950 font-black flex items-center justify-center group-hover:scale-105 transition">
            SW
          </div>
          <div>
            <span className="font-bold text-base text-white tracking-tight group-hover:text-cyan-300 transition">
              SpendWise
            </span>
            <span className="block text-[10px] uppercase tracking-widest text-slate-500">
              Personal Finance
            </span>
          </div>
        </button>

        <nav className="space-y-1.5 flex-1">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            const spotlight = isHighlighted(tab.tourId);
            return (
              <button
                key={tab.id}
                data-tour={tab.tourId}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  spotlight
                    ? 'ring-2 ring-cyan-400 bg-cyan-500/25 text-white shadow-lg shadow-cyan-500/30 scale-[1.03]'
                    : active
                    ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </span>
                {tab.badge !== undefined && (
                  <span className="px-2 py-0.5 rounded-md bg-slate-800 text-[10px] text-slate-300">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-slate-800/80 space-y-2.5">
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
            <p className="text-xs font-bold text-white truncate">{user.full_name}</p>
            <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
            <span className="inline-block mt-1.5 px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[10px] font-semibold">
              Currency: {currency}
            </span>
          </div>

          {user.email !== 'aarav.sharma@spendwise.io' && (
            <button
              type="button"
              onClick={handleSwitchToDemo}
              disabled={authLoading}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-xs font-semibold text-cyan-300 transition cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5" />
              {authLoading ? 'Opening Demo...' : 'Switch to Demo Account'}
            </button>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-900 hover:bg-rose-500/10 hover:text-rose-400 border border-slate-800 text-xs font-semibold text-slate-400 transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Switch Account / Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:ml-64 flex flex-col min-w-0">
        {/* Topbar */}
        <header className={`h-16 bg-[#080e1a]/90 backdrop-blur-md border-b border-slate-800/80 px-4 md:px-8 flex items-center justify-between sticky top-0 ${tourOpen ? 'z-40' : 'z-10'}`}>
          <div className="flex items-center gap-3">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-200 outline-none"
            >
              <option value="all">All Recorded Months</option>
              {availableMonths.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>

            <button
              onClick={() => loadWorkspace(true)}
              title="Refresh data"
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-cyan-400 transition cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin text-cyan-400' : ''}`} />
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Mobile Tab Switcher */}
            <select
              value={activeTab}
              onChange={(e) => setActiveTab(e.target.value)}
              className="lg:hidden px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200"
            >
              {navTabs.map((t) => (
                <option key={t.id} value={t.id}>{t.label}</option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleLogout}
              title="Switch Account or Return to Start"
              className="lg:hidden px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 hover:text-cyan-400"
            >
              Switch
            </button>

            {/* Light / Dark Mode Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:border-cyan-500/40 transition cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" />
                  <span className="hidden sm:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-slate-700" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              )}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen(!notifOpen)}
                className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:border-cyan-500/40 relative cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-[10px] font-bold flex items-center justify-center text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-slate-900 border border-slate-800 p-4 shadow-2xl z-30 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">Notifications</span>
                    <button
                      type="button"
                      onClick={handleMarkAllNotificationsRead}
                      className="text-[11px] text-cyan-400 hover:underline cursor-pointer"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-slate-500">No notifications yet.</p>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.notification_id}
                          className={`p-2.5 rounded-xl border ${
                            n.is_read
                              ? 'bg-slate-950/50 border-slate-800/50 opacity-70'
                              : 'bg-slate-950 border-cyan-500/30'
                          }`}
                        >
                          <p className="text-xs font-semibold text-slate-200">{n.title}</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              data-tour="add-tx-btn"
              onClick={openCreateTxModal}
              className={`px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-cyan-500/20 cursor-pointer transition ${
                isHighlighted('add-tx-btn') ? 'ring-4 ring-white scale-105 relative z-50' : ''
              }`}
            >
              <Plus className="w-4 h-4" /> Add Transaction
            </button>
          </div>
        </header>

        {/* Workspace Body */}
        <main className="p-4 md:p-8 max-w-7xl w-full mx-auto space-y-6">
          {loadingWorkspace ? (
            <div className="py-24 text-center space-y-3">
              <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin mx-auto" />
              <p className="text-sm text-slate-400">Loading your money dashboard...</p>
            </div>
          ) : (
            <>
              {/* ==================== TAB 1: OVERVIEW ==================== */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div>
                    <h1 className="text-2xl font-extrabold text-white">
                      Good evening, {user.full_name.split(' ')[0]}
                    </h1>
                    <p className="text-xs text-slate-400 mt-1">
                      Here is your latest income, spending, and savings summary.
                    </p>
                  </div>

                  {/* KPI Cards */}
                  <div
                    data-tour="overview-kpis"
                    className={`grid sm:grid-cols-2 xl:grid-cols-4 gap-4 rounded-2xl transition ${
                      isHighlighted('overview-kpis') ? 'relative z-40 ring-4 ring-cyan-400 p-2 bg-slate-950/60' : ''
                    }`}
                  >
                    <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Total Income</span>
                        <span className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
                          <ArrowDownLeft className="w-4 h-4" />
                        </span>
                      </div>
                      <p className="text-2xl font-extrabold text-white">{formatMoney(totalIncome, currency)}</p>
                      <p className="text-[11px] text-emerald-400">Money received</p>
                    </div>

                    <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Total Expenses</span>
                        <span className="p-2 rounded-lg bg-orange-500/10 text-orange-400">
                          <ArrowUpRight className="w-4 h-4" />
                        </span>
                      </div>
                      <p className="text-2xl font-extrabold text-white">{formatMoney(totalExpense, currency)}</p>
                      <p className="text-[11px] text-slate-400">
                        Across {periodTransactions.filter((t) => t.transaction_type === 'expense').length} transactions
                      </p>
                    </div>

                    <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Net Savings</span>
                        <span className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400">
                          <TrendingUp className="w-4 h-4" />
                        </span>
                      </div>
                      <p className="text-2xl font-extrabold text-white">{formatMoney(netSavings, currency)}</p>
                      <p className="text-[11px] text-cyan-400">{savingsRate}% savings rate</p>
                    </div>

                    <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Active Accounts</span>
                        <span className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
                          <Wallet className="w-4 h-4" />
                        </span>
                      </div>
                      <p className="text-2xl font-extrabold text-white">
                        {formatMoney(
                          accounts.reduce((s, a) => s + Number(a.opening_balance || 0), 0),
                          currency
                        )}
                      </p>
                      <p className="text-[11px] text-slate-400">{accounts.length} linked accounts</p>
                    </div>
                  </div>

                  {/* Charts Row */}
                  <div className="grid lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-7 p-6 rounded-2xl bg-slate-900/90 border border-slate-800">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h2 className="text-sm font-bold text-white">Cash Flow Trend</h2>
                          <p className="text-xs text-slate-400">Income vs. expenses comparison</p>
                        </div>
                      </div>
                      <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={cashflowChartData} margin={{ top: 10, right: 16, left: 14, bottom: 22 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                            <XAxis dataKey="label" stroke="#94a3b8" fontSize={11}>
                              <Label
                                value={selectedMonth === 'all' ? 'Month' : 'Period of Month'}
                                offset={-12}
                                position="insideBottom"
                                fill="#94a3b8"
                                fontSize={11}
                              />
                            </XAxis>
                            <YAxis stroke="#94a3b8" fontSize={11} width={65}>
                              <Label
                                value={`Amount (${CURRENCY_SYMBOLS[currency] || '₹'})`}
                                angle={-90}
                                position="insideLeft"
                                style={{ textAnchor: 'middle', fill: '#94a3b8', fontSize: 11 }}
                              />
                            </YAxis>
                            <Tooltip
                              cursor={false}
                              contentStyle={{
                                backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff',
                                borderColor: theme === 'dark' ? '#1e293b' : '#cbd5e1',
                                borderRadius: '12px',
                                color: theme === 'dark' ? '#f8fafc' : '#0f172a',
                              }}
                              formatter={(v) => formatMoney(v, currency)}
                            />
                            <Legend verticalAlign="top" height={28} />
                            <Bar dataKey="income" name="Income" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={44} />
                            <Bar dataKey="expense" name="Expenses" fill="#f97316" radius={[6, 6, 0, 0]} maxBarSize={44} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="lg:col-span-5 p-6 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-col justify-between">
                      <div>
                        <h2 className="text-sm font-bold text-white">Spending by Category</h2>
                        <p className="text-xs text-slate-400">Click any category to see weekly or monthly trends</p>
                      </div>
                      <div className="h-48">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={categoryBreakdown}
                              dataKey="spent"
                              nameKey="name"
                              innerRadius={52}
                              outerRadius={78}
                              paddingAngle={3}
                            >
                              {categoryBreakdown.map((c) => (
                                <Cell key={c.category_id} fill={c.color || '#38bdf8'} />
                              ))}
                            </Pie>
                            <Tooltip
                              contentStyle={{
                                backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff',
                                borderColor: theme === 'dark' ? '#1e293b' : '#cbd5e1',
                                borderRadius: '12px',
                                color: theme === 'dark' ? '#f8fafc' : '#0f172a',
                              }}
                              formatter={(v) => formatMoney(v, currency)}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="space-y-2">
                        {categoryBreakdown.slice(0, 4).map((c) => (
                          <button
                            key={c.category_id}
                            onClick={() => {
                              setSelectedCategoryId(c.category_id);
                              setActiveTab('analytics');
                            }}
                            className="w-full flex items-center justify-between text-xs hover:bg-slate-800/60 p-1.5 rounded-lg transition"
                          >
                            <span className="flex items-center gap-2 text-slate-300">
                              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                              {c.name}
                            </span>
                            <span className="font-bold text-white">{formatMoney(c.spent, currency)}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Recent Transactions */}
                  <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-sm font-bold text-white">Recent Activity</h2>
                      <button
                        onClick={() => setActiveTab('transactions')}
                        className="text-xs text-cyan-400 font-semibold hover:underline"
                      >
                        View all ({transactions.length}) →
                      </button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-400">
                            <th className="py-2.5">Description</th>
                            <th className="py-2.5">Category</th>
                            <th className="py-2.5">Method</th>
                            <th className="py-2.5">Date</th>
                            <th className="py-2.5 text-right">Amount</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60">
                          {periodTransactions.slice(0, 6).map((tx) => (
                            <tr key={tx.transaction_id} className="hover:bg-slate-800/30">
                              <td className="py-3 font-semibold text-slate-200">{tx.description}</td>
                              <td className="py-3">
                                <span className="px-2 py-1 rounded-md bg-slate-800 text-slate-300">
                                  {tx.category_name}
                                </span>
                              </td>
                              <td className="py-3 text-slate-400">{tx.payment_method}</td>
                              <td className="py-3 text-slate-400">{formatShortDate(tx.transaction_date)}</td>
                              <td
                                className={`py-3 text-right font-bold ${
                                  tx.transaction_type === 'income' ? 'text-emerald-400' : 'text-slate-100'
                                }`}
                              >
                                {tx.transaction_type === 'income' ? '+' : '-'}
                                {formatMoney(tx.amount, currency)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* ==================== TAB 2: TRANSACTIONS ==================== */}
              {activeTab === 'transactions' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h1 className="text-2xl font-extrabold text-white">All Transactions</h1>
                      <p className="text-xs text-slate-400">Add, edit, tag, or delete your income and expenses</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800">
                        <Search className="w-3.5 h-3.5 text-slate-400" />
                        <input
                          placeholder="Search description, tag..."
                          value={txSearch}
                          onChange={(e) => setTxSearch(e.target.value)}
                          className="bg-transparent text-xs text-white outline-none w-44"
                        />
                      </div>
                      <select
                        value={txTypeFilter}
                        onChange={(e) => setTxTypeFilter(e.target.value)}
                        className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200"
                      >
                        <option value="all">All Types</option>
                        <option value="income">Income Only</option>
                        <option value="expense">Expenses Only</option>
                      </select>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-slate-900/90 border border-slate-800 overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="bg-slate-950/60 border-b border-slate-800 text-slate-400">
                            <th className="p-4">Description &amp; Tags</th>
                            <th className="p-4">Category</th>
                            <th className="p-4">Account / Method</th>
                            <th className="p-4">Date</th>
                            <th className="p-4 text-right">Amount</th>
                            <th className="p-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/70">
                          {filteredTransactions.length === 0 ? (
                            <tr>
                              <td colSpan={6} className="p-8 text-center text-slate-500">
                                No matching transactions found.
                              </td>
                            </tr>
                          ) : (
                            filteredTransactions.map((tx) => (
                              <tr key={tx.transaction_id} className="hover:bg-slate-800/30">
                                <td className="p-4">
                                  <p className="font-bold text-slate-200">{tx.description}</p>
                                  {Array.isArray(tx.tags) && tx.tags.length > 0 && (
                                    <div className="flex flex-wrap gap-1 mt-1">
                                      {tx.tags.map((tag) => (
                                        <span
                                          key={tag}
                                          className="px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-300 text-[10px]"
                                        >
                                          #{tag}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                </td>
                                <td className="p-4">
                                  <span
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-medium"
                                    style={{
                                      backgroundColor: `${tx.category_color || '#38bdf8'}20`,
                                      color: tx.category_color || '#38bdf8',
                                    }}
                                  >
                                    {tx.category_name}
                                  </span>
                                </td>
                                <td className="p-4 text-slate-400">
                                  {tx.account_name || 'Primary'} · {tx.payment_method}
                                </td>
                                <td className="p-4 text-slate-400">{formatShortDate(tx.transaction_date)}</td>
                                <td
                                  className={`p-4 text-right font-extrabold ${
                                    tx.transaction_type === 'income' ? 'text-emerald-400' : 'text-white'
                                  }`}
                                >
                                  {tx.transaction_type === 'income' ? '+' : '-'}
                                  {formatMoney(tx.amount, currency)}
                                </td>
                                <td className="p-4 text-right">
                                  <div className="inline-flex items-center gap-1">
                                    <button
                                      onClick={() => openEditTxModal(tx)}
                                      className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-cyan-400"
                                    >
                                      <Edit3 className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteTransaction(tx.transaction_id)}
                                      className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-rose-400"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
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
                </div>
              )}

              {/* ==================== TAB 3: CATEGORY ANALYTICS ==================== */}
              {activeTab === 'analytics' && (
                <div className="space-y-6">
                  <div>
                    <h1 className="text-2xl font-extrabold text-white">Category Spending &amp; Income Insights</h1>
                    <p className="text-xs text-slate-400">
                      Select any category below to view your weekly and monthly totals
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                    {categories.map((cat) => {
                      const active = Number(cat.category_id) === Number(selectedCategoryId);
                      const catTotal = transactions
                        .filter((t) => Number(t.category_id) === Number(cat.category_id))
                        .reduce((s, t) => s + Number(t.amount), 0);
                      return (
                        <button
                          key={cat.category_id}
                          onClick={() => setSelectedCategoryId(cat.category_id)}
                          className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                            active
                              ? 'bg-slate-900 border-cyan-400 shadow-lg shadow-cyan-500/10'
                              : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: cat.color || '#38bdf8' }}
                            />
                            <span className="text-[10px] uppercase text-slate-500">{cat.category_type}</span>
                          </div>
                          <p className="text-xs font-bold text-white truncate">{cat.name}</p>
                          <p className="text-sm font-extrabold text-slate-300 mt-1">
                            {formatMoney(catTotal, currency)}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {selectedCategoryObj && (
                    <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-6">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <h2 className="text-lg font-bold text-white">
                            {selectedCategoryObj.name} — Trend Breakdown
                          </h2>
                          <p className="text-xs text-slate-400">
                            Switch between weekly and monthly totals
                          </p>
                        </div>
                        <div className="inline-flex rounded-xl bg-slate-950 p-1 border border-slate-800">
                          <button
                            onClick={() => setDrilldownView('weekly')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                              drilldownView === 'weekly' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400'
                            }`}
                          >
                            Weekly
                          </button>
                          <button
                            onClick={() => setDrilldownView('monthly')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                              drilldownView === 'monthly' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400'
                            }`}
                          >
                            Monthly
                          </button>
                        </div>
                      </div>

                      {drilldownSeries.length === 0 ? (
                        <div className="h-56 flex items-center justify-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-2xl">
                          No recorded items in {selectedCategoryObj.name} yet.
                        </div>
                      ) : (
                        <div className="h-72">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={drilldownSeries} margin={{ top: 10, right: 16, left: 14, bottom: 22 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                              <XAxis dataKey="label" stroke="#94a3b8" fontSize={11}>
                                <Label
                                  value={drilldownView === 'weekly' ? 'Week Starting' : 'Month'}
                                  offset={-12}
                                  position="insideBottom"
                                  fill="#94a3b8"
                                  fontSize={11}
                                />
                              </XAxis>
                              <YAxis stroke="#94a3b8" fontSize={11} width={65}>
                                <Label
                                  value={`Total (${CURRENCY_SYMBOLS[currency] || '₹'})`}
                                  angle={-90}
                                  position="insideLeft"
                                  style={{ textAnchor: 'middle', fill: '#94a3b8', fontSize: 11 }}
                                />
                              </YAxis>
                              <Tooltip
                                cursor={false}
                                contentStyle={{
                                  backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff',
                                  borderColor: theme === 'dark' ? '#1e293b' : '#cbd5e1',
                                  borderRadius: '12px',
                                  color: theme === 'dark' ? '#f8fafc' : '#0f172a',
                                }}
                                formatter={(v) => formatMoney(v, currency)}
                              />
                              <Bar
                                dataKey="total"
                                name={selectedCategoryObj.name}
                                fill={selectedCategoryObj.color || '#38bdf8'}
                                radius={[6, 6, 0, 0]}
                                maxBarSize={48}
                              />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* ==================== TAB 4: BUDGETS & GOALS ==================== */}
              {activeTab === 'budgets' && (
                <div className="space-y-8">
                  <div className="space-y-4">
                    <div>
                      <h1 className="text-2xl font-extrabold text-white">Monthly Category Budgets</h1>
                      <p className="text-xs text-slate-400">
                        Set spending limits and track how much you have left each month
                      </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {categories
                        .filter((c) => c.category_type === 'expense')
                        .map((cat) => {
                          const row = budgetsVsActual.find(
                            (b) => Number(b.category_id) === Number(cat.category_id)
                          );
                          const limit = Number(row?.budget_amount || 0);
                          const spent = Number(row?.actual_spent || 0);
                          const pct = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;

                          return (
                            <div
                              key={cat.category_id}
                              className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-sm text-white">{cat.name}</span>
                                <button
                                  onClick={() => {
                                    setBudgetModal(cat);
                                    setBudgetAmountInput(String(limit || 3000));
                                  }}
                                  className="text-xs text-cyan-400 hover:underline"
                                >
                                  {limit > 0 ? 'Edit Limit' : '+ Set Limit'}
                                </button>
                              </div>
                              <div className="flex items-baseline justify-between">
                                <span className="text-lg font-extrabold text-white">
                                  {formatMoney(spent, currency)}
                                </span>
                                <span className="text-xs text-slate-400">
                                  of {limit > 0 ? formatMoney(limit, currency) : 'No limit'}
                                </span>
                              </div>
                              <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                                <div
                                  className="h-full rounded-full transition-all"
                                  style={{
                                    width: `${pct}%`,
                                    backgroundColor: pct >= 100 ? '#ef4444' : pct >= 80 ? '#f59e0b' : cat.color || '#10b981',
                                  }}
                                />
                              </div>
                              <div className="flex justify-between text-[11px] text-slate-400">
                                <span>{pct}% used</span>
                                <span>{limit > 0 ? `${formatMoney(limit - spent, currency)} left` : 'Not set'}</span>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </div>

                  {/* Savings Goals Section */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-xl font-extrabold text-white">Savings Goals</h2>
                        <p className="text-xs text-slate-400">Track progress and add savings toward your targets</p>
                      </div>
                      <button
                        onClick={() => setGoalModalOpen(true)}
                        className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs flex items-center gap-1.5"
                      >
                        <Plus className="w-4 h-4" /> New Goal
                      </button>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      {goals.map((g) => {
                        const pct = Math.min(
                          100,
                          Math.round((Number(g.current_amount) / (Number(g.target_amount) || 1)) * 100)
                        );
                        return (
                          <div
                            key={g.goal_id}
                            className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4"
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <h3 className="font-bold text-base text-white">{g.goal_name}</h3>
                                <p className="text-xs text-slate-400">
                                  Target date: {g.target_date ? formatShortDate(g.target_date) : 'Flexible'}
                                </p>
                              </div>
                              <button
                                onClick={() => {
                                  setContributeModal(g);
                                  setContributeAmount('2000');
                                }}
                                className="px-3 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 text-xs font-bold"
                              >
                                + Add Money
                              </button>
                            </div>
                            <div className="flex justify-between text-xs">
                              <span className="font-bold text-white">{formatMoney(g.current_amount, currency)}</span>
                              <span className="text-slate-400">Target: {formatMoney(g.target_amount, currency)}</span>
                            </div>
                            <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                              <div className="h-full rounded-full bg-emerald-400" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* ==================== TAB 5: RECURRING & ACCOUNTS ==================== */}
              {activeTab === 'recurring' && (
                <div className="space-y-8">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h1 className="text-2xl font-extrabold text-white">Bank Accounts &amp; Wallets</h1>
                        <p className="text-xs text-slate-400">Manage your connected bank accounts, wallets, and cards</p>
                      </div>
                      <button
                        onClick={() => setAccountModalOpen(true)}
                        className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs flex items-center gap-1.5"
                      >
                        <Plus className="w-4 h-4" /> Add Account
                      </button>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {accounts.map((acc) => (
                        <div key={acc.account_id} className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs uppercase font-bold text-cyan-400">{acc.account_type}</span>
                            <Landmark className="w-4 h-4 text-slate-500" />
                          </div>
                          <h3 className="text-base font-bold text-white">{acc.account_name}</h3>
                          <p className="text-xs text-slate-400">{acc.institution || 'Personal Account'}</p>
                          <p className="text-xl font-extrabold text-white pt-2">
                            {formatMoney(acc.opening_balance, currency)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h2 className="text-xl font-extrabold text-white">Recurring Schedules</h2>
                      <p className="text-xs text-slate-400">Post scheduled salaries, rent, or subscriptions in one click</p>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      {recurring.map((rec) => (
                        <div
                          key={rec.recurring_id}
                          className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between"
                        >
                          <div>
                            <p className="font-bold text-sm text-white">{rec.description}</p>
                            <p className="text-xs text-slate-400 mt-0.5">
                              {rec.frequency} · Next due: {formatShortDate(rec.next_due_date)}
                            </p>
                            <p
                              className={`text-sm font-extrabold mt-1 ${
                                rec.transaction_type === 'income' ? 'text-emerald-400' : 'text-orange-400'
                              }`}
                            >
                              {formatMoney(rec.amount, currency)}
                            </p>
                          </div>
                          <button
                            onClick={() => handleRunRecurring(rec.recurring_id)}
                            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-cyan-500 hover:text-slate-950 text-xs font-bold transition"
                          >
                            Post Now
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ==================== TAB 6: PENNY AI ASSISTANT ==================== */}
              {activeTab === 'assistant' && (
                <div className="grid lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-8 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-col h-[74vh] overflow-hidden">
                    <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-cyan-400 to-emerald-400 text-slate-950 flex items-center justify-center shadow-lg shadow-cyan-500/20">
                          <Bot className="w-5 h-5" />
                        </div>
                        <div>
                          <h2 className="text-sm font-extrabold text-white flex items-center gap-2">
                            Penny · Smart Expense Helper
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[10px]">
                              Online
                            </span>
                          </h2>
                          <p className="text-xs text-slate-400">
                            Here to help you track and save money
                          </p>
                        </div>
                      </div>

                      <div className="hidden sm:flex gap-2">
                        {['Highest category?', 'Recent expenses'].map((promptText) => (
                          <button
                            key={promptText}
                            type="button"
                            onClick={() => setAiInput(promptText)}
                            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300 transition"
                          >
                            {promptText}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex-1 p-5 overflow-y-auto space-y-3">
                      {aiMessages.map((msg, idx) => (
                        <div
                          key={idx}
                          className={`max-w-[82%] px-4 py-3 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                            msg.role === 'user'
                              ? 'ml-auto bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-semibold rounded-br-sm'
                              : 'bg-slate-950 border border-slate-800 text-slate-200 rounded-bl-sm'
                          }`}
                        >
                          {msg.text}
                        </div>
                      ))}
                      {aiSending && (
                        <div className="max-w-[60%] px-4 py-3 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-cyan-400 animate-pulse">
                          Penny is checking your numbers...
                        </div>
                      )}
                    </div>

                    <form
                      onSubmit={handleSendAiMessage}
                      className="p-4 border-t border-slate-800 bg-slate-950/60 flex gap-2"
                    >
                      <input
                        type="text"
                        placeholder='Ask Penny or type "Spent ₹180 on Food for snacks"...'
                        value={aiInput}
                        onChange={(e) => setAiInput(e.target.value)}
                        className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white outline-none focus:border-cyan-500"
                      />
                      <button
                        type="submit"
                        disabled={aiSending || !aiInput.trim()}
                        className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" /> Send
                      </button>
                    </form>
                  </div>

                  <div className="lg:col-span-4 space-y-4">
                    <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-xl bg-cyan-500/15 text-cyan-400">
                          <Upload className="w-4 h-4" />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-white">CSV / Excel Analyzer</h3>
                          <p className="text-[11px] text-slate-400">Upload bank or expense sheets</p>
                        </div>
                      </div>

                      <input
                        type="file"
                        accept=".csv,.xlsx"
                        onChange={(e) => setAiFile(e.target.files?.[0] || null)}
                        className="w-full text-xs text-slate-300 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-slate-800 file:text-cyan-400 hover:file:bg-slate-700"
                      />

                      <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={aiImportToLedger}
                          onChange={(e) => setAiImportToLedger(e.target.checked)}
                          className="rounded accent-cyan-500"
                        />
                        Also save these expenses to my account
                      </label>

                      <button
                        type="button"
                        disabled={!aiFile || aiUploading}
                        onClick={handleUploadAiFile}
                        className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs disabled:opacity-50 transition cursor-pointer"
                      >
                        {aiUploading ? 'Checking File...' : 'Check Statement'}
                      </button>
                    </div>

                    <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
                      <h4 className="text-xs font-bold text-white">Try asking Penny:</h4>
                      <ul className="text-xs text-slate-400 space-y-1.5">
                        <li>• &ldquo;Spent ₹320 on Food for dinner&rdquo;</li>
                        <li>• &ldquo;What is my highest spending category?&rdquo;</li>
                        <li>• &ldquo;How much have I spent on Transport?&rdquo;</li>
                        <li>• &ldquo;Give me 3 tips to save more this month&rdquo;</li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {/* ==================== TAB 7: PROFILE & ACTIVITY ==================== */}
              {activeTab === 'settings' && (
                <div className="grid lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-5 p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
                    <h2 className="text-lg font-bold text-white">Profile &amp; Currency Settings</h2>
                    <form onSubmit={handleUpdateProfile} className="space-y-4">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Full Name</label>
                        <input
                          value={profileForm.full_name}
                          onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Email</label>
                        <input
                          value={profileForm.email}
                          onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Display Currency</label>
                        <select
                          value={profileForm.currency_code}
                          onChange={(e) => setProfileForm({ ...profileForm, currency_code: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm"
                        >
                          <option value="INR">INR (₹)</option>
                          <option value="USD">USD ($)</option>
                          <option value="EUR">EUR (€)</option>
                          <option value="GBP">GBP (£)</option>
                        </select>
                      </div>
                      <button
                        type="submit"
                        className="w-full py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs"
                      >
                        Save Profile Changes
                      </button>
                    </form>
                  </div>

                  <div className="lg:col-span-7 p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
                    <h2 className="text-lg font-bold text-white">Recent Account Activity</h2>
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                      {auditLogs.length === 0 ? (
                        <p className="text-xs text-slate-500">No recorded changes yet.</p>
                      ) : (
                        auditLogs.map((log) => (
                          <div
                            key={log.audit_id}
                            className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 flex items-center justify-between text-xs"
                          >
                            <div>
                              <span className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 font-bold mr-2">
                                {log.action}
                              </span>
                              <span className="text-slate-300">
                                {log.details?.description || log.table_name}
                              </span>
                            </div>
                            <span className="text-slate-500 text-[11px]">
                              {new Date(log.changed_at).toLocaleString()}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* ==================== POPPING AI ROBOT MASCOT: PENNY ==================== */}
      {activeTab !== 'assistant' && (
        <button
          type="button"
          data-tour="penny-fab"
          onClick={() => setActiveTab('assistant')}
          title="Chat with Penny, your SpendWise helper!"
          className={`fixed bottom-6 right-6 group flex items-center gap-3 pl-3.5 pr-4 py-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-extrabold text-xs shadow-2xl shadow-cyan-500/30 hover:scale-105 active:scale-95 transition-all duration-300 animate-bounce cursor-pointer ${
            isHighlighted('penny-fab') ? 'z-50 ring-4 ring-white scale-110' : 'z-40'
          }`}
        >
          <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-slate-950 text-cyan-400 shadow-inner">
            <Bot className="w-4 h-4 group-hover:rotate-12 transition-transform" />
            <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
            </span>
          </span>
          <span className="pr-1">Ask Penny</span>
        </button>
      )}

      {/* ==================== MODAL: CREATE / EDIT TRANSACTION ==================== */}
      {txModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">
                {editingTx ? 'Edit Transaction' : 'Add New Transaction'}
              </h3>
              <button onClick={() => setTxModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveTransaction} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                {['expense', 'income'].map((tp) => (
                  <button
                    key={tp}
                    type="button"
                    onClick={() => {
                      const matchingCat = categories.find((c) => c.category_type === tp);
                      setTxForm({
                        ...txForm,
                        transaction_type: tp,
                        category_id: matchingCat?.category_id || txForm.category_id,
                      });
                    }}
                    className={`py-2 rounded-xl text-xs font-bold capitalize border ${
                      txForm.transaction_type === tp
                        ? tp === 'income'
                          ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                          : 'bg-orange-500/20 border-orange-500 text-orange-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    {tp}
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Description</label>
                <input
                  required
                  placeholder="e.g. Grocery shopping"
                  value={txForm.description}
                  onChange={(e) => setTxForm({ ...txForm, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Amount ({CURRENCY_SYMBOLS[currency] || '₹'})</label>
                  <input
                    required
                    type="number"
                    min="1"
                    step="0.01"
                    value={txForm.amount}
                    onChange={(e) => setTxForm({ ...txForm, amount: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Category</label>
                  <select
                    value={txForm.category_id}
                    onChange={(e) => setTxForm({ ...txForm, category_id: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm"
                  >
                    {categories
                      .filter((c) => c.category_type === txForm.transaction_type)
                      .map((c) => (
                        <option key={c.category_id} value={c.category_id}>
                          {c.name}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Account</label>
                  <select
                    value={txForm.account_id}
                    onChange={(e) => setTxForm({ ...txForm, account_id: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm"
                  >
                    {accounts.map((a) => (
                      <option key={a.account_id} value={a.account_id}>
                        {a.account_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Payment Method</label>
                  <select
                    value={txForm.payment_method}
                    onChange={(e) => setTxForm({ ...txForm, payment_method: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm"
                  >
                    {['UPI', 'Card', 'Cash', 'Bank Transfer'].map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Date</label>
                  <input
                    type="date"
                    value={txForm.transaction_date}
                    onChange={(e) => setTxForm({ ...txForm, transaction_date: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Tags (comma separated)</label>
                  <input
                    placeholder="Essential, Work"
                    value={txForm.tagsInput}
                    onChange={(e) => setTxForm({ ...txForm, tagsInput: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setTxModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs"
                >
                  {editingTx ? 'Save Changes' : 'Save Transaction'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: BUDGET LIMIT ==================== */}
      {budgetModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveBudget}
            className="w-full max-w-sm rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-4"
          >
            <h3 className="text-base font-bold text-white">Set Budget for {budgetModal.name}</h3>
            <input
              required
              type="number"
              min="1"
              value={budgetAmountInput}
              onChange={(e) => setBudgetAmountInput(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setBudgetModal(null)} className="px-4 py-2 rounded-xl bg-slate-800 text-xs">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs">
                Save Budget
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ==================== MODAL: NEW GOAL ==================== */}
      {goalModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateGoal}
            className="w-full max-w-sm rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-4"
          >
            <h3 className="text-base font-bold text-white">Create Savings Goal</h3>
            <input
              required
              placeholder="Goal Name (e.g. Emergency Fund)"
              value={goalForm.goal_name}
              onChange={(e) => setGoalForm({ ...goalForm, goal_name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm"
            />
            <input
              required
              type="number"
              placeholder="Target Amount"
              value={goalForm.target_amount}
              onChange={(e) => setGoalForm({ ...goalForm, target_amount: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm"
            />
            <input
              type="date"
              value={goalForm.target_date}
              onChange={(e) => setGoalForm({ ...goalForm, target_date: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setGoalModalOpen(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-xs">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs">
                Create Goal
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ==================== MODAL: GOAL CONTRIBUTION ==================== */}
      {contributeModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleContributeGoal}
            className="w-full max-w-sm rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-4"
          >
            <h3 className="text-base font-bold text-white">Add Funds to {contributeModal.goal_name}</h3>
            <input
              required
              type="number"
              min="1"
              value={contributeAmount}
              onChange={(e) => setContributeAmount(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setContributeModal(null)} className="px-4 py-2 rounded-xl bg-slate-800 text-xs">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs">
                Add Money
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ==================== MODAL: NEW ACCOUNT ==================== */}
      {accountModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateAccount}
            className="w-full max-w-sm rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-4"
          >
            <h3 className="text-base font-bold text-white">Add Financial Account</h3>
            <input
              required
              placeholder="Account Name (e.g. SBI Savings)"
              value={accountForm.account_name}
              onChange={(e) => setAccountForm({ ...accountForm, account_name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm"
            />
            <select
              value={accountForm.account_type}
              onChange={(e) => setAccountForm({ ...accountForm, account_type: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm"
            >
              <option value="bank">Bank Account</option>
              <option value="savings">Savings Account</option>
              <option value="cash">Cash Wallet</option>
              <option value="credit">Credit Card</option>
            </select>
            <input
              placeholder="Institution / Bank"
              value={accountForm.institution}
              onChange={(e) => setAccountForm({ ...accountForm, institution: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm"
            />
            <input
              type="number"
              placeholder="Opening Balance"
              value={accountForm.opening_balance}
              onChange={(e) => setAccountForm({ ...accountForm, opening_balance: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setAccountModalOpen(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-xs">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs">
                Save Account
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}