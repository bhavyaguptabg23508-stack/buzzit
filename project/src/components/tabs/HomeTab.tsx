
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useBuzzit } from '@/lib/store';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Switch } from '../ui/switch';
import { Input } from '../ui/input';
import { 
  TrendingUp, 
  Plus, 
  RefreshCcw, 
  Zap,
  BarChart3,
  Edit2,
  ShieldCheck
} from 'lucide-react';
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";

const MERCHANT_ICONS: Record<string, any> = {
  Uber: "🚕",
  Zomato: "🍔",
  Netflix: "📺",
  Amazon: "🛍️",
  Starbucks: "☕",
};

type Timeframe = '1D' | '1W' | '1M' | '6M' | '1Y' | '5Y';
const TIMEFRAMES: Timeframe[] = ['1D', '1W', '1M', '6M', '1Y', '5Y'];

const generateMockData = (timeframe: Timeframe, baseValue: number) => {
  const points = timeframe === '1D' ? 24 : timeframe === '1W' ? 7 : 30;
  const labels = timeframe === '1D' 
    ? Array.from({length: points}, (_, i) => `${i}:00`) 
    : timeframe === '1W' 
    ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    : Array.from({length: points}, (_, i) => `Day ${i+1}`);

  return labels.map((label, i) => {
    // Unique patterns for different timeframes
    let trend = 1;
    if (timeframe === '1D') trend = 1 + (Math.random() * 0.01 - 0.005);
    else if (timeframe === '1W') trend = 1 + (i * 0.005) + (Math.random() * 0.02);
    else trend = 1 + (i * 0.01) + (Math.random() * 0.05);

    const invested = baseValue * (1 + (i * 0.001));
    const value = invested * trend;
    return { label, invested: Math.round(invested), value: Math.round(value) };
  });
};

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const isProfitable = payload[1].value >= payload[0].value;
    return (
      <div className="glass-card p-3 rounded-2xl border-white/10 shadow-2xl space-y-1 bg-black/90 backdrop-blur-xl border border-white/5 min-w-[140px]">
        <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mb-2 border-b border-white/5 pb-1">
          {payload[0].payload.label} Stats
        </p>
        <div className="flex justify-between items-center gap-4">
          <span className="text-[8px] font-black uppercase text-white/40">Invested:</span>
          <span className="text-[10px] font-black text-white/80">₹{payload[0].value.toLocaleString()}</span>
        </div>
        <div className="flex justify-between items-center gap-4">
          <span className="text-[8px] font-black uppercase text-white/40">Portfolio:</span>
          <span className={cn(
            "text-[10px] font-black",
            isProfitable ? "text-green-400" : "text-red-400"
          )}>
            ₹{payload[1].value.toLocaleString()}
          </span>
        </div>
      </div>
    );
  }
  return null;
};

export const HomeTab = () => {
  const { 
    portfolio, 
    roundUps, 
    addRoundUp, 
    dailyDepositActive, 
    setDailyDepositActive, 
    dailyDepositAmount,
    setDailyDepositAmount,
    pendingInvestment, 
    setActiveTab,
    t 
  } = useBuzzit();

  const [showChart, setShowChart] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isDepositDialogOpen, setIsDepositDialogOpen] = useState(false);
  const [tempAmount, setTempAmount] = useState(dailyDepositAmount.toString());
  const [selectedTimeframe, setSelectedTimeframe] = useState<Timeframe>('1W');

  useEffect(() => {
    setMounted(true);
  }, []);

  // Performance data is generated only after mount to avoid hydration mismatch
  const performanceData = useMemo(() => {
    if (!mounted) return [];
    return generateMockData(selectedTimeframe, portfolio.totalInvested);
  }, [selectedTimeframe, portfolio.totalInvested, mounted]);

  const handleSimulateSpend = () => {
    const merchants = ["Amazon", "Starbucks", "Zomato", "Uber"];
    const merchant = merchants[Math.floor(Math.random() * merchants.length)];
    const spend = Math.floor(Math.random() * 500) + 50;
    addRoundUp(spend, merchant, merchant);
  };

  const handleUpdateDeposit = () => {
    const val = parseInt(tempAmount);
    if (!isNaN(val) && val > 0) {
      setDailyDepositAmount(val);
      setIsDepositDialogOpen(false);
    }
  };

  const isProfitable = portfolio.currentValue >= portfolio.totalInvested;
  const chartLineColor = isProfitable ? "#10b981" : "#ef4444"; 

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
      {/* Portfolio Card */}
      <Card className="grey-gradient-bg border-none text-black overflow-hidden relative rounded-[2.5rem] shadow-2xl">
        <div className="absolute top-0 right-0 w-32 h-32 bg-black/5 rounded-full -mr-16 -mt-16 blur-3xl" />
        <CardContent className="p-8 relative">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-black/50 text-[10px] font-black uppercase tracking-[0.2em]">{t('total_portfolio')}</p>
              <h2 className="text-4xl font-black tracking-tight mt-1">₹{portfolio.currentValue.toLocaleString()}</h2>
            </div>
            <div className="flex flex-col items-end gap-2">
              <div className="bg-black/10 px-3 py-1.5 rounded-full flex items-center gap-1.5 text-[10px] font-black">
                <TrendingUp className="w-3 h-3" />
                +{portfolio.returnsPercent}%
              </div>
              <button 
                onClick={() => setShowChart(!showChart)}
                className="flex items-center gap-1 text-[9px] font-black uppercase tracking-widest text-black/40 hover:text-black/70 transition-colors"
              >
                <BarChart3 className="w-3 h-3" />
                {showChart ? 'Close Chart' : 'Show Chart'}
              </button>
            </div>
          </div>

          {showChart && (
            <div className="mt-6 pt-6 border-t border-black/5 animate-in slide-in-from-top-2 duration-300 space-y-4">
              <div className="flex justify-between gap-1 overflow-x-auto pb-2 scrollbar-hide">
                {TIMEFRAMES.map((tf) => (
                  <button
                    key={tf}
                    onClick={() => setSelectedTimeframe(tf)}
                    className={cn(
                      "px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-tighter transition-all",
                      selectedTimeframe === tf 
                        ? "bg-black text-white" 
                        : "bg-black/5 text-black/40 hover:bg-black/10"
                    )}
                  >
                    {tf}
                  </button>
                ))}
              </div>
              
              <div className="h-44 w-full">
                {mounted ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={performanceData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                      <XAxis 
                        dataKey="label" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#000', opacity: 0.3, fontSize: 8, fontWeight: 800 }} 
                      />
                      <YAxis hide domain={['dataMin - 500', 'dataMax + 500']} />
                      <Tooltip 
                        content={<CustomTooltip />} 
                        cursor={{ stroke: 'rgba(0,0,0,0.1)', strokeWidth: 1.5, strokeDasharray: '4 4' }}
                        trigger="click"
                      />
                      <Line 
                        type="monotone" 
                        dataKey="invested" 
                        stroke="#000" 
                        strokeWidth={1} 
                        strokeDasharray="4 4"
                        strokeOpacity={0.25}
                        dot={false}
                        activeDot={false}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="value" 
                        stroke={chartLineColor} 
                        strokeWidth={2.5} 
                        dot={false}
                        activeDot={{ r: 4, fill: '#000', stroke: '#fff', strokeWidth: 1.5 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full w-full bg-black/5 animate-pulse rounded-2xl" />
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-black/10">
            <div>
              <p className="text-black/50 text-[9px] uppercase font-black tracking-widest">{t('invested')}</p>
              <p className="text-lg font-black">₹{portfolio.totalInvested.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-black/50 text-[9px] uppercase font-black tracking-widest">{t('returns')}</p>
              <p className="text-lg font-black">+₹{(portfolio.currentValue - portfolio.totalInvested).toLocaleString()}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Primary Portfolio Section */}
      <div className="glass-card p-6 rounded-[2.5rem] space-y-4 border border-white/5 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
          <ShieldCheck className="w-20 h-20 text-white" />
        </div>
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10">
              <ShieldCheck className="w-5 h-5 text-white/60" />
            </div>
            <div>
              <h4 className="text-xs font-black uppercase tracking-widest">{t('portfolio_holdings')}</h4>
              <p className="text-[10px] text-muted-foreground font-bold">Standard Investment Account</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm font-black text-white">₹{portfolio.currentValue.toLocaleString()}</p>
          </div>
        </div>

        {/* Pending Investment Progress */}
        <div className="space-y-3 pt-2">
          <div className="flex justify-between items-center">
            <h4 className="text-[9px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <Zap className="w-3 h-3 text-white/40" /> {t('pending_investment')}
            </h4>
            <span className="text-[10px] font-black text-white">₹{pendingInvestment}/₹100</span>
          </div>
          <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
            <div 
              className="h-full bg-white transition-all duration-1000 ease-out" 
              style={{ width: `${Math.min(pendingInvestment, 100)}%` }} 
            />
          </div>
        </div>
      </div>


      {/* Recent Activity */}
      <div className="space-y-4">
        <div className="flex justify-between items-center px-1">
          <h3 className="font-black text-[10px] text-muted-foreground uppercase tracking-[0.3em]">{t('recent_activity')}</h3>
          <span className="text-white font-black text-[10px] uppercase tracking-tighter">₹{roundUps.reduce((acc, r) => acc + r.invested, 0)} COLLECTED TODAY</span>
        </div>
        <div className="space-y-3">
          {roundUps.slice(0, 3).map((r) => (
            <div key={r.id} className="glass-card p-4 rounded-[2rem] flex items-center justify-between hover:bg-white/5 transition-all group border border-white/5">
              <div className="flex gap-4 items-center">
                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-white border border-white/5 group-hover:scale-105 transition-transform text-2xl">
                  {MERCHANT_ICONS[r.merchant] || "💎"}
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{r.merchant}</p>
                  <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-tight">₹{r.spend} SPENT</p>
                </div>
              </div>
              <div className="text-white font-black text-xs">
                + ₹{r.invested}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Button className="rounded-full grey-gradient-bg text-black hover:opacity-90 h-14 text-xs font-black uppercase tracking-widest border-none shadow-xl">
          <Plus className="w-4 h-4" /> {t('add_money')}
        </Button>
        <Button variant="outline" className="rounded-full h-14 text-xs font-black uppercase tracking-widest border-white/10 hover:bg-white/5 text-white" onClick={handleSimulateSpend}>
          <RefreshCcw className="w-4 h-4" /> {t('simulate_spend')}
        </Button>
      </div>

      {/* Daily Auto-Deposit */}
      <div className="glass-card p-6 rounded-[2.5rem] flex items-center justify-between border-dashed border-white/10 bg-white/[0.01]">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
             <RefreshCcw className="w-4 h-4 text-white/40" />
          </div>
          <Dialog open={isDepositDialogOpen} onOpenChange={setIsDepositDialogOpen}>
            <DialogTrigger asChild>
              <div className="cursor-pointer group">
                <p className="text-sm font-bold text-white flex items-center gap-2">
                  {t('daily_deposit')} <Edit2 className="w-3 h-3 opacity-0 group-hover:opacity-40 transition-opacity" />
                </p>
                <p className="text-[10px] text-muted-foreground uppercase font-black tracking-tighter">₹{dailyDepositAmount}/DAY • AUTOMATED</p>
              </div>
            </DialogTrigger>
            <DialogContent className="glass-card border-white/10 text-white rounded-[2.5rem]">
              <DialogHeader>
                <DialogTitle className="text-xl font-black uppercase tracking-tighter">Set Daily Deposit</DialogTitle>
              </DialogHeader>
              <div className="py-6 space-y-4">
                <div className="space-y-2">
                  <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Daily Amount (₹)</p>
                  <Input 
                    type="number" 
                    value={tempAmount} 
                    onChange={e => setTempAmount(e.target.value)}
                    className="bg-white/5 border-white/10 h-14 text-xl font-black rounded-2xl"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button className="w-full h-14 rounded-full grey-gradient-bg text-black font-black uppercase tracking-widest" onClick={handleUpdateDeposit}>
                  Save Amount
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
        <Switch checked={dailyDepositActive} onCheckedChange={setDailyDepositActive} className="data-[state=checked]:bg-gray-400" />
      </div>
    </div>
  );
};
