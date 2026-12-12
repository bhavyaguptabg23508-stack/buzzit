"use client";

import React from 'react';
import {
  Utensils,
  ShoppingBag,
  Car,
  Film,
  Zap,
  MoreHorizontal,
  PieChart as PieIcon,
} from 'lucide-react';
import { Slider } from '../ui/slider';
import { cn } from '@/lib/utils';
import { useBuzzit } from '@/lib/store';
import { WaveSparkline, CircularProgressRing } from '../charts/StitchCharts';

const CATEGORY_META: Record<string, { color: string; icon: React.ComponentType<{ className?: string }> }> = {
  'Food & Dining': { color: '#F59E0B', icon: Utensils },
  Shopping: { color: '#3B82F6', icon: ShoppingBag },
  Transport: { color: '#22C55E', icon: Car },
  Entertainment: { color: '#8B5CF6', icon: Film },
  Utilities: { color: '#60A5FA', icon: Zap },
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
  const percent = Math.min(Math.round((totalSpent / Math.max(budgetLimit, 1)) * 100), 100);
  const overBudget = remaining < 0;

  return (
    <div className="flex-1 flex flex-col">
      {/* Stitch Budget Spend & Limit Hero */}
      <section className="px-4 pt-3 flex flex-col gap-3">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              Total Spent This Month
            </span>
            <span
              className={cn(
                'rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums border',
                overBudget
                  ? 'bg-red-500/15 border-red-500/30 text-red-400'
                  : 'bg-[#22C55E]/15 border-[#22C55E]/30 text-[#22C55E]'
              )}
            >
              {overBudget
                ? `Over by ₹${Math.abs(remaining).toLocaleString()}`
                : `₹${remaining.toLocaleString()} left`}
            </span>
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <p className="text-[36px] leading-none font-bold tabular-nums tracking-tight text-white">
              ₹{totalSpent.toLocaleString()}
            </p>
            <span className="text-xs font-medium text-[#94A3B8]">Stay on track with your spending</span>
          </div>
        </div>

        <div className="rounded-2xl bg-white/10 border border-white/15 px-3.5 py-2.5 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase text-white/80">Monthly Limit</span>
            <span className="text-sm font-bold text-white tabular-nums">₹{budgetLimit.toLocaleString()}</span>
          </div>
          <Slider
            value={[budgetLimit]}
            min={10000}
            max={100000}
            step={1000}
            onValueChange={(v) => setBudgetLimit(v[0])}
          />
        </div>
      </section>

      <WaveSparkline variant="budget" badgeText={`${percent}% used`} />

      {/* Horizontal Peek Carousel */}
      <section
        aria-roledescription="carousel"
        aria-label="Budget Health"
        className="px-4 pt-1 pb-5 flex flex-col gap-2.5"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#94A3B8]">Budget Health</h2>
          <span className="text-xs font-semibold text-[#94A3B8]">This Month ›</span>
        </div>

        <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory overscroll-x-contain scrollbar-hide">
          <article
            role="group"
            aria-roledescription="slide"
            aria-label="1 of 2"
            className="w-[300px] shrink-0 snap-center rounded-3xl bg-[#161B22] border border-[#262D38] text-[#F8FAFC] p-3.5 shadow-md flex items-center gap-3"
          >
            <CircularProgressRing
              size={54}
              strokeWidth={5.5}
              progress={percent}
              color={percent > 90 ? '#EF4444' : '#22C55E'}
            >
              <span className="text-xs font-bold text-[#F8FAFC] tabular-nums">{percent}%</span>
            </CircularProgressRing>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-1.5">
                <p className="text-[13px] font-bold text-[#F8FAFC]">Budget Control</p>
                <span className="rounded-full bg-[#172554] text-blue-300 px-2 py-0.5 text-[10px] font-bold shrink-0">
                  {overBudget ? 'Over Cap' : 'On Track'}
                </span>
              </div>
              <p className="text-[11px] text-[#94A3B8] mt-0.5 leading-snug">
                {overBudget ? 'Monthly spend exceeded your cap' : 'Well under your monthly spend cap'}
              </p>
            </div>
          </article>

          <article
            role="group"
            aria-roledescription="slide"
            aria-label="2 of 2"
            className="w-[220px] shrink-0 snap-center rounded-3xl bg-[#1C222D] border border-[#262D38] text-[#F8FAFC] p-3.5 shadow-md flex items-center justify-between gap-2.5"
          >
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#F8FAFC] leading-tight">{displayExpenses.length} Categories</p>
              <p className="text-[11px] font-semibold text-blue-400 mt-0.5 tabular-nums">
                ₹{totalSpent.toLocaleString()} total
              </p>
            </div>
            <span className="w-9 h-9 rounded-full bg-[#2563EB]/15 text-blue-400 flex items-center justify-center shrink-0">
              <PieIcon className="w-4 h-4" />
            </span>
          </article>
        </div>
      </section>

      {/* Obsidian Bottom Sheet */}
      <section className="flex-1 bg-[#0D1117] rounded-t-[28px] border-t border-[#262D38] px-4 pt-3 pb-8 flex flex-col gap-3.5 shadow-[0_-8px_28px_rgba(0,0,0,0.45)]">
        <div className="w-10 h-1 rounded-full bg-[#262D38] mx-auto" aria-hidden="true" />
        <div className="flex items-center justify-between">
          <h1 className="text-base font-bold text-[#F8FAFC]">Spend Breakdown</h1>
          <span className="rounded-full bg-[#172554] text-blue-300 px-2.5 py-0.5 text-xs font-bold">This Month</span>
        </div>

        <div className="rounded-3xl bg-[#161B22] border border-[#262D38] divide-y divide-[#262D38] shadow-sm">
          {displayExpenses.map((exp, i) => {
            const Icon = exp.icon;
            const sharePct = totalSpent > 0 ? Math.round((exp.value / totalSpent) * 100) : 0;
            return (
              <div key={i} className="p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <CircularProgressRing size={44} strokeWidth={3} progress={sharePct} color={exp.color}>
                    <span
                      className="w-8 h-8 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: `${exp.color}22`, color: exp.color }}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                  </CircularProgressRing>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#F8FAFC] truncate">{exp.name}</p>
                    <p className="text-xs text-[#94A3B8]">{sharePct}% of monthly spend</p>
                  </div>
                </div>
                <span className="text-sm font-bold text-[#F8FAFC] tabular-nums shrink-0">
                  ₹{exp.value.toLocaleString()}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
