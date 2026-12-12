"use client";

import React, { useState } from 'react';
import { useBuzzit } from '@/lib/store';
import {
  Shield,
  Bell,
  HelpCircle,
  ChevronRight,
  SlidersHorizontal,
  Calculator,
  TrendingUp,
  Smartphone,
  LogOut,
} from 'lucide-react';
import { Slider } from '../ui/slider';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export const ProfileTab = () => {
  const { roundupNearest, setRoundupNearest, user, logout, t } = useBuzzit();
  const [sipOpen, setSipOpen] = useState(false);
  const [sipAmount, setSipAmount] = useState(5000);
  const [sipYears, setSipYears] = useState(10);
  const [sipReturns, setSipReturns] = useState(12);

  const monthlyRate = sipReturns / 12 / 100;
  const months = sipYears * 12;
  const futureValue = Math.round(
    sipAmount * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate)
  );
  const invested = Math.round(sipAmount * months);
  const wealthGained = Math.max(futureValue - invested, 0);

  const pieData = [
    { name: t('invested'), value: invested },
    { name: t('returns'), value: wealthGained },
  ];
  const COLORS = ['#4a4a4a', '#a1a1a1'];

  const settingsItems = [
    { icon: <Calculator className="w-4 h-4" />, label: 'SIP Calculator', sub: 'Plan monthly returns', onClick: () => setSipOpen(true) },
    { icon: <Shield className="w-4 h-4" />, label: 'Security & Privacy', sub: 'Local device storage & controls', onClick: () => {} },
    { icon: <Bell className="w-4 h-4" />, label: 'Notifications', sub: 'Auto-sweep & milestone alerts', onClick: () => {} },
    { icon: <HelpCircle className="w-4 h-4" />, label: 'Help & Support', sub: 'FAQs & pitch demo support', onClick: () => {} },
  ];

  const fullName = user ? `${user.firstName} ${user.lastName}` : 'Investor Name';
  const userInitials = user ? `${user.firstName[0] ?? 'I'}${user.lastName[0] ?? 'U'}` : 'IU';

  return (
    <div className="space-y-4">
      {/* Stitch Hero Identity Header */}
      <section className="px-4 pt-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Avatar className="w-14 h-14 border-2 border-white/15 bg-white/10 shrink-0">
            <AvatarFallback className="grey-gradient-bg text-black font-black text-base">
              {userInitials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-black text-white truncate">{fullName}</h2>
              <span className="px-2 py-0.5 rounded-full bg-white/10 text-[9px] font-black uppercase text-zinc-200 shrink-0">
                PRO
              </span>
            </div>
            <p className="text-xs text-zinc-400 truncate">{user?.email || 'investor@buzzit.ai'}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          className="px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/10 text-[10px] font-black uppercase text-zinc-300 hover:bg-white/10 flex items-center gap-1 shrink-0"
        >
          <LogOut className="w-3 h-3" /> Switch
        </button>
      </section>

      {/* Horizontal Auto-Detect Status Peek Carousel */}
      <section
        aria-roledescription="carousel"
        aria-label="Auto-detect status"
        className="px-4 flex gap-3 overflow-x-auto snap-x snap-mandatory overscroll-x-contain scrollbar-hide pb-1"
      >
        <div
          role="group"
          aria-roledescription="slide"
          aria-label="1 of 2"
          className="flex-[0_0_78%] snap-center bg-[#18181B] border border-white/10 rounded-3xl p-4 space-y-1.5"
        >
          <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Auto-Detect Engine</p>
          <p className="text-sm font-black text-white flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-emerald-400" /> Android APK Ready
          </p>
          <p className="text-[11px] text-zinc-400">SMS + UPI Notification listener bundled in mobile build.</p>
        </div>

        <div
          role="group"
          aria-roledescription="slide"
          aria-label="2 of 2"
          className="flex-[0_0_78%] snap-center bg-[#18181B] border border-white/10 rounded-3xl p-4 space-y-1.5"
        >
          <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Auto-Sweep Threshold</p>
          <p className="text-sm font-black text-emerald-400">₹100 Auto-Invest</p>
          <p className="text-[11px] text-zinc-400">Round to nearest ₹{roundupNearest} enabled</p>
        </div>
      </section>

      {/* Bottom Sheet */}
      <section className="bg-[#0D0D0D] border-t border-white/10 rounded-t-[2rem] px-4 pt-3 pb-6 space-y-4">
        <div className="w-10 h-1 rounded-full bg-white/15 mx-auto" />

        {/* Round-Up Settings */}
        <div className="bg-[#141414] border border-white/[0.08] rounded-3xl p-4 space-y-4">
          <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2 text-white">
            <SlidersHorizontal className="w-4 h-4" /> Round-Up Settings
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center text-xs font-bold">
              <span className="text-zinc-400">Round to nearest</span>
              <span className="text-white text-sm font-black">₹{roundupNearest}</span>
            </div>
            <Slider
              value={[roundupNearest]}
              min={10}
              max={100}
              step={10}
              onValueChange={(v) => setRoundupNearest(v[0])}
            />
          </div>
        </div>

        {/* Settings Menu (includes SIP Calculator moved from Wealth Lab; no Buzzit Leadership) */}
        <div className="bg-[#141414] border border-white/[0.08] rounded-3xl divide-y divide-white/[0.06] overflow-hidden">
          {settingsItems.map((item, i) => (
            <button
              key={i}
              type="button"
              onClick={item.onClick}
              className="w-full p-4 flex items-center justify-between hover:bg-white/[0.04] transition-colors text-left"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center text-zinc-300 shrink-0">
                  {item.icon}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-white">{item.label}</p>
                  <p className="text-[11px] text-zinc-500 truncate">{item.sub}</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-zinc-500 shrink-0" />
            </button>
          ))}
        </div>

        <Dialog open={sipOpen} onOpenChange={setSipOpen}>
          <DialogContent className="glass-card border-white/10 text-white rounded-[2.5rem] max-w-[360px]">
            <DialogHeader>
              <DialogTitle className="text-sm font-black flex items-center gap-2 uppercase tracking-widest">
                <TrendingUp className="w-4 h-4 text-white" /> {t('sip_calculator')}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-5 pt-2">
              <div className="space-y-2">
                <div className="flex justify-between text-[11px] font-black">
                  <span className="text-muted-foreground uppercase tracking-widest">{t('monthly_investment')}</span>
                  <span className="text-white">₹{sipAmount.toLocaleString()}</span>
                </div>
                <Slider value={[sipAmount]} min={500} max={50000} step={500} onValueChange={(v) => setSipAmount(v[0])} />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-[11px] font-black">
                  <span className="text-muted-foreground uppercase tracking-widest">{t('investment_period')}</span>
                  <span className="text-white">{sipYears} years</span>
                </div>
                <Slider value={[sipYears]} min={1} max={30} step={1} onValueChange={(v) => setSipYears(v[0])} />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-[11px] font-black">
                  <span className="text-muted-foreground uppercase tracking-widest">{t('expected_returns')} (%)</span>
                  <span className="text-white">{sipReturns}%</span>
                </div>
                <Slider value={[sipReturns]} min={5} max={30} step={0.5} onValueChange={(v) => setSipReturns(v[0])} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white/5 rounded-2xl p-3 text-center border border-white/5">
                  <p className="text-[9px] text-muted-foreground font-black uppercase tracking-widest mb-1">
                    {t('total_value')}
                  </p>
                  <h4 className="text-base font-black text-white">₹{futureValue.toLocaleString()}</h4>
                </div>
                <div className="grey-gradient-bg rounded-2xl p-3 text-center shadow-xl">
                  <p className="text-[9px] text-black/60 font-black uppercase tracking-widest mb-1">
                    {t('wealth_gained')}
                  </p>
                  <h4 className="text-base font-black text-black">₹{wealthGained.toLocaleString()}</h4>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="h-24 w-24 shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={26}
                        outerRadius={38}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                      >
                        {pieData.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          background: 'hsl(var(--card))',
                          border: 'none',
                          borderRadius: '1rem',
                          fontSize: '10px',
                          fontWeight: 'bold',
                        }}
                        itemStyle={{ color: 'white' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-2 flex-1">
                  <div>
                    <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{t('invested')}</p>
                    <p className="text-xs font-black text-white">₹{invested.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{t('returns')}</p>
                    <p className="text-xs font-black text-white">₹{wealthGained.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <p className="text-center text-[10px] text-zinc-500 pt-2">
          Buzzit v2.4.0 • Built for automated micro-investing
        </p>
      </section>
    </div>
  );
};
