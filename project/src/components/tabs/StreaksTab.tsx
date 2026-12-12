"use client";

import React from 'react';
import { useBuzzit } from '@/lib/store';
import { Award, CheckCircle2, Lock, Star, Trophy } from 'lucide-react';
import { WaveSparkline, CircularProgressRing } from '../charts/StitchCharts';
import { cn } from '@/lib/utils';

export const StreaksTab = () => {
  const { streak } = useBuzzit();
  const unlockedCount = streak.achievements.filter((a) => a.unlocked).length;
  const totalCount = streak.achievements.length || 1;
  const unlockedPct = Math.round((unlockedCount / totalCount) * 100);

  return (
    <div className="space-y-4">
      {/* Stitch Streaks Hero */}
      <section className="px-4 pt-2 space-y-3">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              {streak.currentStreak} Day Bull Streak
            </span>
            <span className="rounded-full bg-[#22C55E]/15 border border-[#22C55E]/30 text-[#22C55E] px-2.5 py-0.5 text-[11px] font-bold tabular-nums">
              x{streak.currentStreak} Multiplier
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2 mt-1">
            <p className="text-[34px] leading-none font-bold tabular-nums tracking-tight text-white shrink-0 whitespace-nowrap">
              {streak.totalRewardPoints.toLocaleString()} pts
            </p>
            <span className="text-xs font-medium text-[#94A3B8] text-right">
              Consistency compounds wealth
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex-1 rounded-full bg-white/10 border border-white/15 text-white py-2 px-3 text-xs font-bold flex items-center justify-center gap-1.5 tabular-nums">
            <Trophy className="w-4 h-4 text-amber-400" />
            <span>Longest: {streak.longestStreak} Days</span>
          </div>
          <div className="flex-1 rounded-full bg-[#2563EB] text-white py-2 px-3 text-xs font-bold flex items-center justify-center gap-1.5">
            <Award className="w-4 h-4" />
            <span>Pro Scout</span>
          </div>
        </div>

        <WaveSparkline variant="streaks" badgeText="+300 pts" />
      </section>

      {/* Horizontal Peek Carousel */}
      <section className="px-4 flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#94A3B8]">Streak Milestones</h2>
          <span className="text-xs font-semibold text-[#94A3B8]">
            {unlockedCount} / {streak.achievements.length} Unlocked ›
          </span>
        </div>

        <div
          aria-roledescription="carousel"
          aria-label="Streak stats"
          className="flex gap-3 overflow-x-auto snap-x snap-mandatory overscroll-x-contain scrollbar-hide pb-1"
        >
          <div
            role="group"
            aria-roledescription="slide"
            aria-label="1 of 2"
            className="w-[295px] shrink-0 snap-center rounded-3xl bg-[#161B22] border border-[#262D38] p-3.5 shadow-md flex items-center gap-3"
          >
            <CircularProgressRing size={54} strokeWidth={5.5} progress={unlockedPct} color="#22C55E">
              <span className="text-xs font-bold text-[#F8FAFC] tabular-nums">{unlockedPct}%</span>
            </CircularProgressRing>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-1.5">
                <p className="text-[13px] font-bold text-[#F8FAFC]">Achievements</p>
                <span className="rounded-full bg-[#172554] text-[#93C5FD] px-2 py-0.5 text-[10px] font-bold tabular-nums shrink-0">
                  {unlockedCount} / {streak.achievements.length}
                </span>
              </div>
              <p className="text-[11px] text-[#94A3B8] mt-0.5 leading-snug">
                Keep investing daily to unlock your next tier
              </p>
            </div>
          </div>

          <div
            role="group"
            aria-roledescription="slide"
            aria-label="2 of 2"
            className="w-[220px] shrink-0 snap-center rounded-3xl bg-[#1C222D] border border-[#262D38] p-3.5 shadow-md flex items-center justify-between gap-2.5"
          >
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#F8FAFC] leading-tight">Reward Points</p>
              <p className="text-[11px] font-semibold text-[#22C55E] mt-0.5 tabular-nums">
                {streak.totalRewardPoints.toLocaleString()} pts earned
              </p>
            </div>
            <span className="w-9 h-9 rounded-full bg-[#22C55E]/15 text-[#22C55E] flex items-center justify-center shrink-0">
              <Star className="w-4 h-4 fill-current" />
            </span>
          </div>
        </div>
      </section>

      {/* Bottom Sheet: Achievements */}
      <section className="bg-[#0D1117] border-t border-[#262D38] rounded-t-[28px] px-4 pt-3 pb-6 space-y-3.5 shadow-[0_-8px_28px_rgba(0,0,0,0.45)]">
        <div className="w-10 h-1 rounded-full bg-[#262D38] mx-auto" />
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-[#F8FAFC]">Achievements</h3>
          <span className="rounded-full bg-[#22C55E]/15 text-[#22C55E] px-2.5 py-0.5 text-xs font-bold tabular-nums">
            {unlockedCount} / {streak.achievements.length} Unlocked
          </span>
        </div>

        <div className="space-y-2.5">
          {streak.achievements.map((ach, i) => (
            <div
              key={i}
              className={cn(
                'p-3.5 rounded-2xl flex items-center justify-between gap-3 border',
                ach.unlocked
                  ? 'bg-[#161B22] border-[#262D38]'
                  : 'bg-[#161B22] border-2 border-dashed border-[#262D38] opacity-75'
              )}
            >
              <div className="flex items-center gap-3 min-w-0">
                <CircularProgressRing
                  size={44}
                  strokeWidth={3.5}
                  progress={ach.unlocked ? 100 : 25}
                  color={ach.unlocked ? '#22C55E' : '#3B82F6'}
                >
                  <span className="text-lg">{ach.icon}</span>
                </CircularProgressRing>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#F8FAFC] truncate">{ach.name}</p>
                  <p className={cn('text-xs font-semibold tabular-nums', ach.unlocked ? 'text-[#22C55E]' : 'text-[#94A3B8]')}>
                    +{ach.points.toLocaleString()} pts
                  </p>
                </div>
              </div>
              {ach.unlocked ? (
                <CheckCircle2 className="w-5 h-5 text-[#22C55E] shrink-0" />
              ) : (
                <Lock className="w-4 h-4 text-[#94A3B8] shrink-0" />
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
