"use client";

import React from 'react';
import {
  AlertCircle,
  CheckCircle,
  Utensils,
  ShoppingBag,
  Car,
  Film,
  Zap,
  MoreHorizontal,
} from 'lucide-react';
import { Slider } from '../ui/slider';
import { cn } from '@/lib/utils';
import { useBuzzit } from '@/lib/store';
import { WaveSparkline, CircularProgressRing } from '../charts/StitchCharts';

const CATEGORY_META: Record<string, { color: string; icon: React.ComponentType<{ className?: string }> }> = {
  'Food & Dining': { color: '#F59E0B', icon: Utensils },
  Shopping: { color: '#10B981', icon: ShoppingBag },
  Transport: { color: '#EF4444', icon: Car },
  Entertainment: { color: '#8B5CF6', icon: Film },
  Utilities: { color: '#3B82F6', icon: Zap },
  Others: { color: '#EC489A', icon: MoreHorizontal },
};

export const BudgetTab = () => {
  const { budgetLimit, setBudgetLimit, budgetExpenses } = useBuzzit();

  const displayExpenses = budgetExpenses.map((item) => {
    const meta = CATEGORY_META[item.name] || CATEGORY_META.Others;
    return {
      name: item.name,
      value: item.value,
      color: meta.color,
      icon: meta.icon,
    };
  });

  const totalSpent = displayExpenses.reduce((acc, curr) => acc + curr.value, 0);
  const remaining = budgetLimit - totalSpent;
  const percent = Math.min((totalSpent / Math.max(budgetLimit, 1)) * 100, 100);

  return (
    <div className="space-y-4">
      {/* Stitch Budget Hero */}
      <section className="px-4 pt-2 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">
              Total Spent This Month
            </p>
            <h2 className="text-4xl font-black tracking-tight text-white mt-1">
              ₹{totalSpent.toLocaleString()}
            </h2>
          </div>
          <div
            className={cn(
              'text-[10px] font-black px-3 py-1 rounded-full flex items-center gap-1 uppercase shrink-0',
              remaining >= 0
                ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-400'
                : 'bg-red-500/15 border border-red-500/30 text-red-400'
            )}
          >
            {remaining >= 0 ? <CheckCircle className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
            {remaining >= 0 ? `₹${remaining.toLocaleString()} left` : `Over ₹${Math.abs(remaining).toLocaleString()}`}
          </div>
        </div>

        {/* Glass Monthly Limit Control */}
        <div className="p-3.5 rounded-2xl bg-white/[0.05] border border-white/10 space-y-2.5">
          <div className="flex justify-between text-[11px] font-black uppercase tracking-wider">
            <span className="text-zinc-400">Monthly Limit</span>
            <span className="text-white">₹{budgetLimit.toLocaleString()}</span>
          </div>
          <Slider
            value={[budgetLimit]}
            min={10000}
            max={100000}
            step={1000}
            onValueChange={(v) => setBudgetLimit(v[0])}
          />
        </div>

        <WaveSparkline variant="budget" badgeText={`${percent.toFixed(0)}% used`} />
      </section>

      {/* Horizontal Budget Carousel */}
      <section
        aria-roledescription="carousel"
        aria-label="Budget metrics"
        className="px-4 flex gap-3 overflow-x-auto snap-x snap-mandatory overscroll-x-contain scrollbar-hide pb-1"
      >
        <div
          role="group"
          aria-roledescription="slide"
          aria-label="1 of 2"
          className="flex-[0_0_78%] snap-center bg-[#18181B] border border-white/10 rounded-3xl p-4 flex items-center justify-between gap-3"
        >
          <div className="space-y-1">
            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Budget Control</p>
            <p className="text-lg font-black text-white">{percent.toFixed(0)}% Utilized</p>
            <p className="text-[11px] text-zinc-400">Cap: ₹{budgetLimit.toLocaleString()}</p>
          </div>
          <CircularProgressRing
            size={52}
            strokeWidth={5}
            progress={percent}
            color={percent > 90 ? '#EF4444' : '#10B981'}
          >
            <span className="text-[10px] font-black text-white">{percent.toFixed(0)}%</span>
          </CircularProgressRing>
        </div>

        <div
          role="group"
          aria-roledescription="slide"
          aria-label="2 of 2"
          className="flex-[0_0_78%] snap-center bg-[#18181B] border border-white/10 rounded-3xl p-4 flex items-center justify-between gap-3"
        >
          <div className="space-y-1">
            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Tracked Categories</p>
            <p className="text-lg font-black text-white">{displayExpenses.length} Active</p>
            <p className="text-[11px] text-zinc-400">Auto-tagged from spends</p>
          </div>
          <CircularProgressRing size={52} strokeWidth={5} progress={80} color="#F59E0B">
            <span className="text-[11px] font-black text-white">{displayExpenses.length}</span>
          </CircularProgressRing>
        </div>
      </section>

      {/* Bottom Sheet: Spend Breakdown */}
      <section className="bg-[#0D0D0D] border-t border-white/10 rounded-t-[2rem] px-4 pt-3 pb-6 space-y-3">
        <div className="w-10 h-1 rounded-full bg-white/15 mx-auto" />
        <h3 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-400">
          Spend Breakdown
        </h3>

        <div className="bg-[#141414] border border-white/[0.08] rounded-3xl divide-y divide-white/[0.06]">
          {displayExpenses.map((exp, i) => {
            const Icon = exp.icon;
            const sharePct = totalSpent > 0 ? Math.round((exp.value / totalSpent) * 100) : 0;
            return (
              <div key={i} className="p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <CircularProgressRing size={42} strokeWidth={3.5} progress={sharePct} color={exp.color}>
                    <span style={{ color: exp.color }} className="flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </span>
                  </CircularProgressRing>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white truncate">{exp.name}</p>
                    <p className="text-[11px] text-zinc-500">{sharePct}% of monthly spend</p>
                  </div>
                </div>
                <span className="text-sm font-black text-white shrink-0">₹{exp.value.toLocaleString()}</span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
