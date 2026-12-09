"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  Goal,
  Achievement,
  RoundUp,
  PortfolioData,
  StreakData,
  UserProfile,
  BudgetExpense,
} from './types';
import { useToast } from "@/hooks/use-toast";
import { TRANSLATIONS, Language } from './translations';

const STORAGE_KEY = 'buzzit_app_state_v1';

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

interface BuzzitContextType {
  isLoggedIn: boolean;
  setIsLoggedIn: (val: boolean) => void;
  user: UserProfile | null;
  setUser: (user: UserProfile | null) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  portfolio: PortfolioData;
  setPortfolio: React.Dispatch<React.SetStateAction<PortfolioData>>;
  goals: Goal[];
  addGoal: (goal: Omit<Goal, 'id'>) => void;
  topUpGoal: (id: string, amount: number) => void;
  roundUps: RoundUp[];
  addRoundUp: (spend: number, merchant: string, icon: string) => void;
  streak: StreakData;
  updateStreak: (amount: number) => void;
  roundupNearest: number;
  setRoundupNearest: (val: number) => void;
  dailyDepositActive: boolean;
  setDailyDepositActive: (val: boolean) => void;
  dailyDepositAmount: number;
  setDailyDepositAmount: (val: number) => void;
  pendingInvestment: number;
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: 'dark';
  t: (key: string) => string;
  budgetLimit: number;
  setBudgetLimit: (val: number) => void;
  budgetExpenses: BudgetExpense[];
  loginWithEmail: (email: string, isRegistering?: boolean) => void;
  logout: () => void;
}

const BuzzitContext = createContext<BuzzitContextType | undefined>(undefined);

const INITIAL_ACHIEVEMENTS: Achievement[] = [
  { name: "First Investment", unlocked: true, points: 100, icon: "🎯" },
  { name: "3 Day Streak", unlocked: true, points: 150, icon: "🔥" },
  { name: "7 Day Streak", unlocked: true, points: 300, icon: "⭐" },
  { name: "14 Day Streak", unlocked: false, points: 500, icon: "🏆" },
  { name: "30 Day Streak", unlocked: false, points: 1000, icon: "👑" },
  { name: "Goal Achiever", unlocked: false, points: 500, icon: "🎉" }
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
    { name: "Food & Dining", value: 4850 },
    { name: "Shopping", value: 3200 },
    { name: "Transport", value: 1950 },
  ],
});

const generateId = () =>
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

export const BuzzitProvider = ({ children }: { children: ReactNode }) => {
  const { toast } = useToast();
  const [state, setState] = useState<PersistedState>(createDefaultState);
  const [hydrated, setHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState('home');

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        const defaults = createDefaultState();
        setState({
          ...defaults,
          ...parsed,
          user: { ...defaults.user, ...(parsed.user || {}) },
          portfolio: { ...defaults.portfolio, ...(parsed.portfolio || {}) },
          streak: {
            ...defaults.streak,
            ...(parsed.streak || {}),
            achievements: parsed.streak?.achievements?.length
              ? parsed.streak.achievements
              : INITIAL_ACHIEVEMENTS,
          },
          goals: Array.isArray(parsed.goals) ? parsed.goals : defaults.goals,
          roundUps: Array.isArray(parsed.roundUps) ? parsed.roundUps : defaults.roundUps,
          budgetExpenses: Array.isArray(parsed.budgetExpenses) && parsed.budgetExpenses.length > 0
            ? parsed.budgetExpenses
            : defaults.budgetExpenses,
        });
      }
    } catch {
      // Ignore malformed storage and fall back to defaults
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, hydrated]);

  const setIsLoggedIn = (val: boolean) => {
    setState(prev => ({ ...prev, isLoggedIn: val }));
  };

  const setUser = (user: UserProfile | null) => {
    if (!user) return;
    setState(prev => ({ ...prev, user }));
  };

  const setPortfolio: React.Dispatch<React.SetStateAction<PortfolioData>> = (updater) => {
    setState(prev => ({
      ...prev,
      portfolio: typeof updater === 'function' ? updater(prev.portfolio) : updater,
    }));
  };

  const t = (key: string) => {
    return TRANSLATIONS[state.language]?.[key] || TRANSLATIONS['en']?.[key] || key;
  };

  const addGoal = (goalData: Omit<Goal, 'id'>) => {
    const newGoal: Goal = {
      id: generateId(),
      ...goalData,
    };
    setState(prev => ({
      ...prev,
      goals: [...prev.goals, newGoal],
    }));
    toast({ title: "Goal Created!", description: `Success! Created goal "${goalData.name}"` });
  };

  const topUpGoal = (id: string, amount: number) => {
    setState(prev => ({
      ...prev,
      goals: prev.goals.map(g => (g.id === id ? { ...g, current: g.current + amount } : g)),
    }));
    toast({ title: "Funds Added!", description: `₹${amount} added to your goal.` });
  };

  const updateStreak = (pointsToAdd: number) => {
    const today = new Date().toISOString().split('T')[0];
    setState(prev => {
      if (prev.streak.lastInvestDate === today) return prev;
      const nextStreak = prev.streak.currentStreak + 1;
      return {
        ...prev,
        streak: {
          ...prev.streak,
          currentStreak: nextStreak,
          longestStreak: Math.max(prev.streak.longestStreak, nextStreak),
          lastInvestDate: today,
          totalRewardPoints: prev.streak.totalRewardPoints + pointsToAdd,
        },
      };
    });
  };

  const addRoundUp = (spend: number, merchant: string, icon: string) => {
    const nearest = state.user.roundupNearest || 10;
    const invested = Math.ceil(spend / nearest) * nearest - spend;
    if (invested <= 0) return;

    const newRoundUp: RoundUp = {
      id: generateId(),
      spend,
      merchant,
      invested,
      icon,
      date: new Date().toISOString(),
    };

    const today = new Date().toISOString().split('T')[0];

    setState(prev => {
      const shouldBumpStreak = prev.streak.lastInvestDate !== today;
      const nextStreak = shouldBumpStreak ? prev.streak.currentStreak + 1 : prev.streak.currentStreak;
      return {
        ...prev,
        roundUps: [newRoundUp, ...prev.roundUps].slice(0, 20),
        pendingInvestment: prev.pendingInvestment + invested,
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
  };

  const setRoundupNearest = (val: number) => {
    setState(prev => ({ ...prev, user: { ...prev.user, roundupNearest: val } }));
  };

  const setDailyDepositActive = (val: boolean) => {
    setState(prev => ({ ...prev, user: { ...prev.user, dailyDepositActive: val } }));
  };

  const setDailyDepositAmount = (val: number) => {
    setState(prev => ({ ...prev, user: { ...prev.user, dailyDepositAmount: val } }));
  };

  const setLanguage = (language: Language) => {
    setState(prev => ({ ...prev, language }));
  };

  const setBudgetLimit = (budgetLimit: number) => {
    setState(prev => ({ ...prev, budgetLimit }));
  };

  const loginWithEmail = (email: string) => {
    const localName = email.split('@')[0]?.trim() || 'Investor';
    const capitalized = localName.charAt(0).toUpperCase() + localName.slice(1);
    setState(prev => ({
      ...prev,
      isLoggedIn: true,
      user: {
        ...prev.user,
        email,
        firstName: capitalized,
      },
    }));
  };

  const logout = () => {
    setState(prev => ({ ...prev, isLoggedIn: false }));
  };

  return (
    <BuzzitContext.Provider
      value={{
        isLoggedIn: state.isLoggedIn,
        setIsLoggedIn,
        user: state.user,
        setUser,
        activeTab,
        setActiveTab,
        portfolio: state.portfolio,
        setPortfolio,
        goals: state.goals,
        addGoal,
        topUpGoal,
        roundUps: state.roundUps,
        addRoundUp,
        streak: state.streak,
        updateStreak,
        roundupNearest: state.user.roundupNearest || 10,
        setRoundupNearest,
        dailyDepositActive: state.user.dailyDepositActive,
        setDailyDepositActive,
        dailyDepositAmount: state.user.dailyDepositAmount || 50,
        setDailyDepositAmount,
        pendingInvestment: state.pendingInvestment,
        language: state.language,
        setLanguage,
        theme: 'dark',
        t,
        budgetLimit: state.budgetLimit,
        setBudgetLimit,
        budgetExpenses: state.budgetExpenses,
        loginWithEmail,
        logout,
      }}
    >
      {children}
    </BuzzitContext.Provider>
  );
};

export const useBuzzit = () => {
  const context = useContext(BuzzitContext);
  if (!context) throw new Error('useBuzzit must be used within a BuzzitProvider');
  return context;
};
