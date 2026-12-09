
"use client";

import React, { useState, useEffect } from 'react';
import { useBuzzit } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Slider } from '../ui/slider';
import { Progress } from '../ui/progress';
import { Plus, Calendar, TrendingUp, Landmark, ArrowUpRight, Timer } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const WealthChartLogo = ({ className }: { className?: string }) => (
  <div className={cn("relative flex flex-col items-center justify-center", className)}>
    <TrendingUp className="w-full h-full text-current" />
  </div>
);

export const WealthLabTab = () => {
  const { goals, addGoal, topUpGoal, t } = useBuzzit();
  const [mounted, setMounted] = useState(false);
  
  // SIP Calculator State
  const [sipAmount, setSipAmount] = useState(5000);
  const [sipYears, setSipYears] = useState(10);
  const [sipReturns, setSipReturns] = useState(12);

  // New Goal State
  const [newGoalName, setNewGoalName] = useState('');
  const [newGoalTarget, setNewGoalTarget] = useState('');
  const [newGoalYears, setNewGoalYears] = useState('5');
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Top up state
  const [topUpAmount, setTopUpAmount] = useState('');
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleCreateGoal = () => {
    if (!newGoalName || !newGoalTarget) return;
    addGoal({
      name: newGoalName,
      target: Number(newGoalTarget),
      current: 0,
      years: Number(newGoalYears)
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

  const calculateSip = () => {
    const monthlyRate = sipReturns / 12 / 100;
    const months = sipYears * 12;
    const futureValue = sipAmount * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate);
    const invested = sipAmount * months;
    return {
      futureValue: Math.round(futureValue),
      invested: Math.round(invested),
      wealthGained: Math.round(futureValue - invested)
    };
  };

  const results = calculateSip();

  const pieData = [
    { name: t('invested'), value: results.invested },
    { name: t('returns'), value: results.wealthGained },
  ];
  const COLORS = ['#4a4a4a', '#a1a1a1'];

  return (
    <div className="space-y-6 pb-24 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-black flex items-center gap-2 grey-gradient-text">
          <WealthChartLogo className="w-8 h-8 text-white" /> {t('wealthlab')}
        </h2>
        <p className="text-xs text-muted-foreground font-medium">{t('wealth_lab_desc')}</p>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center px-1">
          <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Active Goals</h3>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="sm" className="h-7 text-white text-[10px] font-black uppercase hover:bg-white/5 border border-white/10 rounded-full px-4">
                <Plus className="w-3 h-3 mr-1" /> New Goal
              </Button>
            </DialogTrigger>
            <DialogContent className="glass-card border-white/10 text-white rounded-[2.5rem] shadow-2xl">
              <DialogHeader>
                <DialogTitle className="text-xl font-black uppercase tracking-tighter">Create New Goal</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Goal Name</Label>
                  <Input 
                    placeholder="e.g. Dream House" 
                    value={newGoalName} 
                    onChange={e => setNewGoalName(e.target.value)}
                    className="bg-white/5 border-white/10 rounded-2xl h-12"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Target Amount (₹)</Label>
                  <Input 
                    type="number" 
                    placeholder="500000" 
                    value={newGoalTarget} 
                    onChange={e => setNewGoalTarget(e.target.value)}
                    className="bg-white/5 border-white/10 rounded-2xl h-12"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Timeframe (Years)</Label>
                  <Input 
                    type="number" 
                    placeholder="5" 
                    value={newGoalYears} 
                    onChange={e => setNewGoalYears(e.target.value)}
                    className="bg-white/5 border-white/10 rounded-2xl h-12"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button className="w-full h-14 rounded-full grey-gradient-bg text-black font-black uppercase tracking-widest" onClick={handleCreateGoal}>
                  Set Financial Goal
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {goals.map(goal => {
          const progress = (goal.current / goal.target) * 100;
          const monthlyNeeded = (goal.target - goal.current) / (goal.years * 12);
          const yearsRemaining = goal.years * (1 - progress/100);
          
          return (
            <div key={goal.id} className="glass-card p-6 rounded-[2.5rem] space-y-4 border-white/5 group hover:border-white/20 transition-all bg-white/[0.01]">
              <div className="flex justify-between items-start">
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-white/40">
                    <Landmark className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-black text-sm uppercase tracking-tight">{goal.name}</p>
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-1">
                      ₹{goal.target.toLocaleString()} Target
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-black text-white bg-white/10 px-3 py-1 rounded-full">
                    {progress.toFixed(0)}%
                  </span>
                </div>
              </div>
              
              <div className="space-y-2.5">
                <Progress value={progress} className="h-2 bg-white/5" />
                <div className="flex justify-between text-[10px] font-black">
                  <span className="text-muted-foreground">Saved: ₹{Math.round(goal.current).toLocaleString()}</span>
                  <span className="text-white">₹{goal.target.toLocaleString()}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-white/5 grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <p className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Projection</p>
                  <div className="flex items-center gap-2 text-[10px] text-white font-bold uppercase tracking-tighter">
                    <Timer className="w-3 h-3 text-white/40" />
                    {yearsRemaining.toFixed(1)} years to go
                  </div>
                </div>
                
                <div className="flex justify-end items-center">
                  <Dialog onOpenChange={(open) => !open && setSelectedGoalId(null)}>
                    <DialogTrigger asChild>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => setSelectedGoalId(goal.id)}
                        className="h-9 px-4 rounded-full border-white/10 text-[9px] font-black uppercase hover:bg-white/10 text-white"
                      >
                        <ArrowUpRight className="w-3 h-3 mr-1" /> Invest More
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="glass-card border-white/10 text-white rounded-[2.5rem] shadow-2xl">
                      <DialogHeader>
                        <DialogTitle className="text-xl font-black uppercase tracking-tighter">Invest in {goal.name}</DialogTitle>
                      </DialogHeader>
                      <div className="py-6 space-y-4 text-center">
                        <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-4">
                          <Landmark className="w-8 h-8 text-white opacity-40" />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Amount to Invest</Label>
                          <Input 
                            type="number" 
                            placeholder="₹ 5,000" 
                            value={topUpAmount}
                            onChange={e => setTopUpAmount(e.target.value)}
                            className="bg-white/5 border-white/10 rounded-2xl h-14 text-center text-xl font-black"
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button className="w-full h-14 rounded-full grey-gradient-bg text-black font-black uppercase tracking-widest" onClick={handleTopUp}>
                          Add Funds to Goal
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <Card className="glass-card border-none rounded-[2.5rem] bg-white/[0.01]">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-black flex items-center gap-2 uppercase tracking-widest">
            <WealthChartLogo className="w-4 h-4 text-white" /> SIP Calculator
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-5">
            <div className="space-y-2">
              <div className="flex justify-between text-[11px] font-black">
                <span className="text-muted-foreground uppercase tracking-widest">{t('monthly_investment')}</span>
                <span className="text-white">₹{sipAmount.toLocaleString()}</span>
              </div>
              <Slider value={[sipAmount]} min={500} max={50000} step={500} onValueChange={v => setSipAmount(v[0])} />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-[11px] font-black">
                <span className="text-muted-foreground uppercase tracking-widest">{t('investment_period')}</span>
                <span className="text-white">{sipYears} years</span>
              </div>
              <Slider value={[sipYears]} min={1} max={30} step={1} onValueChange={v => setSipYears(v[0])} />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-[11px] font-black">
                <span className="text-muted-foreground uppercase tracking-widest">{t('expected_returns')} (%)</span>
                <span className="text-white">{sipReturns}%</span>
              </div>
              <Slider value={[sipReturns]} min={5} max={30} step={0.5} onValueChange={v => setSipReturns(v[0])} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/5 rounded-3xl p-4 flex flex-col items-center justify-center text-center border border-white/5">
              <p className="text-[9px] text-muted-foreground font-black uppercase tracking-widest mb-1">{t('total_value')}</p>
              <h4 className="text-lg font-black text-white">₹{results.futureValue.toLocaleString()}</h4>
            </div>
            <div className="grey-gradient-bg rounded-3xl p-4 flex flex-col items-center justify-center text-center shadow-xl">
              <p className="text-[9px] text-black/60 font-black uppercase tracking-widest mb-1">{t('wealth_gained')}</p>
              <h4 className="text-lg font-black text-black">₹{results.wealthGained.toLocaleString()}</h4>
            </div>
          </div>

          <div className="flex items-center gap-6 py-2">
            <div className="h-32 w-32 shrink-0">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={35}
                      outerRadius={50}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ background: 'hsl(var(--card))', border: 'none', borderRadius: '1rem', fontSize: '10px', fontWeight: 'bold' }}
                      itemStyle={{ color: 'white' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full bg-secondary/20 rounded-full animate-pulse" />
              )}
            </div>
            <div className="space-y-3 flex-1">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-gray-600" />
                <div className="min-w-0">
                  <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{t('invested')}</p>
                  <p className="text-xs font-black text-white">₹{results.invested.toLocaleString()}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-gray-400" />
                <div className="min-w-0">
                  <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{t('returns')}</p>
                  <p className="text-xs font-black text-white">₹{results.wealthGained.toLocaleString()}</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
