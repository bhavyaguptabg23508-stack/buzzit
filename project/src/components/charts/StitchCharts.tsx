"use client";

import React from 'react';

type SparkVariant = 'home' | 'wealth' | 'streaks' | 'budget';

interface WaveSparklineProps {
  variant?: SparkVariant;
  badgeText?: string;
}

const PATH_CONFIG: Record<SparkVariant, { d: string; fill: string; dotX: number; dotY: number; colX: number }> = {
  home: {
    d: 'M0,54 C45,54 62,38 106,38 C150,38 168,48 210,42 C248,36 262,22 286,22 C314,22 338,34 390,28',
    fill: 'M0,54 C45,54 62,38 106,38 C150,38 168,48 210,42 C248,36 262,22 286,22 C314,22 338,34 390,28 L390,66 L0,66 Z',
    dotX: 286,
    dotY: 22,
    colX: 274,
  },
  wealth: {
    d: 'M0,52 C60,50 110,42 170,36 C220,31 256,20 296,18 C332,16 360,12 390,10',
    fill: 'M0,52 C60,50 110,42 170,36 C220,31 256,20 296,18 C332,16 360,12 390,10 L390,66 L0,66 Z',
    dotX: 296,
    dotY: 18,
    colX: 284,
  },
  streaks: {
    d: 'M0,54 C48,54 78,42 126,42 C174,42 204,28 248,26 C268,25 276,18 290,18 C326,18 352,24 390,16',
    fill: 'M0,54 C48,54 78,42 126,42 C174,42 204,28 248,26 C268,25 276,18 290,18 C326,18 352,24 390,16 L390,66 L0,66 Z',
    dotX: 290,
    dotY: 18,
    colX: 278,
  },
  budget: {
    d: 'M0,52 C48,50 86,38 134,40 C184,42 214,28 254,28 C272,28 276,20 286,20 C316,20 348,30 390,26',
    fill: 'M0,52 C48,50 86,38 134,40 C184,42 214,28 254,28 C272,28 276,20 286,20 C316,20 348,30 390,26 L390,66 L0,66 Z',
    dotX: 286,
    dotY: 20,
    colX: 274,
  },
};

export const WaveSparkline = ({ variant = 'home', badgeText }: WaveSparklineProps) => {
  const cfg = PATH_CONFIG[variant];
  const gradId = `waveGrad-${variant}`;
  const colGradId = `colGlow-${variant}`;

  return (
    <div className="relative h-20 w-full overflow-hidden pt-2">
      {badgeText && (
        <div
          className="absolute right-[22%] top-0 z-10 rounded-full bg-[#2563EB] text-white px-2.5 py-0.5 text-[11px] font-bold shadow-md tabular-nums pointer-events-none whitespace-nowrap"
        >
          {badgeText}
        </div>
      )}
      <svg
        viewBox="0 0 390 66"
        preserveAspectRatio="none"
        className="w-full h-[64px] block"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={colGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect x={cfg.colX} y={cfg.dotY} width="24" height={66 - cfg.dotY} rx="4" fill={`url(#${colGradId})`} />
        <path d={cfg.fill} fill={`url(#${gradId})`} />
        <path
          d={cfg.d}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx={cfg.dotX} cy={cfg.dotY} r="4.5" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2" />
      </svg>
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
  color = '#22C55E',
  trackColor = '#262D38',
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
