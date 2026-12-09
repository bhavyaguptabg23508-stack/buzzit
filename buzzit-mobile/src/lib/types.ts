export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  mobile: string;
  pan: string;
  roundupNearest: number;
  dailyDepositActive: boolean;
  dailyDepositAmount: number;
}

export interface Goal {
  id: string;
  name: string;
  target: number;
  current: number;
  years: number;
}

export interface Achievement {
  name: string;
  unlocked: boolean;
  points: number;
  icon: string;
}

export interface RoundUp {
  id: string;
  merchant: string;
  icon: string;
  spend: number;
  invested: number;
  date: string;
  source?: 'manual' | 'auto';
}

export interface PortfolioData {
  totalInvested: number;
  currentValue: number;
  returnsPercent: number;
}

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastInvestDate: string;
  totalRewardPoints: number;
  achievements: Achievement[];
}

export interface BudgetExpense {
  name: string;
  value: number;
}
