"use client";

import React, { useState } from 'react';
import { useBuzzit } from '@/lib/store';
import { Button } from '../ui/button';
import { Plus, Landmark, ArrowUpRight, Timer } from 'lucide-react';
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

  const totalSaved = goals.reduce((acc, g) => acc + g.current, 0);
  const featuredGoal = goals[0];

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
      <section className="px-4 pt-2 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">
              {t('wealthlab')}
            </p>
            <h2 className="text-3xl font-black tracking-tight text-white mt-1">
              ₹{Math.round(totalSaved).toLocaleString()}
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              {featuredGoal
                ? `Top Goal: ${featuredGoal.name} (${Math.min(100, Math.round((featuredGoal.current / featuredGoal.target) * 100))}%)`
                : t('wealth_lab_desc')}
            </p>
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <button
                type="button"
                className="h-9 px-4 rounded-full grey-gradient-bg text-black text-[11px] font-black uppercase tracking-wider flex items-center gap-1 shadow-lg hover:opacity-90"
              >
                <Plus className="w-3.5 h-3.5" /> New Goal
              </button>
            </DialogTrigger>
            <DialogContent className="glass-card border-white/10 text-white rounded-[2rem] max-w-[350px]">
              <DialogHeader>
                <DialogTitle className="text-base font-black uppercase tracking-wider">Create New Goal</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Goal Name</Label>
                  <Input
                    placeholder="e.g. Dream House"
                    value={newGoalName}
                    onChange={(e) => setNewGoalName(e.target.value)}
                    className="bg-white/5 border-white/10 rounded-xl h-11 text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Target Amount (₹)</Label>
                  <Input
                    type="number"
                    placeholder="500000"
                    value={newGoalTarget}
                    onChange={(e) => setNewGoalTarget(e.target.value)}
                    className="bg-white/5 border-white/10 rounded-xl h-11 text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Timeframe (Years)</Label>
                  <Input
                    type="number"
                    placeholder="5"
                    value={newGoalYears}
                    onChange={(e) => setNewGoalYears(e.target.value)}
                    className="bg-white/5 border-white/10 rounded-xl h-11 text-white"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  className="w-full h-11 rounded-full grey-gradient-bg text-black font-black uppercase tracking-wider"
                  onClick={handleCreateGoal}
                >
                  Set Financial Goal
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <WaveSparkline variant="wealth" badgeText={`${goals.length} active goals`} />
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
              className="flex-[0_0_76%] snap-center bg-[#18181B] border border-white/10 rounded-3xl p-4 flex items-center justify-between gap-3"
            >
              <div className="min-w-0 space-y-1">
                <p className="text-xs font-black text-white truncate uppercase">{goal.name}</p>
                <p className="text-[11px] text-zinc-400">
                  ₹{Math.round(goal.current).toLocaleString()} / ₹{goal.target.toLocaleString()}
                </p>
                <p className="text-[10px] font-bold text-emerald-400">{goal.years}y horizon</p>
              </div>
              <CircularProgressRing size={50} strokeWidth={4.5} progress={progress} color="#E5E7EB">
                <span className="text-[10px] font-black text-white">{progress.toFixed(0)}%</span>
              </CircularProgressRing>
            </div>
          );
        })}
      </section>

      {/* Bottom Sheet: All Goals */}
      <section className="bg-[#0D0D0D] border-t border-white/10 rounded-t-[2rem] px-4 pt-3 pb-6 space-y-4">
        <div className="w-10 h-1 rounded-full bg-white/15 mx-auto" />
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-400">Active Goals</h3>
          <span className="text-[11px] font-bold text-zinc-500">{goals.length} targets</span>
        </div>

        <div className="space-y-3">
          {goals.map((goal) => {
            const progress = Math.min(100, (goal.current / goal.target) * 100);
            const yearsRemaining = Math.max(0, goal.years * (1 - progress / 100));

            return (
              <div
                key={goal.id}
                className="bg-[#141414] border border-white/[0.08] rounded-3xl p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <CircularProgressRing size={46} strokeWidth={4} progress={progress} color="#10B981">
                    <Landmark className="w-4 h-4 text-zinc-300" />
                  </CircularProgressRing>
                  <div className="min-w-0">
                    <p className="text-sm font-black text-white uppercase truncate">{goal.name}</p>
                    <p className="text-[11px] text-zinc-400">
                      ₹{Math.round(goal.current).toLocaleString()} / ₹{goal.target.toLocaleString()}
                    </p>
                    <p className="text-[10px] text-zinc-500 flex items-center gap-1 mt-0.5">
                      <Timer className="w-3 h-3" /> {yearsRemaining.toFixed(1)} years remaining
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
                      className="h-9 px-3 rounded-full border-white/15 bg-white/5 text-[10px] font-black uppercase hover:bg-white/10 text-white shrink-0"
                    >
                      <ArrowUpRight className="w-3 h-3 mr-1" /> Invest
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="glass-card border-white/10 text-white rounded-[2rem] max-w-[350px]">
                    <DialogHeader>
                      <DialogTitle className="text-base font-black uppercase tracking-wider">
                        Invest in {goal.name}
                      </DialogTitle>
                    </DialogHeader>
                    <div className="py-3 space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">
                        Amount to Invest (₹)
                      </Label>
                      <Input
                        type="number"
                        placeholder="5000"
                        value={topUpAmount}
                        onChange={(e) => setTopUpAmount(e.target.value)}
                        className="bg-white/5 border-white/10 rounded-xl h-12 text-center text-lg font-black text-white"
                      />
                    </div>
                    <DialogFooter>
                      <Button
                        className="w-full h-11 rounded-full grey-gradient-bg text-black font-black uppercase tracking-wider"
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
