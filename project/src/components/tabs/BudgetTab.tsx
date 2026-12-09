"use client";

import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import {
  Wallet,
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
import { Progress } from '../ui/progress';
import { cn } from '@/lib/utils';
import { useBuzzit } from '@/lib/store';

const CATEGORY_META: Record<string, { color: string; icon: React.ComponentType<{ className?: string }> }> = {
  "Food & Dining": { color: '#F59E0B', icon: Utensils },
  "Shopping": { color: '#10B981', icon: ShoppingBag },
  "Transport": { color: '#EF4444', icon: Car },
  "Entertainment": { color: '#8B5CF6', icon: Film },
  "Utilities": { color: '#3B82F6', icon: Zap },
  "Others": { color: '#EC489A', icon: MoreHorizontal },
};

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const meta = CATEGORY_META[data.name] || CATEGORY_META["Others"];
    const Icon = meta.icon;
    return (
      <div className="glass-card p-3 rounded-2xl border-white/10 shadow-2xl flex items-center gap-3 bg-black/90">
        <div className="p-2 rounded-xl bg-white/10 text-white">
          <Icon className="w-4 h-4" />
        </div>
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{data.name}</p>
          <p className="text-xs font-black text-white">₹{data.value.toLocaleString()}</p>
        </div>
      </div>
    );
  }
  return null;
};

const CustomLegend = (props: any) => {
  const { payload } = props;
  if (!payload) return null;
  return (
    <div className="grid grid-cols-2 gap-2 mt-4 px-2">
      {payload.map((entry: any, index: number) => {
        const meta = CATEGORY_META[entry.value] || CATEGORY_META["Others"];
        const Icon = meta.icon;
        return (
          <div key={`item-${index}`} className="flex items-center gap-2">
            <div
              className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 bg-white/5"
              style={{ color: entry.color }}
            >
              <Icon className="w-3 h-3" />
            </div>
            <span className="text-[9px] font-black uppercase tracking-tighter text-muted-foreground truncate">{entry.value}</span>
          </div>
        );
      })}
    </div>
  );
};

export const BudgetTab = () => {
  const { budgetLimit, setBudgetLimit, budgetExpenses } = useBuzzit();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const displayExpenses = budgetExpenses.map(item => {
    const meta = CATEGORY_META[item.name] || CATEGORY_META["Others"];
    return {
      name: item.name,
      value: item.value,
      color: meta.color,
      icon: meta.icon,
    };
  });

  const totalSpent = displayExpenses.reduce((acc, curr) => acc + curr.value, 0);
  const remaining = budgetLimit - totalSpent;
  const percent = Math.min((totalSpent / budgetLimit) * 100, 100);

  return (
    <div className="space-y-6 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-black flex items-center gap-2 uppercase tracking-tighter">
          <Wallet className="w-5 h-5 text-white" /> Budget Control
        </h2>
        <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest">Stay on track with your spending</p>
      </div>

      <div className="glass-card p-6 rounded-[2.5rem] space-y-6 border border-white/5">
        <div className="space-y-2">
          <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
            <span className="text-muted-foreground">Monthly Limit</span>
            <span className="text-white">₹{budgetLimit.toLocaleString()}</span>
          </div>
          <Slider value={[budgetLimit]} min={10000} max={100000} step={1000} onValueChange={v => setBudgetLimit(v[0])} />
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-end">
            <div>
              <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">Total Spent</p>
              <h4 className="text-3xl font-black">₹{totalSpent.toLocaleString()}</h4>
            </div>
            <div className={cn(
              "text-[9px] font-black px-3 py-1.5 rounded-full flex items-center gap-1.5 uppercase tracking-tighter",
              remaining >= 0 ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"
            )}>
              {remaining >= 0 ? <CheckCircle className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
              {remaining >= 0 ? `₹${remaining.toLocaleString()} left` : `Over by ₹${Math.abs(remaining).toLocaleString()}`}
            </div>
          </div>
          <Progress value={percent} className={cn("h-2.5 bg-white/5", percent > 90 ? "bg-red-500/20" : "")} />
        </div>

        <div className="relative h-72 w-full">
          {mounted ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={displayExpenses}
                  innerRadius={55}
                  outerRadius={75}
                  paddingAngle={8}
                  dataKey="value"
                  stroke="none"
                  animationDuration={1500}
                >
                  {displayExpenses.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend content={<CustomLegend />} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full w-full flex items-center justify-center bg-white/5 rounded-[2rem]">
              <p className="text-[10px] text-muted-foreground font-black uppercase animate-pulse">Initializing Lab...</p>
            </div>
          )}
          {mounted && (
            <div className="absolute top-[40%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
              <p className="text-[8px] font-black text-muted-foreground uppercase tracking-[0.2em] leading-none">Usage</p>
              <p className="text-sm font-black text-white">{percent.toFixed(0)}%</p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/5">
          {displayExpenses.map((exp, i) => {
            const Icon = exp.icon;
            return (
              <div key={i} className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/5 group hover:border-white/20 transition-all">
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-lg"
                  style={{ backgroundColor: `${exp.color}20`, color: exp.color }}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-black truncate uppercase tracking-tighter text-muted-foreground">{exp.name}</p>
                  <p className="text-[11px] font-black text-white">₹{exp.value.toLocaleString()}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
