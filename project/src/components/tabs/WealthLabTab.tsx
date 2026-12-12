"use client";

import React, { useState } from 'react';
import { useBuzzit } from '@/lib/store';
import { Button } from '../ui/button';
import { PlusCircle, Landmark, ArrowUpRight, Timer, TrendingUp } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { WaveSparkline, CircularProgressRing } from '../charts/StitchCharts';

export const WealthLabTab = () => {
  const { goals, addGoal, topUpGoal, t } = useBuzzit();

  const [newGoalName, setNewGoalName] = useState('');
  const [newGoalTarget, setNewGoalTarget] = useState('');
  const [newGoalYears, setNewGoalYears] = useState('5');
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const [topUpAmount, setTopUpAmount] = useState('');
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);

  const featuredGoal = goals[0];
  const featuredProgress = featuredGoal
    ? Math.min((featuredGoal.current / featuredGoal.target) * 100, 100)
    : 0;
  const featuredYearsLeft = featuredGoal
    ? Math.max(featuredGoal.years * (1 - featuredProgress / 100), 0)
    : 0;

  const handleCreateGoal = () => {
    if (!newGoalName || !newGoalTarget) return;
    addGoal({
      name: newGoalName,
      target: Number(newGoalTarget),
      current: 0,
      years: Number(newGoalYears),
    });
    setNewGoalName('');
    setNewGoalTarget('');
    setIsDialogOpen(false);
  };

  const handleTopUp = () => {
    if (selectedGoalId && topUpAmount) {
      topUpGoal(selectedGoalId, Number(topUpAmount));
      setTopUpAmount('');
      setSelectedGoalId(null);
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Stitch Hero Goal Summary */}
      <section className="px-4 pt-3 flex flex-col gap-3">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              {featuredGoal ? `Active Goal • ${featuredGoal.name}` : t('wealthlab')}
            </span>
            <span className="rounded-full bg-[#22C55E]/15 border border-[#22C55E]/30 text-[#22C55E] px-2.5 py-0.5 text-[11px] font-bold tabular-nums">
              {featuredGoal ? `${featuredProgress.toFixed(0)}% Funded` : 'Ready'}
            </span>
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <p className="text-[36px] leading-none font-bold tabular-nums tracking-tight text-white">
              ₹{featuredGoal ? Math.round(featuredGoal.current).toLocaleString() : '0'}
            </p>
            <span className="text-xs font-medium text-[#94A3B8] tabular-nums">
              {featuredGoal ? `of ₹${featuredGoal.target.toLocaleString()}` : t('wealth_lab_desc')}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (featuredGoal) {
                setSelectedGoalId(featuredGoal.id);
              } else {
                setIsDialogOpen(true);
              }
            }}
            className="flex-1 rounded-full bg-[#2563EB] text-white py-2.5 px-3 text-xs font-bold shadow-sm flex items-center justify-center gap-1.5 hover:opacity-95"
          >
            <TrendingUp className="w-4 h-4" />
            <span>Invest More</span>
          </button>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <button
                type="button"
                className="flex-1 rounded-full bg-white/10 border border-white/15 text-white py-2.5 px-3 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-white/20"
              >
                <PlusCircle className="w-4 h-4" />
                <span>New Goal</span>
              </button>
            </DialogTrigger>
            <DialogContent className="bg-[#161B22] border-[#262D38] text-white rounded-3xl max-w-[350px]">
              <DialogHeader>
                <DialogTitle className="text-base font-bold uppercase tracking-wider">Create New Goal</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-[#94A3B8]">Goal Name</Label>
                  <Input
                    placeholder="e.g. Dream House"
                    value={newGoalName}
                    onChange={(e) => setNewGoalName(e.target.value)}
                    className="bg-[#1C222D] border-[#262D38] rounded-xl h-11 text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-[#94A3B8]">Target Amount (₹)</Label>
                  <Input
                    type="number"
                    placeholder="500000"
                    value={newGoalTarget}
                    onChange={(e) => setNewGoalTarget(e.target.value)}
                    className="bg-[#1C222D] border-[#262D38] rounded-xl h-11 text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-[#94A3B8]">Timeframe (Years)</Label>
                  <Input
                    type="number"
                    placeholder="5"
                    value={newGoalYears}
                    onChange={(e) => setNewGoalYears(e.target.value)}
                    className="bg-[#1C222D] border-[#262D38] rounded-xl h-11 text-white"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  className="w-full h-11 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold uppercase tracking-wider"
                  onClick={handleCreateGoal}
                >
                  Set Financial Goal
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </section>

      <WaveSparkline
        variant="wealth"
        badgeText={featuredGoal ? `${featuredYearsLeft.toFixed(1)} yrs left` : 'Plan goals'}
      />

      {/* Horizontal Goal Progress Carousel */}
      <section
        aria-roledescription="carousel"
        aria-label="Goal Progress"
        className="px-4 pt-1 pb-5 flex flex-col gap-2.5"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#94A3B8]">Goal Progress</h2>
          <span className="text-xs font-semibold text-[#94A3B8]">All goals ›</span>
        </div>

        <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory overscroll-x-contain scrollbar-hide">
          {goals.map((goal, idx) => {
            const progress = Math.min((goal.current / goal.target) * 100, 100);
            return (
              <div
                key={goal.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${idx + 1} of ${goals.length}`}
                onClick={() => setSelectedGoalId(goal.id)}
                className="w-[300px] shrink-0 snap-center rounded-3xl bg-[#161B22] border border-[#262D38] text-[#F8FAFC] p-3.5 shadow-md flex items-center gap-3 cursor-pointer hover:border-blue-500/40 transition-colors"
              >
                <CircularProgressRing size={54} strokeWidth={5.5} progress={progress} color="#22C55E">
                  <span className="text-xs font-bold text-[#F8FAFC] tabular-nums">{progress.toFixed(0)}%</span>
                </CircularProgressRing>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1.5">
                    <p className="text-[13px] font-bold text-[#F8FAFC] truncate">{goal.name}</p>
                    <span className="rounded-full bg-[#172554] text-blue-300 px-2 py-0.5 text-[10px] font-bold tabular-nums shrink-0">
                      ₹{goal.target.toLocaleString()}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#94A3B8] mt-0.5">
                    Saved: ₹{Math.round(goal.current).toLocaleString()}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Sheet: All Goals */}
      <section className="flex-1 bg-[#0D1117] rounded-t-[28px] border-t border-[#262D38] px-4 pt-3 pb-8 flex flex-col gap-3.5 shadow-[0_-8px_28px_rgba(0,0,0,0.45)]">
        <div className="w-10 h-1 rounded-full bg-[#262D38] mx-auto" aria-hidden="true" />
        <div className="flex items-center justify-between">
          <h1 className="text-base font-bold text-[#F8FAFC]">All Goals</h1>
          <span className="rounded-full bg-[#172554] text-blue-300 px-2.5 py-0.5 text-xs font-bold">
            {goals.length} Active
          </span>
        </div>

        <div className="space-y-3">
          {goals.map((goal) => {
            const progress = Math.min((goal.current / goal.target) * 100, 100);
            const yearsRemaining = Math.max(goal.years * (1 - progress / 100), 0);

            return (
              <div
                key={goal.id}
                className="rounded-3xl bg-[#161B22] border border-[#262D38] p-4 flex flex-col gap-3 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#2563EB]/15 flex items-center justify-center text-blue-400 shrink-0">
                      <Landmark className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#F8FAFC] uppercase truncate">{goal.name}</p>
                      <p className="text-xs text-[#94A3B8]">₹{goal.target.toLocaleString()} Target</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-[#172554] text-blue-300 px-2.5 py-0.5 text-[11px] font-bold">
                    {progress.toFixed(0)}%
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="h-2 w-full bg-[#262D38] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#2563EB] rounded-full transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] font-semibold">
                    <span className="text-[#94A3B8]">Saved: ₹{Math.round(goal.current).toLocaleString()}</span>
                    <span className="text-[#F8FAFC]">₹{goal.target.toLocaleString()}</span>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-[#262D38] flex items-center justify-between">
                  <span className="text-xs text-[#94A3B8] flex items-center gap-1.5">
                    <Timer className="w-3.5 h-3.5 text-blue-400" /> {yearsRemaining.toFixed(1)} years to go
                  </span>
                  <Button
                    size="sm"
                    onClick={() => setSelectedGoalId(goal.id)}
                    className="h-8 px-3.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[11px] font-bold"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5 mr-1" /> Invest More
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        <Dialog
          open={!!selectedGoalId}
          onOpenChange={(open) => !open && setSelectedGoalId(null)}
        >
          <DialogContent className="bg-[#161B22] border-[#262D38] text-white rounded-3xl max-w-[350px]">
            <DialogHeader>
              <DialogTitle className="text-base font-bold uppercase tracking-wider">
                Invest in {goals.find((g) => g.id === selectedGoalId)?.name}
              </DialogTitle>
            </DialogHeader>
            <div className="py-3 space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-[#94A3B8]">
                Amount to Invest (₹)
              </Label>
              <Input
                type="number"
                placeholder="5000"
                value={topUpAmount}
                onChange={(e) => setTopUpAmount(e.target.value)}
                className="bg-[#1C222D] border-[#262D38] rounded-xl h-12 text-center text-lg font-bold text-white"
              />
            </div>
            <DialogFooter>
              <Button
                className="w-full h-11 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold uppercase tracking-wider"
                onClick={handleTopUp}
              >
                Add Funds to Goal
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </section>
    </div>
  );
};
