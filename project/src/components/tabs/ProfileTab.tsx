"use client";

import React from 'react';
import { useBuzzit } from '@/lib/store';
import { Shield, Bell, HelpCircle, ChevronRight, SlidersHorizontal, Info } from 'lucide-react';
import { Slider } from '../ui/slider';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';

export const ProfileTab = () => {
  const { roundupNearest, setRoundupNearest, user } = useBuzzit();

  const settingsItems = [
    { icon: <Shield className="w-4 h-4" />, label: "Security & Privacy" },
    { icon: <Bell className="w-4 h-4" />, label: "Notifications" },
    { icon: <HelpCircle className="w-4 h-4" />, label: "Help & Support" },
  ];

  const fullName = user ? `${user.firstName} ${user.lastName}` : "Investor Name";
  const userInitials = user ? `${user.firstName[0]}${user.lastName[0]}` : "IN";

  return (
    <div className="space-y-6 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col items-center gap-4 py-4">
        <Avatar className="w-24 h-24 border-4 border-white/5 p-1 bg-white/5">
          <AvatarImage src={`https://picsum.photos/seed/${user?.firstName || 'user'}/200/200`} />
          <AvatarFallback className="bg-white/10 text-white font-black">{userInitials}</AvatarFallback>
        </Avatar>
        <div className="text-center">
          <h2 className="text-xl font-black">{fullName}</h2>
          <p className="text-xs text-muted-foreground">{user?.email || 'investor@buzzit.ai'} • Pro Member</p>
        </div>
      </div>

      <div className="glass-card p-6 rounded-[2rem] space-y-6">
        <h3 className="text-sm font-bold flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-white" /> Round-Up Settings
        </h3>
        <div className="space-y-4">
          <div className="flex justify-between items-center text-xs font-bold">
            <span className="text-muted-foreground">Round to nearest</span>
            <span className="text-white text-sm font-black">₹{roundupNearest}</span>
          </div>
          <Slider value={[roundupNearest]} min={10} max={100} step={10} onValueChange={v => setRoundupNearest(v[0])} />
        </div>
      </div>

      <div className="glass-card rounded-[2rem] overflow-hidden">
        {settingsItems.map((item, i) => (
          <button key={i} className="w-full p-5 flex items-center justify-between hover:bg-white/5 transition-colors border-b border-white/5 last:border-none">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-2xl bg-white/5 flex items-center justify-center text-muted-foreground">
                {item.icon}
              </div>
              <span className="text-sm font-bold">{item.label}</span>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>
        ))}
      </div>

      {/* Leadership Info Section */}
      <div className="glass-card p-6 rounded-[2rem] space-y-4 border-dashed border-white/10">
        <h3 className="text-[10px] font-black uppercase tracking-[0.3em] flex items-center gap-2 text-muted-foreground">
          <Info className="w-3 h-3" /> Buzzit Leadership
        </h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Founder & CEO</p>
            <p className="text-xs font-black text-white">ANSH GUPTA</p>
          </div>
          <div className="flex justify-between items-center">
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">CTO</p>
            <p className="text-xs font-black text-white">BHAVYA GUPTA</p>
          </div>
        </div>
      </div>

      <p className="text-center text-[10px] text-muted-foreground py-4">Buzzit v2.4.0 • Built with ❤️ for wealth seekers</p>
    </div>
  );
};