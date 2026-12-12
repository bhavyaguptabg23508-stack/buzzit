"use client";

import React, { useState } from 'react';
import { useBuzzit } from '@/lib/store';
import { Button } from '../ui/button';
import { Plus, Landmark, ArrowUpRight, Timer, TrendingUp } from 'lucide-react';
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
    ? Math.min(100, Math.round((featuredGoal.current / featuredGoal.target) * 100))
    : 0;
  const featuredYearsLeft = featuredGoal
    ? Math.max(0, featuredGoal.years * (1 - featuredProgress / 100))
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
    <div className="space-y-4">
      {/* Stitch Wealth Lab Hero */}
      <section className="px-4 pt-2 space-y-3">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              {featuredGoal ? `Active Goal • ${featuredGoal.name}` : t('wealthlab')}
            </span>
            <span className="rounded-full bg-[#22C55E]/15 border border-[#22C55E]/30 text-[#22C55E] px-2.5 py-0.5 text-[11px] font-bold tabular-nums">
              {featuredProgress}% Funded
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
              if (featuredGoal) setSelectedGoalId(featuredGoal.id);
              else setIsDialogOpen(true);
            }}
            className="flex-1 rounded-full bg-[#2563EB] text-white py-2.5 px-3 text-xs font-bold shadow-sm flex items-center justify-center gap-1.5 hover:opacity-95"
          >
            <TrendingUp className="w-4 h-4" /> Invest More
          </button>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <button
                type="button"
                className="flex-1 rounded-full bg-white/10 border border-white/15 text-white py-2.5 px-3 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-white/20"
              >
                <Plus className="w-4 h-4" /> New Goal
              </button>
            </DialogTrigger>
            <DialogContent className="bg-[#161B22] border-[#262D38] text-[#F8FAFC] rounded-[2rem] max-w-[350px]">
              <DialogHeader>
                <DialogTitle className="text-base font-black uppercase tracking-wider">Create New Goal</DialogTitle>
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

        <WaveSparkline variant="wealth" badgeText={`${featuredYearsLeft.toFixed(1)} yrs left`} />
      </section>

      {/* Horizontal Goal Progress Carousel */}
      <section
        aria-roledescription="carousel"
        aria-label="Goal progress cards"
        className="px-4 flex gap-3 overflow-x-auto snap-x snap-mandatory overscroll-x-contain scrollbar-hide pb-1"
      >
        {goals.map((goal, idx) => {
          const progress = Math.min(100, (goal.current / goal.target) * 100);
          return (
            <div
              key={goal.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${idx + 1} of ${goals.length}`}
              className="w-[290px] shrink-0 snap-center rounded-3xl bg-[#161B22] border border-[#262D38] p-3.5 flex items-center gap-3"
            >
              <CircularProgressRing size={54} strokeWidth={5.5} progress={progress} color="#22C55E">
                <span className="text-xs font-bold text-[#F8FAFC] tabular-nums">{progress.toFixed(0)}%</span>
              </CircularProgressRing>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1.5">
                  <p className="text-[13px] font-bold text-[#F8FAFC] truncate">{goal.name}</p>
                  <span className="rounded-full bg-[#172554] text-[#93C5FD] px-2 py-0.5 text-[10px] font-bold tabular-nums shrink-0">
                    ₹{goal.target.toLocaleString()}
                  </span>
                </div>
                <p className="text-[11px] text-[#94A3B8] mt-0.5">
                  Saved: ₹{Math.round(goal.current).toLocaleString()} • {goal.years}y horizon
                </p>
              </div>
            </div>
          );
        })}
      </section>

      {/* Bottom Sheet: All Goals */}
      <section className="bg-[#0D1117] border-t border-[#262D38] rounded-t-[28px] px-4 pt-3 pb-6 space-y-3.5 shadow-[0_-8px_28px_rgba(0,0,0,0.45)]">
        <div className="w-10 h-1 rounded-full bg-[#262D38] mx-auto" />
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-[#F8FAFC]">All Goals</h3>
          <span className="rounded-full bg-[#172554] text-[#93C5FD] px-2.5 py-0.5 text-xs font-bold">
            {goals.length} Active
          </span>
        </div>

        <div className="space-y-3">
          {goals.map((goal) => {
            const progress = Math.min(100, (goal.current / goal.target) * 100);
            const yearsRemaining = Math.max(0, goal.years * (1 - progress / 100));

            return (
              <div
                key={goal.id}
                className="bg-[#161B22] border border-[#262D38] rounded-3xl p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <CircularProgressRing size={46} strokeWidth={4} progress={progress} color="#22C55E">
                    <Landmark className="w-4 h-4 text-[#60A5FA]" />
                  </CircularProgressRing>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#F8FAFC] uppercase truncate">{goal.name}</p>
                    <p className="text-[11px] text-[#94A3B8]">
                      ₹{Math.round(goal.current).toLocaleString()} / ₹{goal.target.toLocaleString()}
                    </p>
                    <p className="text-[10px] text-[#94A3B8] flex items-center gap-1 mt-0.5">
                      <Timer className="w-3 h-3 text-[#60A5FA]" /> {yearsRemaining.toFixed(1)} years remaining
                    </p>
                  </div>
                </div>

                <Dialog
                  open={selectedGoalId === goal.id}
                  onOpenChange={(open) => setSelectedGoalId(open ? goal.id : null)}
                >
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedGoalId(goal.id)}
                      className="h-9 px-3 rounded-full border-[#262D38] bg-[#1C222D] text-[10px] font-bold uppercase hover:bg-[#2563EB] hover:text-white text-[#60A5FA] shrink-0"
                    >
                      <ArrowUpRight className="w-3 h-3 mr-1" /> Invest
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-[#161B22] border-[#262D38] text-[#F8FAFC] rounded-[2rem] max-w-[350px]">
                    <DialogHeader>
                      <DialogTitle className="text-base font-black uppercase tracking-wider">
                        Invest in {goal.name}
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
                        className="bg-[#1C222D] border-[#262D38] rounded-xl h-12 text-center text-lg font-black text-white"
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
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
