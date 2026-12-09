"use client";

import React from 'react';
import { useBuzzit } from '@/lib/store';
import { Flame, Star, Trophy, Target, Award, Crown, CheckCircle2 } from 'lucide-react';
import { Progress } from '../ui/progress';
import { cn } from '@/lib/utils';

export const StreaksTab = () => {
  const { streak } = useBuzzit();

  return (
    <div className="space-y-6 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="glass-card p-10 rounded-[3rem] text-center space-y-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-5">
          <Flame className="w-32 h-32 text-white" />
        </div>
        
        <div className="relative inline-block">
          <div className="w-28 h-28 rounded-full bg-white flex items-center justify-center shadow-2xl ring-8 ring-white/5">
            <Flame className="w-14 h-14 text-black" />
          </div>
          <div className="absolute -bottom-2 -right-2 bg-white text-black w-12 h-12 rounded-full flex items-center justify-center text-sm font-black border-4 border-[#0d0d0d] shadow-lg">
            x{streak.currentStreak}
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="text-3xl font-black text-white uppercase tracking-tighter">{streak.currentStreak} DAY STREAK</h2>
          <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-[0.2em]">Consistency is the new wealth.</p>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-full py-2.5 px-6 inline-flex items-center gap-2 text-[10px] font-black text-white uppercase tracking-widest">
          <Star className="w-4 h-4 fill-white text-white" />
          {streak.totalRewardPoints} REWARD POINTS
        </div>

        <div className="flex justify-center gap-10 pt-6 border-t border-white/5">
          <div>
            <p className="text-[9px] text-muted-foreground uppercase font-black tracking-widest">LONGEST</p>
            <p className="font-black text-sm text-white">{streak.longestStreak} DAYS</p>
          </div>
          <div className="w-px bg-white/10" />
          <div>
            <p className="text-[9px] text-muted-foreground uppercase font-black tracking-widest">RANK</p>
            <p className="font-black text-sm text-white">PRO SCOUT</p>
          </div>
        </div>
      </div>

      <div className="space-y-5">
        <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] flex items-center gap-2 px-1">
          <Trophy className="w-4 h-4" /> ACHIEVEMENTS
        </h3>
        <div className="space-y-3">
          {streak.achievements.map((ach, i) => (
            <div key={i} className={cn(
              "glass-card p-5 rounded-[2.5rem] flex items-center justify-between transition-all",
              !ach.unlocked && "opacity-30 grayscale"
            )}>
              <div className="flex items-center gap-5">
                <div className={cn(
                  "w-14 h-14 rounded-[1.5rem] flex items-center justify-center text-3xl",
                  ach.unlocked ? "bg-white/5 border border-white/10" : "bg-black"
                )}>
                  {ach.icon}
                </div>
                <div>
                  <p className="text-sm font-black text-white uppercase tracking-tight">{ach.name}</p>
                  <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest">+{ach.points} POINTS</p>
                </div>
              </div>
              {ach.unlocked ? (
                <CheckCircle2 className="w-6 h-6 text-white" />
              ) : (
                <div className="w-6 h-6 rounded-full border-2 border-dashed border-white/20" />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};