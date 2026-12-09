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
  TrendingUp
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { useToast } from '@/hooks/use-toast';
import { Language } from '@/lib/translations';

const WealthChartLogo = ({ className }: { className?: string }) => (
  <div className={cn("relative flex flex-col items-center justify-center", className)}>
    <TrendingUp className="w-full h-full text-current" />
  </div>
);

const LANGUAGES = [
  { id: 'en', label: 'English', native: 'English' },
  { id: 'hi', label: 'हिन्दी (Hindi)', native: 'हिन्दी' },
  { id: 'ta', label: 'தமிழ் (Tamil)', native: 'தமிழ்' },
  { id: 'mr', label: 'मराठी (Marathi)', native: 'मराठी' },
  { id: 'bn', label: 'বাংলা (Bengali)', native: 'বাংলা' },
  { id: 'gu', label: 'ગુજરાતી (Gujarati)', native: 'ગુજરાતી' },
  { id: 'kn', label: 'ಕನ್ನಡ (Kannada)', native: 'ಕನ್ನಡ' },
  { id: 'te', label: 'తెలుగు (Telugu)', native: 'తెలుగు' },
];

export const BuzzitApp = () => {
  const { activeTab, setActiveTab, language, setLanguage, t } = useBuzzit();
  const [mounted, setMounted] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLanguageChange = (langId: string, langLabel: string) => {
    setLanguage(langId as Language);
    toast({
      title: "Language Updated",
      description: `App language set to ${langLabel}`,
      className: "grey-gradient-bg font-bold border-none text-black"
    });
  };

  const TABS = [
    { id: 'home', label: t('home'), icon: Home },
    { id: 'wealthlab', label: t('wealthlab'), icon: WealthChartLogo },
    { id: 'streaks', label: t('streaks'), icon: Flame },
    { id: 'budget', label: t('budget'), icon: Wallet },
    { id: 'profile', label: t('profile'), icon: UserCircle },
  ];

  const renderTab = () => {
    switch (activeTab) {
      case 'home': return <HomeTab />;
      case 'wealthlab': return <WealthLabTab />;
      case 'streaks': return <StreaksTab />;
      case 'budget': return <BudgetTab />;
      case 'profile': return <ProfileTab />;
      default: return <HomeTab />;
    }
  };

  if (!mounted) return null;

  return (
    <div className="phone-container">
      {/* Main Header */}
      <header className="px-8 pt-12 pb-6 flex justify-between items-center z-10">
        <div className="flex items-center gap-4 group cursor-pointer" onClick={() => setActiveTab('home')}>
          <div className="w-11 h-11 grey-gradient-bg rounded-2xl flex items-center justify-center text-black font-black text-xl shadow-2xl transform group-hover:rotate-6 transition-all duration-500">
            BZ
          </div>
          <h1 className="text-2xl font-black text-foreground tracking-tighter uppercase grey-gradient-text">Buzzit</h1>
        </div>
        
        <div className="flex gap-4 items-center">
          {/* Language Selector */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 focus:outline-none">
                <Languages className="w-5 h-5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 glass-card border-white/5 backdrop-blur-3xl">
              <DropdownMenuLabel className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Select Language</DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-border" />
              {LANGUAGES.map((lang) => (
                <DropdownMenuItem 
                  key={lang.id} 
                  className="text-[10px] font-black uppercase focus:bg-primary focus:text-primary-foreground flex justify-between cursor-pointer py-3"
                  onSelect={() => handleLanguageChange(lang.id, lang.label)}
                >
                  <span>{lang.label}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Notifications */}
          <Sheet>
            <SheetTrigger asChild>
              <button className="relative text-muted-foreground hover:text-foreground transition-colors focus:outline-none">
                <Bell className="w-5 h-5" />
                <Badge className="absolute -top-2 -right-2 h-4 min-w-4 p-0 flex items-center justify-center grey-gradient-bg text-black font-black text-[8px] border-none shadow-lg">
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
              <div className="p-8">
                <p className="text-[10px] font-black uppercase text-muted-foreground text-center tracking-widest">No new notifications</p>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      {/* Scrollable Content */}
      <main className="flex-1 overflow-y-auto px-8 py-4 scrollbar-hide">
        {renderTab()}
      </main>

      {/* Bottom Nav */}
      <nav className="h-28 bg-background/80 backdrop-blur-2xl border-t border-border flex justify-around items-center px-6 pb-8">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex flex-col items-center gap-2 transition-all duration-500",
                isActive ? "text-foreground scale-110" : "text-muted-foreground hover:text-foreground/70"
              )}
            >
              <div className={cn(
                "p-3 rounded-2xl transition-all duration-500",
                isActive ? "grey-gradient-bg text-black shadow-2xl" : "bg-transparent"
              )}>
                <Icon className={cn("w-5 h-5", isActive ? "stroke-[2.5px]" : "stroke-2")} />
              </div>
              <span className="text-[8px] font-black uppercase tracking-widest">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};