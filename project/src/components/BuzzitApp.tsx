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
  Wallet,
  UserCircle,
  Bell,
  Languages,
  TrendingUp,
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
      className: 'grey-gradient-bg font-bold border-none text-black',
    });
  };

  const tabTitle = () => {
    switch (activeTab) {
      case 'home': return 'Buzzit';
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
    <div className="phone-container bg-[#0D0D0D]">
      {/* Scrollable Hybrid Stitch Canvas */}
      <div className="flex-1 overflow-y-auto scrollbar-hide relative">
        {/* Top Metallic Obsidian Gradient Backdrop + Floating Pill Header */}
        <div className="bg-gradient-to-b from-[#232326] via-[#171719] to-[#0D0D0D]">
          <header className="px-4 pt-6 pb-3 flex justify-between items-center gap-2 sticky top-0 z-20 bg-[#1B1B1E]/80 backdrop-blur-xl">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/10 hover:bg-white/10 transition-colors shrink-0"
            >
              <span className="w-6 h-6 rounded-full grey-gradient-bg flex items-center justify-center text-black font-black text-[10px]">
                BZ
              </span>
              <span className="text-xs font-black tracking-tight text-white uppercase">
                {tabTitle()}
              </span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('streaks')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/10 hover:bg-white/10 transition-colors"
                aria-label="Open streaks"
              >
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-[11px] font-black text-white">{streak.currentStreak}d</span>
              </button>

              {activeTab === 'home' ? (
                <button
                  type="button"
                  onClick={() => setHideBalance((prev) => !prev)}
                  className="w-8 h-8 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center text-white/80 hover:bg-white/10 transition-colors"
                  aria-label={hideBalance ? 'Show balance' : 'Hide balance'}
                >
                  {hideBalance ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              ) : (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="w-8 h-8 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center text-white/80 hover:bg-white/10 transition-colors focus:outline-none"
                      aria-label="Change language"
                    >
                      <Languages className="w-4 h-4" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 glass-card border-white/10 backdrop-blur-3xl">
                    <DropdownMenuLabel className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">
                      Select Language
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator className="bg-border" />
                    {LANGUAGES.map((lang) => (
                      <DropdownMenuItem
                        key={lang.id}
                        className="text-[10px] font-black uppercase focus:bg-primary focus:text-primary-foreground flex justify-between cursor-pointer py-2.5"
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
                    className="relative w-8 h-8 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center text-white/80 hover:bg-white/10 transition-colors focus:outline-none"
                    aria-label="Notifications"
                  >
                    <Bell className="w-4 h-4" />
                    <Badge className="absolute -top-1 -right-1 h-4 min-w-4 p-0 flex items-center justify-center grey-gradient-bg text-black font-black text-[8px] border-none shadow-lg">
                      2
                    </Badge>
                  </button>
                </SheetTrigger>
                <SheetContent side="right" className="w-[320px] glass-card border-none text-foreground p-0 backdrop-blur-3xl">
                  <SheetHeader className="p-8 border-b border-border">
                    <SheetTitle className="text-xl font-black flex items-center gap-3 text-foreground uppercase tracking-tighter">
                      <Bell className="w-5 h-5" /> Notifications
                    </SheetTitle>
                  </SheetHeader>
                  <div className="p-6 space-y-3">
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                      <p className="text-xs font-black text-white">Auto-Sweep Milestone</p>
                      <p className="text-[11px] text-muted-foreground">
                        Every ₹100 accumulated in spare change sweeps directly into Digital Gold & ETFs.
                      </p>
                    </div>
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                      <p className="text-xs font-black text-white">{streak.currentStreak}-Day Bull Streak Active</p>
                      <p className="text-[11px] text-muted-foreground">
                        {streak.totalRewardPoints} reward points earned so far. Keep saving daily!
                      </p>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </header>

          {/* Active Tab Content (Hero + Carousel + Obsidian Bottom Sheet) */}
          <main className="pb-24">{renderTab()}</main>
        </div>
      </div>

      {/* Stitch 5-Slot Bottom Navigation with Elevated Streaks Logo FAB */}
      <nav
        aria-label="Main navigation"
        className="h-20 bg-[#141414]/95 backdrop-blur-2xl border-t border-white/10 grid grid-cols-5 items-center px-2 pb-2 shrink-0 z-30"
      >
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          className={cn(
            'flex flex-col items-center justify-center gap-1 py-1 transition-colors',
            activeTab === 'home' ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'
          )}
        >
          <Home className="w-5 h-5" />
          <span className="text-[9px] font-extrabold uppercase tracking-wider">{t('home')}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('wealthlab')}
          className={cn(
            'flex flex-col items-center justify-center gap-1 py-1 transition-colors',
            activeTab === 'wealthlab' ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'
          )}
        >
          <TrendingUp className="w-5 h-5" />
          <span className="text-[9px] font-extrabold uppercase tracking-wider truncate max-w-[68px]">
            {t('wealthlab')}
          </span>
        </button>

        {/* Centered Elevated Streaks Logo FAB (Replaces Stitch Scanner Button) */}
        <div className="flex flex-col items-center justify-center -mt-7">
          <button
            type="button"
            onClick={() => setActiveTab('streaks')}
            aria-label={t('streaks')}
            aria-current={activeTab === 'streaks' ? 'page' : undefined}
            className={cn(
              'w-13 h-13 p-3.5 rounded-full flex items-center justify-center border-4 border-[#0D0D0D] shadow-2xl transition-transform active:scale-95',
              activeTab === 'streaks'
                ? 'grey-gradient-bg text-black scale-105 ring-2 ring-white/40'
                : 'bg-[#262629] text-amber-400 hover:bg-[#323236]'
            )}
          >
            <Flame className={cn('w-6 h-6', activeTab === 'streaks' && 'fill-black')} />
          </button>
          <span
            className={cn(
              'text-[9px] font-extrabold uppercase tracking-wider mt-0.5',
              activeTab === 'streaks' ? 'text-white' : 'text-zinc-500'
            )}
          >
            {t('streaks')}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab('budget')}
          className={cn(
            'flex flex-col items-center justify-center gap-1 py-1 transition-colors',
            activeTab === 'budget' ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'
          )}
        >
          <Wallet className="w-5 h-5" />
          <span className="text-[9px] font-extrabold uppercase tracking-wider">{t('budget')}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className={cn(
            'flex flex-col items-center justify-center gap-1 py-1 transition-colors',
            activeTab === 'profile' ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'
          )}
        >
          <UserCircle className="w-5 h-5" />
          <span className="text-[9px] font-extrabold uppercase tracking-wider">{t('profile')}</span>
        </button>
      </nav>
    </div>
  );
};
