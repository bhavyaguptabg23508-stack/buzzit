"use client";

import React, { useState } from 'react';
import { useBuzzit } from '@/lib/store';
import { Switch } from '../ui/switch';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import {
  Plus,
  Receipt,
  Utensils,
  Car,
  Coffee,
  ShoppingBag,
  Wallet,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { WaveSparkline, CircularProgressRing } from '../charts/StitchCharts';
import { useToast } from '@/hooks/use-toast';

function getMerchantStyle(merchant: string) {
  const m = merchant.toLowerCase();
  if (m.includes('zomato') || m.includes('swiggy') || m.includes('food')) {
    return { color: '#F59E0B', bgClass: 'bg-amber-500/15 text-amber-400', Icon: Utensils };
  }
  if (m.includes('uber') || m.includes('ola') || m.includes('rapido')) {
    return { color: '#22C55E', bgClass: 'bg-emerald-500/15 text-emerald-400', Icon: Car };
  }
  if (m.includes('starbucks') || m.includes('cafe') || m.includes('coffee')) {
    return { color: '#3B82F6', bgClass: 'bg-blue-500/15 text-blue-400', Icon: Coffee };
  }
  if (m.includes('amazon') || m.includes('flipkart') || m.includes('shop')) {
    return { color: '#3B82F6', bgClass: 'bg-blue-500/15 text-blue-400', Icon: ShoppingBag };
  }
  return { color: '#22C55E', bgClass: 'bg-emerald-500/15 text-emerald-400', Icon: Wallet };
}

export const HomeTab = ({ hideBalance = false }: { hideBalance?: boolean }) => {
  const {
    portfolio,
    setPortfolio,
    roundUps,
    addRoundUp,
    roundupNearest,
    setRoundupNearest,
    dailyDepositActive,
    setDailyDepositActive,
    dailyDepositAmount,
    setDailyDepositAmount,
    pendingInvestment,
    setActiveTab,
    t,
  } = useBuzzit();
  const { toast } = useToast();

  const [isSpendDialogOpen, setIsSpendDialogOpen] = useState(false);
  const [merchantName, setMerchantName] = useState('Zomato');
  const [spendValue, setSpendValue] = useState('247');

  const [isDepositDialogOpen, setIsDepositDialogOpen] = useState(false);
  const [tempAmount, setTempAmount] = useState(dailyDepositAmount.toString());

  const returnsAmount = portfolio.currentValue - portfolio.totalInvested;
  const collectedToday = roundUps.reduce((acc, r) => acc + r.invested, 0);
  const remainingToSweep = Math.max(100 - pendingInvestment, 0);
  const boost2x = roundupNearest === 20;

  const handleAdd100 = () => {
    setPortfolio((prev) => ({
      ...prev,
      totalInvested: prev.totalInvested + 100,
      currentValue: prev.currentValue + 100,
    }));
    toast({
      title: '₹100 Added to Portfolio',
      description: 'Invested directly into your Buzzit Wealth Wallet.',
      className: 'bg-[#2563EB] font-bold border-none text-white',
    });
  };

  const handleLogRealSpend = () => {
    const amount = Number(spendValue);
    if (!merchantName.trim() || Number.isNaN(amount) || amount <= 0) return;
    addRoundUp(amount, merchantName.trim(), 'UPI');
    setIsSpendDialogOpen(false);
    toast({
      title: 'Spend Recorded',
      description: `Spare change rounded up from ₹${amount} at ${merchantName.trim()}.`,
      className: 'bg-[#2563EB] font-bold border-none text-white',
    });
  };

  const handleUpdateDeposit = () => {
    const val = parseInt(tempAmount, 10);
    if (!Number.isNaN(val) && val > 0) {
      setDailyDepositAmount(val);
      setIsDepositDialogOpen(false);
    }
  };

  const handleToggle2x = () => {
    const next = boost2x ? 10 : 20;
    setRoundupNearest(next);
    toast({
      title: `Round-Up Step: ₹${next}`,
      description: next === 20 ? '2x Round-Up boost active!' : 'Standard ₹10 step active.',
      className: 'bg-[#2563EB] font-bold border-none text-white',
    });
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Stitch Top Hero */}
      <section className="px-4 pt-3 flex flex-col gap-3">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              Your Wealth Wallet
            </span>
            <span className="rounded-full bg-[#22C55E]/15 border border-[#22C55E]/30 text-[#22C55E] px-2.5 py-0.5 text-[11px] font-bold tabular-nums">
              +{portfolio.returnsPercent}% XIRR
            </span>
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <p className="text-[40px] leading-none font-bold tabular-nums tracking-tight text-white">
              {hideBalance ? '₹ •••••' : `₹${portfolio.currentValue.toLocaleString()}`}
            </p>
            <span className="text-xs font-medium text-[#94A3B8] tabular-nums">
              {hideBalance ? '↑ Hidden' : `↑ +₹${returnsAmount.toLocaleString()} returns`}
            </span>
          </div>
        </div>

        {/* Inline Action Pills */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleAdd100}
            className="flex-1 rounded-full bg-[#2563EB] text-white py-2.5 px-3 text-xs font-bold shadow-sm flex items-center justify-center gap-1.5 hover:opacity-95 transition-opacity"
          >
            <Plus className="w-4 h-4" />
            <span>Add ₹100</span>
          </button>

          <Dialog open={isSpendDialogOpen} onOpenChange={setIsSpendDialogOpen}>
            <DialogTrigger asChild>
              <button
                type="button"
                className="flex-1 rounded-full bg-white/10 border border-white/15 text-white py-2.5 px-3 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-white/20 transition-colors"
              >
                <Receipt className="w-4 h-4" />
                <span>Log Spend</span>
              </button>
            </DialogTrigger>
            <DialogContent className="bg-[#161B22] border-[#262D38] text-white rounded-3xl max-w-[350px]">
              <DialogHeader>
                <DialogTitle className="text-base font-bold uppercase tracking-wider">Record Real Spend</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-[#94A3B8]">Merchant</label>
                  <Input
                    value={merchantName}
                    onChange={(e) => setMerchantName(e.target.value)}
                    placeholder="e.g. Zomato, Uber"
                    className="bg-[#1C222D] border-[#262D38] rounded-xl h-11 text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-[#94A3B8]">Spend Amount (₹)</label>
                  <Input
                    type="number"
                    value={spendValue}
                    onChange={(e) => setSpendValue(e.target.value)}
                    placeholder="247"
                    className="bg-[#1C222D] border-[#262D38] rounded-xl h-11 text-white"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  className="w-full h-11 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold uppercase tracking-wider"
                  onClick={handleLogRealSpend}
                >
                  Save &amp; Round Up
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <button
            type="button"
            onClick={handleToggle2x}
            aria-label="Boost 2x"
            aria-pressed={boost2x}
            className={cn(
              'w-10 h-10 shrink-0 rounded-full border flex items-center justify-center text-xs font-bold transition-colors',
              boost2x
                ? 'bg-[#2563EB] border-blue-400 text-white'
                : 'bg-white/10 border-white/15 text-white hover:bg-white/20'
            )}
          >
            2x
          </button>
        </div>
      </section>

      {/* Edge-to-Edge Wave Sparkline */}
      <WaveSparkline variant="home" badgeText={`+₹${returnsAmount.toLocaleString()}`} />

      {/* Horizontal Peek Carousel */}
      <section
        aria-roledescription="carousel"
        aria-label="Wealth Goals & Auto-Save"
        className="px-4 pt-1 pb-5 flex flex-col gap-2.5"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#94A3B8]">
            Wealth Goals &amp; Auto-Save
          </h2>
          <button
            type="button"
            onClick={() => setActiveTab('wealthlab')}
            className="text-xs font-semibold text-[#94A3B8] hover:text-white"
          >
            View all ›
          </button>
        </div>

        <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory overscroll-x-contain scrollbar-hide">
          <article
            role="group"
            aria-roledescription="slide"
            aria-label="1 of 2"
            className="w-[308px] shrink-0 snap-center rounded-3xl bg-[#161B22] border border-[#262D38] text-[#F8FAFC] p-3.5 shadow-md flex items-center gap-3"
          >
            <CircularProgressRing size={54} strokeWidth={5.5} progress={pendingInvestment} color="#22C55E">
              <span className="text-xs font-bold text-[#F8FAFC] tabular-nums">
                {Math.min(pendingInvestment, 100)}%
              </span>
            </CircularProgressRing>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-1.5">
                <p className="text-[13px] font-bold text-[#F8FAFC]">Auto-Buy Milestone</p>
                <span className="rounded-full bg-[#172554] text-blue-300 px-2 py-0.5 text-[10px] font-bold tabular-nums shrink-0">
                  ₹{pendingInvestment}/₹100
                </span>
              </div>
              <p className="text-[11px] text-[#94A3B8] mt-0.5 leading-snug">
                {pendingInvestment >= 100
                  ? 'Ready to auto-sweep!'
                  : `₹${remainingToSweep} away from your next Nifty 50 sweep!`}
              </p>
            </div>
          </article>

          <article
            role="group"
            aria-roledescription="slide"
            aria-label="2 of 2"
            className="w-[235px] shrink-0 snap-center rounded-3xl bg-[#1C222D] border border-[#262D38] text-[#F8FAFC] p-3.5 shadow-md flex items-center justify-between gap-2.5"
          >
            <Dialog open={isDepositDialogOpen} onOpenChange={setIsDepositDialogOpen}>
              <DialogTrigger asChild>
                <button type="button" className="min-w-0 text-left focus:outline-none">
                  <p className="text-sm font-bold text-[#F8FAFC] leading-tight">{t('daily_deposit')}</p>
                  <p className="text-[11px] font-semibold text-blue-400 mt-0.5">
                    ₹{dailyDepositAmount}/day • Zero lock-in
                  </p>
                </button>
              </DialogTrigger>
              <DialogContent className="bg-[#161B22] border-[#262D38] text-white rounded-3xl max-w-[350px]">
                <DialogHeader>
                  <DialogTitle className="text-base font-bold uppercase tracking-wider">Set Daily Deposit</DialogTitle>
                </DialogHeader>
                <div className="py-3 space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-[#94A3B8]">Daily Amount (₹)</label>
                  <Input
                    type="number"
                    value={tempAmount}
                    onChange={(e) => setTempAmount(e.target.value)}
                    className="bg-[#1C222D] border-[#262D38] h-12 text-lg font-bold rounded-xl text-white"
                  />
                </div>
                <DialogFooter>
                  <Button
                    className="w-full h-11 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold uppercase tracking-wider"
                    onClick={handleUpdateDeposit}
                  >
                    Save Amount
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <Switch
              checked={dailyDepositActive}
              onCheckedChange={setDailyDepositActive}
              className="data-[state=checked]:bg-[#2563EB]"
            />
          </article>
        </div>
      </section>

      {/* Rounded-Top Obsidian Bottom Sheet */}
      <section className="flex-1 bg-[#0D1117] rounded-t-[28px] border-t border-[#262D38] px-4 pt-3 pb-8 flex flex-col gap-3.5 shadow-[0_-8px_28px_rgba(0,0,0,0.45)]">
        <div className="w-10 h-1 rounded-full bg-[#262D38] mx-auto" aria-hidden="true" />

        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#F8FAFC]">Today&apos;s Spare Change</h2>
          <span className="rounded-full bg-[#22C55E]/15 text-[#22C55E] px-2.5 py-0.5 text-xs font-bold tabular-nums">
            +₹{collectedToday} collected
          </span>
        </div>

        <div className="rounded-3xl bg-[#161B22] border border-[#262D38] divide-y divide-[#262D38] shadow-sm">
          {roundUps.slice(0, 5).map((r) => {
            const meta = getMerchantStyle(r.merchant);
            const Icon = meta.Icon;
            const ringPct = Math.min(Math.round((r.invested / Math.max(roundupNearest, 1)) * 100), 100);
            return (
              <div key={r.id} className="p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <CircularProgressRing size={44} strokeWidth={3} progress={ringPct} color={meta.color}>
                    <span className={cn('w-8 h-8 rounded-full flex items-center justify-center', meta.bgClass)}>
                      <Icon className="w-4 h-4" />
                    </span>
                  </CircularProgressRing>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#F8FAFC] truncate">{r.merchant}</p>
                    <p className="text-xs text-[#94A3B8]">₹{r.spend} spend → Auto Round-Up</p>
                  </div>
                </div>
                <span className="text-sm font-bold text-[#22C55E] tabular-nums shrink-0">+₹{r.invested}</span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
