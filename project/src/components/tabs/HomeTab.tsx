"use client";

import React, { useState } from 'react';
import { useBuzzit } from '@/lib/store';
import { Switch } from '../ui/switch';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import {
  TrendingUp,
  Plus,
  Zap,
  ShieldCheck,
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
    setPortfolio((prev) => {
      const nextInvested = prev.totalInvested + 100;
      const nextValue = prev.currentValue + 100;
      return {
        ...prev,
        totalInvested: nextInvested,
        currentValue: nextValue,
      };
    });
    toast({
      title: '₹100 Added to Portfolio',
      description: 'Invested directly into your Buzzit Wealth Wallet.',
      className: 'grey-gradient-bg font-bold border-none text-black',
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
      className: 'grey-gradient-bg font-bold border-none text-black',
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
      <section className="px-4 pt-2 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">
              {t('total_portfolio')}
            </p>
            <h2 className="text-4xl font-black tracking-tight text-white mt-1">
              {hideBalance ? '₹••••••' : `₹${portfolio.currentValue.toLocaleString()}`}
            </h2>
            <p className="text-xs font-bold text-zinc-400 mt-1">
              {t('invested')} {hideBalance ? '₹••••' : `₹${portfolio.totalInvested.toLocaleString()}`} •{' '}
              <span className="text-emerald-400">
                +{hideBalance ? '•••' : `₹${returnsAmount.toLocaleString()}`}
              </span>
            </p>
          </div>
          <div className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center gap-1 text-[11px] font-black text-emerald-400 shrink-0">
            <TrendingUp className="w-3.5 h-3.5" />
            +{portfolio.returnsPercent}% XIRR
          </div>
        </div>

        {/* Inline Action Pills */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleAdd100}
            className="flex-1 h-10 px-4 rounded-full grey-gradient-bg text-black text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg hover:opacity-90 transition-opacity"
          >
            <Plus className="w-3.5 h-3.5" /> Add ₹100
          </button>

          <Dialog open={isSpendDialogOpen} onOpenChange={setIsSpendDialogOpen}>
            <DialogTrigger asChild>
              <button
                type="button"
                className="flex-1 h-10 px-4 rounded-full bg-white/[0.08] border border-white/10 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 hover:bg-white/[0.12] transition-colors"
              >
                <Receipt className="w-3.5 h-3.5 text-zinc-300" /> Log Spend
              </button>
            </DialogTrigger>
            <DialogContent className="glass-card border-white/10 text-white rounded-[2rem] max-w-[350px]">
              <DialogHeader>
                <DialogTitle className="text-base font-black uppercase tracking-wider">Record Real Spend</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Merchant</label>
                  <Input
                    value={merchantName}
                    onChange={(e) => setMerchantName(e.target.value)}
                    placeholder="e.g. Zomato, Uber"
                    className="bg-white/5 border-white/10 rounded-xl h-11 text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Spend Amount (₹)</label>
                  <Input
                    type="number"
                    value={spendValue}
                    onChange={(e) => setSpendValue(e.target.value)}
                    placeholder="242"
                    className="bg-white/5 border-white/10 rounded-xl h-11 text-white"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  className="w-full h-11 rounded-full grey-gradient-bg text-black font-black uppercase tracking-wider"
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
              'h-10 px-3.5 rounded-full border text-xs font-black flex items-center gap-1 transition-colors',
              boost2x
                ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                : 'bg-white/[0.06] border-white/10 text-zinc-300 hover:bg-white/10'
            )}
            aria-pressed={boost2x}
          >
            <Zap className="w-3.5 h-3.5" /> 2x
          </button>
        </div>

        {/* SVG Wave Sparkline */}
        <WaveSparkline variant="home" badgeText={`+₹${collectedToday} today`} />
      </section>

      {/* Horizontal Peek Carousel */}
      <section
        aria-roledescription="carousel"
        aria-label="Wallet highlights"
        className="px-4 flex gap-3 overflow-x-auto snap-x snap-mandatory overscroll-x-contain scrollbar-hide pb-1"
      >
        <div
          role="group"
          aria-roledescription="slide"
          aria-label="1 of 2"
          className="flex-[0_0_82%] snap-center bg-[#18181B] border border-white/10 rounded-3xl p-4 flex items-center justify-between gap-3"
        >
          <div className="space-y-1">
            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Auto-Buy Milestone</p>
            <p className="text-lg font-black text-white">₹{pendingInvestment} / ₹100</p>
            <p className="text-[11px] text-zinc-400">
              {pendingInvestment >= 100 ? 'Ready to sweep!' : `₹${100 - pendingInvestment} more to auto-invest`}
            </p>
          </div>
          <CircularProgressRing size={54} strokeWidth={5} progress={pendingInvestment} color="#10B981">
            <span className="text-[11px] font-black text-white">{Math.min(pendingInvestment, 100)}%</span>
          </CircularProgressRing>
        </div>

        <div
          role="group"
          aria-roledescription="slide"
          aria-label="2 of 2"
          className="flex-[0_0_82%] snap-center bg-[#18181B] border border-white/10 rounded-3xl p-4 flex items-center justify-between gap-3"
        >
          <Dialog open={isDepositDialogOpen} onOpenChange={setIsDepositDialogOpen}>
            <DialogTrigger asChild>
              <button type="button" className="text-left space-y-1 focus:outline-none">
                <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 flex items-center gap-1.5">
                  <RefreshCcw className="w-3 h-3" /> {t('daily_deposit')}
                </p>
                <p className="text-lg font-black text-white">₹{dailyDepositAmount}/day</p>
                <p className="text-[11px] text-emerald-400 font-semibold">Tap to adjust amount</p>
              </button>
            </DialogTrigger>
            <DialogContent className="glass-card border-white/10 text-white rounded-[2rem] max-w-[350px]">
              <DialogHeader>
                <DialogTitle className="text-base font-black uppercase tracking-wider">Set Daily Deposit</DialogTitle>
              </DialogHeader>
              <div className="py-3 space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Daily Amount (₹)</label>
                <Input
                  type="number"
                  value={tempAmount}
                  onChange={(e) => setTempAmount(e.target.value)}
                  className="bg-white/5 border-white/10 h-12 text-lg font-black rounded-xl text-white"
                />
              </div>
              <DialogFooter>
                <Button
                  className="w-full h-11 rounded-full grey-gradient-bg text-black font-black uppercase tracking-wider"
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
            className="data-[state=checked]:bg-emerald-500"
          />
        </div>
      </section>

      {/* Rounded-Top Obsidian Bottom Sheet */}
      <section className="bg-[#0D0D0D] border-t border-white/10 rounded-t-[2rem] px-4 pt-3 pb-6 space-y-4">
        <div className="w-10 h-1 rounded-full bg-white/15 mx-auto" />

        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-400">
              Today&apos;s Spare Change
            </h3>
            <p className="text-[11px] text-zinc-500 font-semibold mt-0.5">
              ₹{collectedToday} invested across {roundUps.length} spends
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('wealthlab')}
            className="text-[10px] font-black uppercase tracking-wider text-zinc-300 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10"
          >
            Goals
          </button>
        </div>

        <div className="bg-[#141414] border border-white/[0.08] rounded-3xl divide-y divide-white/[0.06]">
          {roundUps.slice(0, 5).map((r) => (
            <div key={r.id} className="p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <CircularProgressRing size={42} strokeWidth={3} progress={72} color="#9CA3AF">
                  <span className="text-base">{MERCHANT_ICONS[r.merchant] || '💎'}</span>
                </CircularProgressRing>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-white truncate">{r.merchant}</p>
                  <p className="text-[11px] text-zinc-500">₹{r.spend} spent • Auto round-up</p>
                </div>
              </div>
              <span className="text-xs font-black text-emerald-400 shrink-0">+₹{r.invested}</span>
            </div>
          ))}
        </div>

        <div className="p-3.5 rounded-2xl bg-[#141414] border border-white/[0.08] flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4 text-zinc-300" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-white">{t('portfolio_holdings')}</p>
            <p className="text-[11px] text-zinc-500 truncate">
              Every ₹100 pending balance auto-sweeps into Nifty 50 &amp; Gold.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
