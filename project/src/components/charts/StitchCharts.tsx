"use client";

import React from 'react';

type SparkVariant = 'home' | 'wealth' | 'streaks' | 'budget';

interface WaveSparklineProps {
  variant?: SparkVariant;
  badgeText?: string;
}

const PATH_CONFIG: Record<SparkVariant, { d: string; fill: string; dotX: number; dotY: number }> = {
  home: {
    d: 'M0 78 C 40 72, 70 46, 110 56 C 145 64, 175 26, 215 36 C 245 44, 275 16, 300 24',
    fill: 'M0 78 C 40 72, 70 46, 110 56 C 145 64, 175 26, 215 36 C 245 44, 275 16, 300 24 L 300 100 L 0 100 Z',
    dotX: 224,
    dotY: 36,
  },
  wealth: {
    d: 'M0 84 C 45 78, 80 62, 125 60 C 170 58, 200 32, 240 34 C 268 35, 285 18, 300 12',
    fill: 'M0 84 C 45 78, 80 62, 125 60 C 170 58, 200 32, 240 34 C 268 35, 285 18, 300 12 L 300 100 L 0 100 Z',
    dotX: 230,
    dotY: 34,
  },
  streaks: {
    d: 'M0 80 C 40 60, 75 72, 115 48 C 155 24, 195 44, 235 28 C 262 18, 282 14, 300 16',
    fill: 'M0 80 C 40 60, 75 72, 115 48 C 155 24, 195 44, 235 28 C 262 18, 282 14, 300 16 L 300 100 L 0 100 Z',
    dotX: 220,
    dotY: 33,
  },
  budget: {
    d: 'M0 64 C 45 50, 85 72, 130 58 C 175 44, 210 62, 250 40 C 275 28, 288 32, 300 26',
    fill: 'M0 64 C 45 50, 85 72, 130 58 C 175 44, 210 62, 250 40 C 275 28, 288 32, 300 26 L 300 100 L 0 100 Z',
    dotX: 215,
    dotY: 51,
  },
};

export const WaveSparkline = ({ variant = 'home', badgeText }: WaveSparklineProps) => {
  const cfg = PATH_CONFIG[variant];
  const gradId = `waveGrad-${variant}`;
  const lineGradId = `lineGrad-${variant}`;

  return (
    <div className="relative h-24 w-full overflow-hidden rounded-2xl">
      <svg
        viewBox="0 0 300 100"
        preserveAspectRatio="none"
        className="w-full h-full block"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#9CA3AF" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#9CA3AF" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={lineGradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#9CA3AF" />
            <stop offset="50%" stopColor="#E5E7EB" />
            <stop offset="100%" stopColor="#D1D5DB" />
          </linearGradient>
        </defs>
        <path d={cfg.fill} fill={`url(#${gradId})`} />
        <path
          d={cfg.d}
          fill="none"
          stroke={`url(#${lineGradId})`}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx={cfg.dotX} cy={cfg.dotY} r="4.5" fill="#141414" stroke="#E5E7EB" strokeWidth="2.5" />
      </svg>
      {badgeText && (
        <div
          className="absolute -translate-x-1/2 -translate-y-full px-2.5 py-0.5 rounded-full bg-white text-black text-[10px] font-black shadow-lg pointer-events-none whitespace-nowrap"
          style={{
            left: `${(cfg.dotX / 300) * 100}%`,
            top: `${Math.max((cfg.dotY / 100) * 100 - 10, 24)}%`,
          }}
        >
          {badgeText}
        </div>
      )}
    </div>
  );
};

interface CircularProgressRingProps {
  size?: number;
  strokeWidth?: number;
  progress: number;
  color?: string;
  trackColor?: string;
  children?: React.ReactNode;
}

export const CircularProgressRing = ({
  size = 44,
  strokeWidth = 3.5,
  progress,
  color = '#E5E7EB',
  trackColor = 'rgba(255,255,255,0.1)',
  children,
}: CircularProgressRingProps) => {
  const clamped = Math.max(0, Math.min(100, progress));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        {children}
      </div>
    </div>
  );
};
