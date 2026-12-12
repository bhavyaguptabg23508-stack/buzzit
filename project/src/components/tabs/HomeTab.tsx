"use client";

import React, { useState } from 'react';
import { useBuzzit } from '@/lib/store';
import { Switch } from '../ui/switch';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import {
  Plus,
  Receipt,
  RefreshCcw,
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

const MERCHANT_ICONS: Record<string, string> = {
  Uber: '🚕',
  Zomato: '🍔',
  Netflix: '📺',
  Amazon: '🛍️',
  Starbucks: '☕',
  Swiggy: '🍱',
};

export const HomeTab = ({ hideBalance = false }: { hideBalance?: boolean }) => {
  const {
    portfolio,
    setPortfolio,
    roundUps,
    addRoundUp,
    dailyDepositActive,
    setDailyDepositActive,
    dailyDepositAmount,
    setDailyDepositAmount,
    pendingInvestment,
    setActiveTab,
    t,
  } = useBuzzit();
  const { toast } = useToast();

  const [boost2x, setBoost2x] = useState(false);
  const [isSpendDialogOpen, setIsSpendDialogOpen] = useState(false);
  const [merchantName, setMerchantName] = useState('Zomato');
  const [spendValue, setSpendValue] = useState('242');

  const [isDepositDialogOpen, setIsDepositDialogOpen] = useState(false);
  const [tempAmount, setTempAmount] = useState(dailyDepositAmount.toString());

  const returnsAmount = portfolio.currentValue - portfolio.totalInvested;
  const collectedToday = roundUps.reduce((acc, r) => acc + r.invested, 0);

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
    addRoundUp(amount, merchantName.trim(), MERCHANT_ICONS[merchantName.trim()] || '💳');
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

  return (
    <div className="space-y-4">
      {/* Stitch Hero Summary */}
      <section className="px-4 pt-2 space-y-3">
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
            className="flex-1 rounded-full bg-[#2563EB] text-white py-2.5 px-3 text-xs font-bold shadow-sm flex items-center justify-center gap-1.5 hover:opacity-95"
          >
            <Plus className="w-4 h-4" /> Add ₹100
          </button>

          <Dialog open={isSpendDialogOpen} onOpenChange={setIsSpendDialogOpen}>
            <DialogTrigger asChild>
              <button
                type="button"
                className="flex-1 rounded-full bg-white/10 border border-white/15 text-white py-2.5 px-3 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-white/20"
              >
                <Receipt className="w-4 h-4" /> Log Spend
              </button>
            </DialogTrigger>
            <DialogContent className="bg-[#161B22] border-[#262D38] text-[#F8FAFC] rounded-[2rem] max-w-[350px]">
              <DialogHeader>
                <DialogTitle className="text-base font-black uppercase tracking-wider">Record Real Spend</DialogTitle>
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
                    placeholder="242"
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
            onClick={() => setBoost2x((prev) => !prev)}
            className={cn(
              'w-10 h-10 shrink-0 rounded-full border text-xs font-bold flex items-center justify-center transition-colors',
              boost2x
                ? 'bg-[#2563EB] border-[#2563EB] text-white'
                : 'bg-white/10 border-white/15 text-white hover:bg-white/20'
            )}
            aria-pressed={boost2x}
            aria-label="Boost 2x"
          >
            2x
          </button>
        </div>

        {/* SVG Wave Sparkline */}
        <WaveSparkline variant="home" badgeText={`+₹${returnsAmount.toLocaleString()}`} />
      </section>

      {/* Horizontal Peek Carousel */}
      <section className="px-4 flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#94A3B8]">Wealth Goals &amp; Auto-Save</h2>
          <button
            type="button"
            onClick={() => setActiveTab('wealthlab')}
            className="text-xs font-semibold text-[#94A3B8] hover:text-white"
          >
            View all ›
          </button>
        </div>

        <div
          aria-roledescription="carousel"
          aria-label="Wallet highlights"
          className="flex gap-3 overflow-x-auto snap-x snap-mandatory overscroll-x-contain scrollbar-hide pb-1"
        >
          <div
            role="group"
            aria-roledescription="slide"
            aria-label="1 of 2"
            className="w-[300px] shrink-0 snap-center rounded-3xl bg-[#161B22] border border-[#262D38] text-[#F8FAFC] p-3.5 shadow-md flex items-center gap-3"
          >
            <CircularProgressRing size={54} strokeWidth={5.5} progress={pendingInvestment} color="#22C55E">
              <span className="text-xs font-bold text-[#F8FAFC] tabular-nums">{Math.min(pendingInvestment, 100)}%</span>
            </CircularProgressRing>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-1.5">
                <p className="text-[13px] font-bold text-[#F8FAFC]">Auto-Buy Milestone</p>
                <span className="rounded-full bg-[#172554] text-[#93C5FD] px-2 py-0.5 text-[10px] font-bold tabular-nums shrink-0">
                  ₹{pendingInvestment}/₹100
                </span>
              </div>
              <p className="text-[11px] text-[#94A3B8] mt-0.5 leading-snug">
                ₹{Math.max(100 - pendingInvestment, 0)} away from your next automatic sweep!
              </p>
            </div>
          </div>

          <div
            role="group"
            aria-roledescription="slide"
            aria-label="2 of 2"
            className="w-[235px] shrink-0 snap-center rounded-3xl bg-[#1C222D] border border-[#262D38] text-[#F8FAFC] p-3.5 shadow-md flex items-center justify-between gap-2.5"
          >
            <Dialog open={isDepositDialogOpen} onOpenChange={setIsDepositDialogOpen}>
              <DialogTrigger asChild>
                <button type="button" className="text-left min-w-0 focus:outline-none">
                  <p className="text-sm font-bold text-[#F8FAFC] leading-tight flex items-center gap-1">
                    <RefreshCcw className="w-3 h-3 text-[#60A5FA]" /> {t('daily_deposit')}
                  </p>
                  <p className="text-[11px] font-semibold text-[#60A5FA] mt-0.5">
                    ₹{dailyDepositAmount}/day • Zero lock-in
                  </p>
                </button>
              </DialogTrigger>
              <DialogContent className="bg-[#161B22] border-[#262D38] text-[#F8FAFC] rounded-[2rem] max-w-[350px]">
                <DialogHeader>
                  <DialogTitle className="text-base font-black uppercase tracking-wider">Set Daily Deposit</DialogTitle>
                </DialogHeader>
                <div className="py-3 space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-[#94A3B8]">Daily Amount (₹)</label>
                  <Input
                    type="number"
                    value={tempAmount}
                    onChange={(e) => setTempAmount(e.target.value)}
                    className="bg-[#1C222D] border-[#262D38] h-12 text-lg font-black rounded-xl text-white"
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
          </div>
        </div>
      </section>

      {/* Rounded-Top Obsidian Bottom Sheet */}
      <section className="bg-[#0D1117] border-t border-[#262D38] rounded-t-[28px] px-4 pt-3 pb-6 space-y-3.5 shadow-[0_-8px_28px_rgba(0,0,0,0.45)]">
        <div className="w-10 h-1 rounded-full bg-[#262D38] mx-auto" />

        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-[#F8FAFC]">Today&apos;s Spare Change</h3>
          <span className="rounded-full bg-[#22C55E]/15 text-[#22C55E] px-2.5 py-0.5 text-xs font-bold tabular-nums">
            +₹{collectedToday} collected
          </span>
        </div>

        <div className="rounded-3xl bg-[#161B22] border border-[#262D38] divide-y divide-[#262D38] shadow-sm">
          {roundUps.slice(0, 5).map((r) => (
            <div key={r.id} className="p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <CircularProgressRing size={44} strokeWidth={3} progress={72} color="#3B82F6">
                  <span className="text-base">{MERCHANT_ICONS[r.merchant] || '💎'}</span>
                </CircularProgressRing>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#F8FAFC] truncate">{r.merchant}</p>
                  <p className="text-xs text-[#94A3B8]">₹{r.spend} spend → Auto Round-Up</p>
                </div>
              </div>
              <span className="text-sm font-bold text-[#22C55E] tabular-nums shrink-0">+₹{r.invested}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
