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
  UserCircle,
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
      case 'home': return 'Home';
      case 'wealthlab': return t('wealthlab');
      case 'streaks': return t('streaks');
      case 'budget': return t('budget');
      case 'profile': return t('profile');
      default: return 'Home';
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
      {/* Scrollable Stitch Hybrid Dark Canvas (Royal Blue -> Midnight Navy -> Obsidian Dark) */}
      <div className="flex-1 overflow-y-auto scrollbar-hide relative">
        <div className="bg-gradient-to-b from-[#16368F] via-[#0B1A42] to-[#0D1117] min-h-full">
          <header className="px-4 pt-5 pb-2 flex justify-between items-center gap-2 sticky top-0 z-20 bg-[#16368F]/80 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 backdrop-blur-sm pl-1.5 pr-3.5 py-1 hover:bg-white/15 transition-colors shrink-0"
            >
              <span className="w-7 h-7 rounded-full bg-[#2563EB] text-white flex items-center justify-center font-black text-xs shadow-sm">
                BZ
              </span>
              <span className="text-sm font-bold text-white">{tabTitle()}</span>
            </button>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveTab('streaks')}
                className="rounded-full bg-white/10 border border-white/15 backdrop-blur-sm text-white px-3 py-1.5 text-xs font-bold hover:bg-white/15 transition-colors"
                aria-label="Open streaks"
              >
                {streak.currentStreak}d Streak
              </button>

              {activeTab === 'home' ? (
                <button
                  type="button"
                  onClick={() => setHideBalance((prev) => !prev)}
                  className="w-9 h-9 rounded-full bg-white/10 border border-white/15 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/15 transition-colors"
                  aria-label={hideBalance ? 'Show balance' : 'Hide balance'}
                >
                  {hideBalance ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              ) : (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="w-9 h-9 rounded-full bg-white/10 border border-white/15 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/15 transition-colors focus:outline-none"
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
                    className="relative w-9 h-9 rounded-full bg-white/10 border border-white/15 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/15 transition-colors focus:outline-none"
                    aria-label="Notifications"
                  >
                    <Bell className="w-4 h-4" />
                    <Badge className="absolute -top-1 -right-1 h-[18px] min-w-[18px] px-1 flex items-center justify-center bg-[#2563EB] text-white font-bold text-[10px] border-none shadow-lg">
                      2
                    </Badge>
                  </button>
                </SheetTrigger>
                <SheetContent side="right" className="w-[320px] bg-[#0D1117] border-l border-[#262D38] text-[#F8FAFC] p-0">
                  <SheetHeader className="p-6 border-b border-[#262D38]">
                    <SheetTitle className="text-lg font-black flex items-center gap-2 text-[#F8FAFC] uppercase tracking-tight">
                      <Bell className="w-5 h-5 text-[#60A5FA]" /> Notifications
                    </SheetTitle>
                  </SheetHeader>
                  <div className="p-5 space-y-3">
                    <div className="p-4 rounded-2xl bg-[#161B22] border border-[#262D38] space-y-1">
                      <p className="text-xs font-bold text-white">Auto-Sweep Milestone</p>
                      <p className="text-[11px] text-[#94A3B8]">
                        Every ₹100 accumulated in spare change sweeps directly into Digital Gold &amp; ETFs.
                      </p>
                    </div>
                    <div className="p-4 rounded-2xl bg-[#161B22] border border-[#262D38] space-y-1">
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
          <main className="pb-20">{renderTab()}</main>
        </div>
      </div>

      {/* Stitch 5-Slot Bottom Navigation: Wealth Lab • Streaks • [Home] • Budget • Profile */}
      <nav
        aria-label="Primary navigation"
        className="h-[72px] bg-[#161B22]/95 backdrop-blur-sm border-t border-[#262D38] grid grid-cols-5 items-center px-2 pb-1 shrink-0 z-30"
      >
        <button
          type="button"
          onClick={() => setActiveTab('wealthlab')}
          className={cn(
            'flex flex-col items-center justify-center gap-0.5 py-1 transition-colors',
            activeTab === 'wealthlab' ? 'text-[#60A5FA]' : 'text-[#94A3B8] hover:text-white'
          )}
        >
          <FlaskConical className="w-5 h-5" />
          <span className="text-[11px] font-bold truncate max-w-[70px]">{t('wealthlab')}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('streaks')}
          className={cn(
            'flex flex-col items-center justify-center gap-0.5 py-1 transition-colors',
            activeTab === 'streaks' ? 'text-[#60A5FA]' : 'text-[#94A3B8] hover:text-white'
          )}
        >
          <Flame className="w-5 h-5" />
          <span className="text-[11px] font-bold">{t('streaks')}</span>
        </button>

        {/* Centered Elevated Home FAB */}
        <div className="flex justify-center items-center">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            aria-label={t('home')}
            aria-current={activeTab === 'home' ? 'page' : undefined}
            className={cn(
              'w-12 h-12 -mt-6 rounded-full flex items-center justify-center ring-4 ring-[#0D1117] shadow-lg transition-transform active:scale-95',
              activeTab === 'home' ? 'bg-[#3B82F6] text-white scale-105' : 'bg-[#2563EB] text-white hover:opacity-95'
            )}
          >
            <Home className="w-6 h-6" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab('budget')}
          className={cn(
            'flex flex-col items-center justify-center gap-0.5 py-1 transition-colors',
            activeTab === 'budget' ? 'text-[#60A5FA]' : 'text-[#94A3B8] hover:text-white'
          )}
        >
          <PieChart className="w-5 h-5" />
          <span className="text-[11px] font-bold">{t('budget')}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className={cn(
            'flex flex-col items-center justify-center gap-0.5 py-1 transition-colors',
            activeTab === 'profile' ? 'text-[#60A5FA]' : 'text-[#94A3B8] hover:text-white'
          )}
        >
          <UserCircle className="w-5 h-5" />
          <span className="text-[11px] font-bold">{t('profile')}</span>
        </button>
      </nav>
    </div>
  );
};
