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
} from 'lucide-react';
import { Slider } from '../ui/slider';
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
  const COLORS = ['#262D38', '#22C55E'];

  const settingsItems = [
    { icon: <Calculator className="w-5 h-5 text-blue-400" />, label: 'SIP Calculator', onClick: () => setSipOpen(true) },
    { icon: <Shield className="w-5 h-5 text-blue-400" />, label: 'Security & Privacy', onClick: () => {} },
    { icon: <Bell className="w-5 h-5 text-blue-400" />, label: 'Notifications', onClick: () => {} },
    { icon: <HelpCircle className="w-5 h-5 text-blue-400" />, label: 'Help & Support', onClick: () => {} },
  ];

  const fullName = user ? `${user.firstName} ${user.lastName}` : 'Investor User';
  const userInitials = user ? `${user.firstName[0] ?? 'I'}${user.lastName[0] ?? 'U'}`.toUpperCase() : 'IU';

  return (
    <div className="flex-1 flex flex-col">
      {/* Stitch Hero Identity */}
      <section className="px-4 pt-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-14 h-14 rounded-full bg-white/15 border border-white/20 text-white flex items-center justify-center text-xl font-bold shrink-0">
            {userInitials}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-white truncate">{fullName}</h1>
              <span className="rounded-full bg-[#22C55E]/15 border border-[#22C55E]/30 text-[#22C55E] px-2 py-0.5 text-[10px] font-bold uppercase shrink-0">
                PRO
              </span>
            </div>
            <p className="text-xs text-[#94A3B8] truncate">{user?.email || 'user@buzzit.ai'}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={logout}
          className="rounded-full bg-[#2563EB] text-white px-3.5 py-2 text-xs font-bold shadow-sm shrink-0 hover:opacity-95"
        >
          Switch
        </button>
      </section>

      {/* Horizontal Auto-Detect Status Carousel */}
      <section
        aria-roledescription="carousel"
        aria-label="Auto-Detect Status"
        className="px-4 pt-4 pb-5 flex flex-col gap-2.5"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#94A3B8]">Auto-Detect Status</h2>
          <span className="text-xs font-semibold text-[#22C55E]">Native Ready ›</span>
        </div>

        <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory overscroll-x-contain scrollbar-hide">
          <article
            role="group"
            aria-roledescription="slide"
            aria-label="1 of 2"
            className="w-[275px] shrink-0 snap-center rounded-3xl bg-[#161B22] border border-[#262D38] text-[#F8FAFC] p-3.5 shadow-md flex items-center justify-between gap-3"
          >
            <div>
              <p className="text-sm font-bold text-[#F8FAFC]">SMS • Bank Alerts</p>
              <p className="text-[11px] text-[#94A3B8] mt-0.5">Android APK auto-listener</p>
            </div>
            <span className="rounded-full bg-[#22C55E]/15 text-[#22C55E] px-2.5 py-1 text-[10px] font-bold uppercase shrink-0">
              ACTIVE
            </span>
          </article>

          <article
            role="group"
            aria-roledescription="slide"
            aria-label="2 of 2"
            className="w-[225px] shrink-0 snap-center rounded-3xl bg-[#1C222D] border border-[#262D38] text-[#F8FAFC] p-3.5 shadow-md flex items-center justify-between gap-2.5"
          >
            <div>
              <p className="text-sm font-bold text-[#F8FAFC]">Round-Up Step</p>
              <p className="text-[11px] font-semibold text-blue-400 mt-0.5 tabular-nums">
                Nearest ₹{roundupNearest}
              </p>
            </div>
            <span className="w-9 h-9 rounded-full bg-[#2563EB]/15 text-blue-400 flex items-center justify-center shrink-0">
              <SlidersHorizontal className="w-4 h-4" />
            </span>
          </article>
        </div>
      </section>

      {/* Obsidian Bottom Sheet */}
      <section className="flex-1 bg-[#0D1117] rounded-t-[28px] border-t border-[#262D38] px-4 pt-3 pb-8 flex flex-col gap-4 shadow-[0_-8px_28px_rgba(0,0,0,0.45)]">
        <div className="w-10 h-1 rounded-full bg-[#262D38] mx-auto" aria-hidden="true" />

        {/* Auto Round-Up Detection */}
        <article className="rounded-3xl bg-[#161B22] border border-[#262D38] p-4 flex flex-col gap-3 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#F8FAFC]">Auto Round-Up Detection</h2>
            <span className="rounded-full bg-[#172554] text-blue-300 px-2.5 py-0.5 text-[10px] font-bold uppercase">
              NATIVE READY
            </span>
          </div>

          <div className="rounded-2xl bg-[#1C222D] border border-[#262D38] p-3.5 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-[#F8FAFC]">1. Bank &amp; UPI SMS</span>
              <span className="rounded-full bg-[#22C55E]/15 text-[#22C55E] px-2.5 py-0.5 text-[10px] font-bold uppercase">
                ACTIVE
              </span>
            </div>
            <p className="text-[11px] text-[#94A3B8]">
              Native SMS &amp; UPI Notification permissions run in the Android APK build.
            </p>
          </div>
        </article>

        {/* Round-Up Settings */}
        <article className="rounded-3xl bg-[#161B22] border border-[#262D38] p-4 flex flex-col gap-2.5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-[#F8FAFC]">Round-Up Settings</span>
            <span className="text-sm font-bold text-blue-400 tabular-nums">Nearest ₹{roundupNearest}</span>
          </div>
          <Slider
            value={[roundupNearest]}
            min={10}
            max={100}
            step={10}
            onValueChange={(v) => setRoundupNearest(v[0])}
          />
        </article>

        {/* Settings Menu (SIP Calculator inside menu, no Buzzit Leadership) */}
        <div className="rounded-3xl bg-[#161B22] border border-[#262D38] shadow-sm divide-y divide-[#262D38] overflow-hidden">
          {settingsItems.map((item, i) => (
            <button
              key={i}
              type="button"
              onClick={item.onClick}
              className="w-full p-4 flex items-center justify-between hover:bg-[#1C222D] transition-colors text-left"
            >
              <div className="flex items-center gap-3">
                {item.icon}
                <span className="text-sm font-bold text-[#F8FAFC]">{item.label}</span>
              </div>
              <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
            </button>
          ))}
        </div>

        <Dialog open={sipOpen} onOpenChange={setSipOpen}>
          <DialogContent className="bg-[#161B22] border-[#262D38] text-white rounded-3xl max-w-[360px]">
            <DialogHeader>
              <DialogTitle className="text-sm font-bold flex items-center gap-2 uppercase tracking-widest">
                <TrendingUp className="w-4 h-4 text-blue-400" /> {t('sip_calculator')}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-[#94A3B8]">{t('monthly_investment')}</span>
                  <span className="text-white font-bold">₹{sipAmount.toLocaleString()}</span>
                </div>
                <Slider value={[sipAmount]} min={500} max={50000} step={500} onValueChange={(v) => setSipAmount(v[0])} />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-[#94A3B8]">{t('investment_period')}</span>
                  <span className="text-white font-bold">{sipYears} years</span>
                </div>
                <Slider value={[sipYears]} min={1} max={30} step={1} onValueChange={(v) => setSipYears(v[0])} />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-[#94A3B8]">{t('expected_returns')} (%)</span>
                  <span className="text-white font-bold">{sipReturns}%</span>
                </div>
                <Slider value={[sipReturns]} min={5} max={30} step={0.5} onValueChange={(v) => setSipReturns(v[0])} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#1C222D] border border-[#262D38] rounded-2xl p-3 text-center">
                  <p className="text-[10px] text-[#94A3B8] font-bold uppercase mb-1">{t('total_value')}</p>
                  <h4 className="text-base font-bold text-blue-400">₹{futureValue.toLocaleString()}</h4>
                </div>
                <div className="bg-gradient-to-br from-[#16368F] to-[#2563EB] rounded-2xl p-3 text-center shadow-sm">
                  <p className="text-[10px] text-white/80 font-bold uppercase mb-1">{t('wealth_gained')}</p>
                  <h4 className="text-base font-bold text-white">₹{wealthGained.toLocaleString()}</h4>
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
                          background: '#161B22',
                          border: '1px solid #262D38',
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
                    <p className="text-[10px] font-bold text-[#94A3B8] uppercase">{t('invested')}</p>
                    <p className="text-xs font-bold text-white">₹{invested.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-[#22C55E] uppercase">{t('returns')}</p>
                    <p className="text-xs font-bold text-[#22C55E]">₹{wealthGained.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <p className="text-center text-[11px] text-[#94A3B8] pt-1">
          Buzzit v2.4.0 • Built for automated micro-investing
        </p>
      </section>
    </div>
  );
};
