import React, { createContext, useContext, useEffect, useRef, useState, ReactNode } from 'react';
import { AppState, AppStateStatus, Linking, PermissionsAndroid, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Achievement,
  BudgetExpense,
  Goal,
  PortfolioData,
  RoundUp,
  StreakData,
  UserProfile,
} from './types';
import { Language, TRANSLATIONS } from './translations';
import {
  clearDebugLogs,
  drainPendingSpends,
  getRecentDebugLogs,
  isNativeSpendListenerAvailable,
  isNotificationAccessEnabled,
  isSmsPermissionGranted,
  ListenerDebugLog,
  openAppInfoSettings,
  openNotificationAccessSettings,
  parseSpendAlertText,
  scanRecentSms,
  subscribeToDetectedSpends,
} from './spendBridge';

const STORAGE_KEY = 'buzzit_mobile_state_v1';

export type TabId = 'home' | 'wealthlab' | 'streaks' | 'budget' | 'profile';

interface PersistedState {
  isLoggedIn: boolean;
  user: UserProfile;
  portfolio: PortfolioData;
  goals: Goal[];
  roundUps: RoundUp[];
  streak: StreakData;
  pendingInvestment: number;
  language: Language;
  budgetLimit: number;
  budgetExpenses: BudgetExpense[];
}

interface ToastState {
  title: string;
  description?: string;
}

interface BuzzitContextType {
  isLoggedIn: boolean;
  user: UserProfile;
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  portfolio: PortfolioData;
  goals: Goal[];
  addGoal: (goal: Omit<Goal, 'id'>) => void;
  topUpGoal: (id: string, amount: number) => void;
  roundUps: RoundUp[];
  addMoneyToPortfolio: (amount: number) => void;
  recordRealSpend: (amount: number, merchant: string) => boolean;
  recordPastedAlert: (alertText: string) => boolean;
  streak: StreakData;
  roundupNearest: number;
  setRoundupNearest: (val: number) => void;
  dailyDepositActive: boolean;
  setDailyDepositActive: (val: boolean) => void;
  dailyDepositAmount: number;
  setDailyDepositAmount: (val: number) => void;
  pendingInvestment: number;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  budgetLimit: number;
  setBudgetLimit: (val: number) => void;
  budgetExpenses: BudgetExpense[];
  loginWithEmail: (email: string) => void;
  toast: ToastState | null;
  showToast: (title: string, description?: string) => void;
  nativeListenerAvailable: boolean;
  notificationAccessEnabled: boolean;
  smsPermissionGranted: boolean;
  debugLogs: ListenerDebugLog[];
  refreshListenerStatus: () => Promise<void>;
  requestNotificationAccess: () => Promise<void>;
  requestSmsPermission: () => Promise<void>;
  openBuzzitAppInfo: () => Promise<void>;
  syncSmsNow: () => Promise<void>;
  clearListenerLogs: () => Promise<void>;
}

const INITIAL_ACHIEVEMENTS: Achievement[] = [
  { name: 'First Investment', unlocked: true, points: 100, icon: '🎯' },
  { name: '3 Day Streak', unlocked: true, points: 150, icon: '🔥' },
  { name: '7 Day Streak', unlocked: true, points: 300, icon: '⭐' },
  { name: '14 Day Streak', unlocked: false, points: 500, icon: '🏆' },
  { name: '30 Day Streak', unlocked: false, points: 1000, icon: '👑' },
  { name: 'Goal Achiever', unlocked: false, points: 500, icon: '🎉' },
];

const createDefaultState = (): PersistedState => ({
  isLoggedIn: true,
  user: {
    id: 'local-user',
    firstName: 'Investor',
    lastName: 'User',
    email: 'user@buzzit.ai',
    mobile: '9876543210',
    pan: 'ABCDE1234F',
    roundupNearest: 10,
    dailyDepositActive: true,
    dailyDepositAmount: 50,
  },
  portfolio: {
    totalInvested: 14280,
    currentValue: 17420,
    returnsPercent: 22.0,
  },
  goals: [],
  roundUps: [],
  streak: {
    currentStreak: 7,
    longestStreak: 12,
    lastInvestDate: new Date().toISOString().split('T')[0],
    totalRewardPoints: 1250,
    achievements: INITIAL_ACHIEVEMENTS,
  },
  pendingInvestment: 42,
  language: 'en',
  budgetLimit: 30000,
  budgetExpenses: [
    { name: 'Food & Dining', value: 4850 },
    { name: 'Shopping', value: 3200 },
    { name: 'Transport', value: 1950 },
  ],
});

const generateId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

const BuzzitContext = createContext<BuzzitContextType | undefined>(undefined);

export const BuzzitProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<PersistedState>(createDefaultState);
  const [hydrated, setHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [toast, setToast] = useState<ToastState | null>(null);
  const [notificationAccessEnabled, setNotificationAccessEnabled] = useState(false);
  const [smsPermissionGranted, setSmsPermissionGranted] = useState(false);
  const [debugLogs, setDebugLogs] = useState<ListenerDebugLog[]>([]);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  const nativeListenerAvailable = isNativeSpendListenerAvailable();

  const showToast = (title: string, description?: string) => {
    setToast({ title, description });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!active || !raw) return;
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        const defaults = createDefaultState();
        const mergedPending =
          typeof parsed.pendingInvestment === 'number'
            ? parsed.pendingInvestment
            : defaults.pendingInvestment;
        const carrySwept = Math.floor(mergedPending / 100) * 100;
        const basePortfolio = { ...defaults.portfolio, ...(parsed.portfolio || {}) };
        const totalInvested = basePortfolio.totalInvested + carrySwept;
        const currentValue = basePortfolio.currentValue + carrySwept;
        const returnsPercent =
          totalInvested > 0
            ? Number((((currentValue - totalInvested) / totalInvested) * 100).toFixed(1))
            : basePortfolio.returnsPercent;

        setState({
          ...defaults,
          ...parsed,
          user: { ...defaults.user, ...(parsed.user || {}) },
          portfolio: { totalInvested, currentValue, returnsPercent },
          pendingInvestment: mergedPending - carrySwept,
          streak: {
            ...defaults.streak,
            ...(parsed.streak || {}),
            achievements: parsed.streak?.achievements?.length
              ? parsed.streak.achievements
              : INITIAL_ACHIEVEMENTS,
          },
          goals: Array.isArray(parsed.goals) ? parsed.goals : defaults.goals,
          roundUps: Array.isArray(parsed.roundUps) ? parsed.roundUps : defaults.roundUps,
          budgetExpenses:
            Array.isArray(parsed.budgetExpenses) && parsed.budgetExpenses.length > 0
              ? parsed.budgetExpenses
              : defaults.budgetExpenses,
        });
      })
      .catch(() => {})
      .finally(() => {
        if (active) setHydrated(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state, hydrated]);

  const applyDetectedRoundUp = (
    spend: number,
    merchant: string,
    icon: string,
    source: 'manual' | 'auto' = 'auto'
  ) => {
    const nearest = stateRef.current.user.roundupNearest || 10;
    const roundedSpend = Math.round(spend);
    if (roundedSpend <= 0) return false;

    const invested = Math.ceil(roundedSpend / nearest) * nearest - roundedSpend;
    if (invested <= 0) {
      showToast(
        `Spend Recorded: ₹${roundedSpend}`,
        `${merchant} is already a multiple of ₹${nearest} (₹0 spare change).`
      );
      return true;
    }

    const newRoundUp: RoundUp = {
      id: generateId(),
      spend: roundedSpend,
      merchant,
      invested,
      icon,
      date: new Date().toISOString(),
      source,
    };

    const today = new Date().toISOString().split('T')[0];
    let sweptNow = 0;

    setState((prev) => {
      const shouldBumpStreak = prev.streak.lastInvestDate !== today;
      const nextStreak = shouldBumpStreak ? prev.streak.currentStreak + 1 : prev.streak.currentStreak;
      const rawPending = prev.pendingInvestment + invested;
      const swept = Math.floor(rawPending / 100) * 100;
      const remainingPending = rawPending - swept;
      sweptNow = swept;

      const nextInvested = prev.portfolio.totalInvested + swept;
      const nextValue = prev.portfolio.currentValue + swept;
      const nextReturns =
        nextInvested > 0
          ? Number((((nextValue - nextInvested) / nextInvested) * 100).toFixed(1))
          : prev.portfolio.returnsPercent;

      return {
        ...prev,
        roundUps: [newRoundUp, ...prev.roundUps].slice(0, 20),
        pendingInvestment: remainingPending,
        portfolio:
          swept > 0
            ? {
                totalInvested: nextInvested,
                currentValue: nextValue,
                returnsPercent: nextReturns,
              }
            : prev.portfolio,
        streak: shouldBumpStreak
          ? {
              ...prev.streak,
              currentStreak: nextStreak,
              longestStreak: Math.max(prev.streak.longestStreak, nextStreak),
              lastInvestDate: today,
              totalRewardPoints: prev.streak.totalRewardPoints + 10,
            }
          : prev.streak,
      };
    });

    if (sweptNow > 0) {
      showToast(
        `₹${sweptNow} Auto-Invested!`,
        `Round-up +₹${invested} from ${merchant} completed ₹100 sweep.`
      );
    } else {
      showToast(`Round-Up +₹${invested}`, `Recorded ₹${roundedSpend} spend at ${merchant}`);
    }
    return true;
  };

  const refreshListenerStatus = async () => {
    const [notifOn, smsOn, logs] = await Promise.all([
      isNotificationAccessEnabled(),
      isSmsPermissionGranted(),
      getRecentDebugLogs(),
    ]);
    setNotificationAccessEnabled(notifOn);
    setSmsPermissionGranted(smsOn);
    setDebugLogs(logs);
  };

  const syncNativeSpends = async (scanHours = 24) => {
    const smsOk = await isSmsPermissionGranted();
    if (smsOk) {
      await scanRecentSms(scanHours);
    }
    const pending = await drainPendingSpends();
    for (const item of pending) {
      if (item.amount > 0) {
        applyDetectedRoundUp(item.amount, item.merchant, item.merchant, 'auto');
      }
    }
    await refreshListenerStatus();
  };

  useEffect(() => {
    if (!hydrated) return;
    void syncNativeSpends(24);

    const unsubscribe = subscribeToDetectedSpends((event) => {
      if (event.amount > 0) {
        applyDetectedRoundUp(event.amount, event.merchant, event.merchant, 'auto');
      }
      void refreshListenerStatus();
    });

    const appStateSub = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        void syncNativeSpends(24);
      }
    });

    return () => {
      unsubscribe();
      appStateSub.remove();
    };
  }, [hydrated]);

  const t = (key: string) => {
    return TRANSLATIONS[state.language]?.[key] || TRANSLATIONS.en?.[key] || key;
  };

  const addGoal = (goalData: Omit<Goal, 'id'>) => {
    const newGoal: Goal = { id: generateId(), ...goalData };
    setState((prev) => ({ ...prev, goals: [...prev.goals, newGoal] }));
    showToast('Goal Created!', `Created goal "${goalData.name}"`);
  };

  const topUpGoal = (id: string, amount: number) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => (g.id === id ? { ...g, current: g.current + amount } : g)),
    }));
    showToast('Funds Added!', `₹${amount} added to your goal.`);
  };

  const addMoneyToPortfolio = (amount: number) => {
    if (amount <= 0) return;
    setState((prev) => {
      const nextInvested = prev.portfolio.totalInvested + amount;
      const nextValue = prev.portfolio.currentValue + amount;
      const nextReturns = Number((((nextValue - nextInvested) / nextInvested) * 100).toFixed(1));
      return {
        ...prev,
        portfolio: {
          totalInvested: nextInvested,
          currentValue: nextValue,
          returnsPercent: nextReturns,
        },
      };
    });
    showToast('Money Added!', `₹${amount.toLocaleString()} added to portfolio.`);
  };

  const recordRealSpend = (amount: number, merchant: string) => {
    return applyDetectedRoundUp(amount, merchant.trim() || 'UPI Spend', merchant, 'manual');
  };

  const recordPastedAlert = (alertText: string) => {
    const parsed = parseSpendAlertText(alertText);
    if (!parsed) {
      showToast('Could Not Parse Alert', 'Include a valid debit amount (e.g. Paid ₹247 to Zomato).');
      return false;
    }
    return applyDetectedRoundUp(parsed.amount, parsed.merchant, parsed.merchant, 'auto');
  };

  const setRoundupNearest = (val: number) => {
    setState((prev) => ({ ...prev, user: { ...prev.user, roundupNearest: val } }));
  };

  const setDailyDepositActive = (val: boolean) => {
    setState((prev) => ({ ...prev, user: { ...prev.user, dailyDepositActive: val } }));
  };

  const setDailyDepositAmount = (val: number) => {
    setState((prev) => ({ ...prev, user: { ...prev.user, dailyDepositAmount: val } }));
  };

  const setLanguage = (language: Language) => {
    setState((prev) => ({ ...prev, language }));
  };

  const setBudgetLimit = (budgetLimit: number) => {
    setState((prev) => ({ ...prev, budgetLimit }));
  };

  const loginWithEmail = (email: string) => {
    const localName = email.split('@')[0]?.trim() || 'Investor';
    const capitalized = localName.charAt(0).toUpperCase() + localName.slice(1);
    setState((prev) => ({
      ...prev,
      isLoggedIn: true,
      user: { ...prev.user, email, firstName: capitalized },
    }));
    showToast('Account Updated', `Signed in as ${email}`);
  };

  const openBuzzitAppInfo = async () => {
    const opened = await openAppInfoSettings();
    if (!opened) {
      await Linking.openSettings();
    }
  };

  const requestNotificationAccess = async () => {
    const opened = await openNotificationAccessSettings();
    if (!opened) {
      await Linking.openSettings();
    }
  };

  const requestSmsPermission = async () => {
    if (Platform.OS !== 'android') return;
    try {
      const results = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.RECEIVE_SMS,
        PermissionsAndroid.PERMISSIONS.READ_SMS,
      ]);
      const granted =
        results[PermissionsAndroid.PERMISSIONS.RECEIVE_SMS] === PermissionsAndroid.RESULTS.GRANTED &&
        results[PermissionsAndroid.PERMISSIONS.READ_SMS] === PermissionsAndroid.RESULTS.GRANTED;
      await refreshListenerStatus();
      if (granted) {
        await syncNativeSpends(24);
        showToast('SMS Detection Active', 'Bank & UPI debit SMS will now auto-round up.');
      } else {
        showToast(
          'SMS Restricted by Android',
          'Open Notification Access once first, then tap Open App Info → ⋮ → Allow restricted settings.'
        );
      }
    } catch {
      showToast('Permission Error', 'Could not request SMS permissions.');
    }
  };

  const syncSmsNow = async () => {
    const smsOk = await isSmsPermissionGranted();
    if (!smsOk) {
      await requestSmsPermission();
      return;
    }
    const count = await scanRecentSms(24);
    const pending = await drainPendingSpends();
    for (const item of pending) {
      if (item.amount > 0) {
        applyDetectedRoundUp(item.amount, item.merchant, item.merchant, 'auto');
      }
    }
    await refreshListenerStatus();
    if (count === 0 && pending.length === 0) {
      showToast('SMS Synced', 'No new unrecorded debit SMS in the last 24h.');
    }
  };

  const clearListenerLogs = async () => {
    await clearDebugLogs();
    setDebugLogs([]);
  };

  return (
    <BuzzitContext.Provider
      value={{
        isLoggedIn: state.isLoggedIn,
        user: state.user,
        activeTab,
        setActiveTab,
        portfolio: state.portfolio,
        goals: state.goals,
        addGoal,
        topUpGoal,
        roundUps: state.roundUps,
        addMoneyToPortfolio,
        recordRealSpend,
        recordPastedAlert,
        streak: state.streak,
        roundupNearest: state.user.roundupNearest || 10,
        setRoundupNearest,
        dailyDepositActive: state.user.dailyDepositActive,
        setDailyDepositActive,
        dailyDepositAmount: state.user.dailyDepositAmount || 50,
        setDailyDepositAmount,
        pendingInvestment: state.pendingInvestment,
        language: state.language,
        setLanguage,
        t,
        budgetLimit: state.budgetLimit,
        setBudgetLimit,
        budgetExpenses: state.budgetExpenses,
        loginWithEmail,
        toast,
        showToast,
        nativeListenerAvailable,
        notificationAccessEnabled,
        smsPermissionGranted,
        debugLogs,
        refreshListenerStatus,
        requestNotificationAccess,
        requestSmsPermission,
        openBuzzitAppInfo,
        syncSmsNow,
        clearListenerLogs,
      }}
    >
      {children}
    </BuzzitContext.Provider>
  );
};

export const useBuzzit = () => {
  const ctx = useContext(BuzzitContext);
  if (!ctx) throw new Error('useBuzzit must be used within BuzzitProvider');
  return ctx;
};
