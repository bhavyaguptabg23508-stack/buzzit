"use client";

import React, { useState, useEffect } from 'react';
import { useBuzzit } from '@/lib/store';
import { HomeTab } from './tabs/HomeTab';
import { WealthLabTab } from './tabs/WealthLabTab';
import { StreaksTab } from './tabs/StreaksTab';
import { BudgetTab } from './tabs/BudgetTab';
import { ProfileTab } from './tabs/ProfileTab';
import {
  Home,
  Flame,
  PieChart,
  User,
  Bell,
  Languages,
  FlaskConical,
  Eye,
  EyeOff,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Language } from '@/lib/translations';

const LANGUAGES = [
  { id: 'en', label: 'English' },
  { id: 'hi', label: 'हिन्दी (Hindi)' },
  { id: 'ta', label: 'தமிழ் (Tamil)' },
  { id: 'mr', label: 'मराठी (Marathi)' },
  { id: 'bn', label: 'বাংলা (Bengali)' },
  { id: 'gu', label: 'ગુજરાતી (Gujarati)' },
  { id: 'kn', label: 'ಕನ್ನಡ (Kannada)' },
  { id: 'te', label: 'తెలుగు (Telugu)' },
];

export const BuzzitApp = () => {
  const { activeTab, setActiveTab, setLanguage, streak, t } = useBuzzit();
  const [mounted, setMounted] = useState(false);
  const [hideBalance, setHideBalance] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLanguageChange = (langId: string, langLabel: string) => {
    setLanguage(langId as Language);
    toast({
      title: 'Language Updated',
      description: `App language set to ${langLabel}`,
      className: 'bg-[#2563EB] font-bold border-none text-white',
    });
  };

  const tabTitle = () => {
    switch (activeTab) {
      case 'home': return t('home');
      case 'wealthlab': return t('wealthlab');
      case 'streaks': return t('streaks');
      case 'budget': return t('budget');
      case 'profile': return t('profile');
      default: return 'Buzzit';
    }
  };

  const renderTab = () => {
    switch (activeTab) {
      case 'home': return <HomeTab hideBalance={hideBalance} />;
      case 'wealthlab': return <WealthLabTab />;
      case 'streaks': return <StreaksTab />;
      case 'budget': return <BudgetTab />;
      case 'profile': return <ProfileTab />;
      default: return <HomeTab hideBalance={hideBalance} />;
    }
  };

  if (!mounted) return null;

  return (
    <div className="phone-container bg-[#0D1117]">
      {/* Scrollable Stitch Hybrid Dark Canvas */}
      <div className="flex-1 overflow-y-auto scrollbar-hide relative">
        <div className="min-h-full bg-gradient-to-b from-[#16368F] via-[#0B1A42] to-[#0D1117] flex flex-col">
          {/* Floating Pill Header */}
          <header className="px-4 pt-4 pb-2 flex justify-between items-center gap-2 sticky top-0 z-20 bg-[#16368F]/75 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 pl-1.5 pr-3.5 py-1 hover:bg-white/20 transition-colors shrink-0"
            >
              <span className="w-7 h-7 rounded-full bg-[#2563EB] flex items-center justify-center text-white font-black text-xs shadow-sm">
                BZ
              </span>
              <span className="text-sm font-bold text-[#F8FAFC]">{tabTitle()}</span>
            </button>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveTab('streaks')}
                className="rounded-full bg-white/10 border border-white/15 text-[#F8FAFC] px-3 py-1.5 text-xs font-bold hover:bg-white/20 transition-colors"
                aria-label="Open streaks"
              >
                {streak.currentStreak}d Streak
              </button>

              {activeTab === 'home' ? (
                <button
                  type="button"
                  onClick={() => setHideBalance((prev) => !prev)}
                  className="w-9 h-9 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                  aria-label={hideBalance ? 'Show balance' : 'Hide balance'}
                >
                  {hideBalance ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              ) : (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="w-9 h-9 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-white hover:bg-white/20 transition-colors focus:outline-none"
                      aria-label="Change language"
                    >
                      <Languages className="w-4 h-4" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 bg-[#161B22] border-[#262D38] text-[#F8FAFC]">
                    <DropdownMenuLabel className="text-[10px] uppercase font-black tracking-widest text-[#94A3B8]">
                      Select Language
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator className="bg-[#262D38]" />
                    {LANGUAGES.map((lang) => (
                      <DropdownMenuItem
                        key={lang.id}
                        className="text-[11px] font-bold uppercase focus:bg-[#2563EB] focus:text-white flex justify-between cursor-pointer py-2.5"
                        onSelect={() => handleLanguageChange(lang.id, lang.label)}
                      >
                        <span>{lang.label}</span>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}

              <Sheet>
                <SheetTrigger asChild>
                  <button
                    type="button"
                    className="relative w-9 h-9 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-white hover:bg-white/20 transition-colors focus:outline-none"
                    aria-label="Notifications"
                  >
                    <Bell className="w-4 h-4" />
                    <Badge className="absolute -top-1 -right-1 h-[18px] min-w-[18px] p-0 flex items-center justify-center bg-[#2563EB] text-white font-bold text-[10px] border-none shadow-lg">
                      2
                    </Badge>
                  </button>
                </SheetTrigger>
                <SheetContent side="right" className="w-[320px] bg-[#161B22] border-l border-[#262D38] text-[#F8FAFC] p-0">
                  <SheetHeader className="p-6 border-b border-[#262D38]">
                    <SheetTitle className="text-lg font-black flex items-center gap-3 text-white uppercase tracking-tight">
                      <Bell className="w-5 h-5 text-[#60A5FA]" /> Notifications
                    </SheetTitle>
                  </SheetHeader>
                  <div className="p-5 space-y-3">
                    <div className="p-4 rounded-2xl bg-[#1C222D] border border-[#262D38] space-y-1">
                      <p className="text-xs font-bold text-white">Auto-Sweep Milestone</p>
                      <p className="text-[11px] text-[#94A3B8]">
                        Every ₹100 accumulated in spare change sweeps directly into Digital Gold &amp; ETFs.
                      </p>
                    </div>
                    <div className="p-4 rounded-2xl bg-[#1C222D] border border-[#262D38] space-y-1">
                      <p className="text-xs font-bold text-white">{streak.currentStreak}-Day Bull Streak Active</p>
                      <p className="text-[11px] text-[#94A3B8]">
                        {streak.totalRewardPoints} reward points earned so far. Keep saving daily!
                      </p>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </header>

          {/* Active Tab Content */}
          <main className="flex-1 flex flex-col">{renderTab()}</main>
        </div>
      </div>

      {/* Stitch Bottom Nav: Streaks | Wealth Lab | [HOME FAB] | Budget | Profile */}
      <nav
        aria-label="Primary navigation"
        className="bg-[#161B22]/95 backdrop-blur-sm border-t border-[#262D38] px-2 py-2 shrink-0 z-30"
      >
        <ul className="grid grid-cols-5 items-center text-center">
          <li>
            <button
              type="button"
              onClick={() => setActiveTab('streaks')}
              aria-current={activeTab === 'streaks' ? 'page' : undefined}
              className={cn(
                'w-full flex flex-col items-center gap-0.5 transition-colors',
                activeTab === 'streaks' ? 'text-blue-400 font-bold' : 'text-[#94A3B8] hover:text-white'
              )}
            >
              <Flame className="w-5 h-5" />
              <span className="text-[11px]">{t('streaks')}</span>
            </button>
          </li>

          <li>
            <button
              type="button"
              onClick={() => setActiveTab('wealthlab')}
              aria-current={activeTab === 'wealthlab' ? 'page' : undefined}
              className={cn(
                'w-full flex flex-col items-center gap-0.5 transition-colors',
                activeTab === 'wealthlab' ? 'text-blue-400 font-bold' : 'text-[#94A3B8] hover:text-white'
              )}
            >
              <FlaskConical className="w-5 h-5" />
              <span className="text-[11px] truncate max-w-[68px]">{t('wealthlab')}</span>
            </button>
          </li>

          {/* Centered Elevated Home FAB */}
          <li className="flex flex-col items-center justify-center">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              aria-label={t('home')}
              aria-current={activeTab === 'home' ? 'page' : undefined}
              className={cn(
                'w-12 h-12 -mt-6 rounded-full text-white shadow-lg ring-4 ring-[#0D1117] flex items-center justify-center transition-all hover:opacity-95',
                activeTab === 'home' ? 'bg-[#2563EB] scale-105' : 'bg-[#1E40AF]'
              )}
            >
              <Home className="w-6 h-6" />
            </button>
            <span
              className={cn(
                'text-[11px] mt-0.5',
                activeTab === 'home' ? 'text-blue-400 font-bold' : 'text-[#94A3B8] font-medium'
              )}
            >
              {t('home')}
            </span>
          </li>

          <li>
            <button
              type="button"
              onClick={() => setActiveTab('budget')}
              aria-current={activeTab === 'budget' ? 'page' : undefined}
              className={cn(
                'w-full flex flex-col items-center gap-0.5 transition-colors',
                activeTab === 'budget' ? 'text-blue-400 font-bold' : 'text-[#94A3B8] hover:text-white'
              )}
            >
              <PieChart className="w-5 h-5" />
              <span className="text-[11px]">{t('budget')}</span>
            </button>
          </li>

          <li>
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              aria-current={activeTab === 'profile' ? 'page' : undefined}
              className={cn(
                'w-full flex flex-col items-center gap-0.5 transition-colors',
                activeTab === 'profile' ? 'text-blue-400 font-bold' : 'text-[#94A3B8] hover:text-white'
              )}
            >
              <User className="w-5 h-5" />
              <span className="text-[11px]">{t('profile')}</span>
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
};
