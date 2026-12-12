"use client";

import React from 'react';
import { useBuzzit } from '@/lib/store';
import { Flame, Star, Trophy, CheckCircle2 } from 'lucide-react';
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
      <section className="px-4 pt-2 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-400">
              Bull Saving Streak
            </p>
            <h2 className="text-3xl font-black tracking-tight text-white mt-1 flex items-center gap-2">
              {streak.currentStreak} Day Streak
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-white text-black font-black">
                x{streak.currentStreak}
              </span>
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              Consistency compounds spare change every single day.
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl grey-gradient-bg flex items-center justify-center shrink-0 shadow-xl">
            <Flame className="w-6 h-6 text-black fill-black" />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className="px-3 py-1 rounded-full bg-white/[0.08] border border-white/10 text-[10px] font-black uppercase text-white inline-flex items-center gap-1.5">
            <Star className="w-3 h-3 text-amber-400 fill-amber-400" /> {streak.totalRewardPoints} pts
          </span>
          <span className="px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-[10px] font-black uppercase text-zinc-300">
            Longest: {streak.longestStreak}d
          </span>
          <span className="px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-[10px] font-black uppercase text-zinc-300">
            Pro Scout
          </span>
        </div>

        <WaveSparkline variant="streaks" badgeText={`${streak.totalRewardPoints} pts`} />
      </section>

      {/* Horizontal Peek Carousel */}
      <section
        aria-roledescription="carousel"
        aria-label="Streak stats"
        className="px-4 flex gap-3 overflow-x-auto snap-x snap-mandatory overscroll-x-contain scrollbar-hide pb-1"
      >
        <div
          role="group"
          aria-roledescription="slide"
          aria-label="1 of 2"
          className="flex-[0_0_78%] snap-center bg-[#18181B] border border-white/10 rounded-3xl p-4 flex items-center justify-between gap-3"
        >
          <div className="space-y-1">
            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Achievements</p>
            <p className="text-lg font-black text-white">
              {unlockedCount} / {streak.achievements.length}
            </p>
            <p className="text-[11px] text-zinc-400">Badges unlocked</p>
          </div>
          <CircularProgressRing size={50} strokeWidth={4.5} progress={unlockedPct} color="#F59E0B">
            <span className="text-[10px] font-black text-white">{unlockedPct}%</span>
          </CircularProgressRing>
        </div>

        <div
          role="group"
          aria-roledescription="slide"
          aria-label="2 of 2"
          className="flex-[0_0_78%] snap-center bg-[#18181B] border border-white/10 rounded-3xl p-4 flex items-center justify-between gap-3"
        >
          <div className="space-y-1">
            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Reward Points</p>
            <p className="text-lg font-black text-white">{streak.totalRewardPoints} pts</p>
            <p className="text-[11px] text-emerald-400">Redeemable perks soon</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center">
            <Trophy className="w-5 h-5 text-amber-400" />
          </div>
        </div>
      </section>

      {/* Bottom Sheet: Milestones */}
      <section className="bg-[#0D0D0D] border-t border-white/10 rounded-t-[2rem] px-4 pt-3 pb-6 space-y-3">
        <div className="w-10 h-1 rounded-full bg-white/15 mx-auto" />
        <h3 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-400 flex items-center gap-2">
          <Trophy className="w-3.5 h-3.5" /> Milestones &amp; Badges
        </h3>

        <div className="space-y-2.5">
          {streak.achievements.map((ach, i) => (
            <div
              key={i}
              className={cn(
                'p-3.5 rounded-2xl flex items-center justify-between gap-3 border',
                ach.unlocked
                  ? 'bg-[#141414] border-white/[0.08]'
                  : 'bg-[#111113] border-dashed border-white/10 opacity-50'
              )}
            >
              <div className="flex items-center gap-3 min-w-0">
                <CircularProgressRing
                  size={44}
                  strokeWidth={3.5}
                  progress={ach.unlocked ? 100 : 25}
                  color={ach.unlocked ? '#F59E0B' : '#52525B'}
                >
                  <span className="text-lg">{ach.icon}</span>
                </CircularProgressRing>
                <div className="min-w-0">
                  <p className="text-sm font-black text-white truncate">{ach.name}</p>
                  <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">+{ach.points} pts</p>
                </div>
              </div>
              {ach.unlocked ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              ) : (
                <span className="text-[10px] font-black uppercase text-zinc-500 shrink-0">Locked</span>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
