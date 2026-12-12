import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Svg, { Path, Circle, G, Defs, LinearGradient as SvgGradient, Stop, Rect } from 'react-native-svg';

export interface LineChartPoint {
  label: string;
  value: number;
  invested: number;
}

export function PortfolioLineChart({
  data,
  lineColor,
}: {
  data: LineChartPoint[];
  lineColor: string;
}) {
  const [width, setWidth] = useState(280);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const height = 130;
  const padX = 8;
  const padY = 14;

  if (data.length < 2) return null;

  const allVals = data.flatMap((d) => [d.value, d.invested]);
  const minVal = Math.min(...allVals) - 200;
  const maxVal = Math.max(...allVals) + 200;
  const range = Math.max(maxVal - minVal, 1);

  const getX = (i: number) => padX + (i / (data.length - 1)) * Math.max(width - padX * 2, 1);
  const getY = (v: number) => height - padY - ((v - minVal) / range) * (height - padY * 2);

  const buildPath = (getter: (d: LineChartPoint) => number) =>
    data
      .map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(getter(d)).toFixed(1)}`)
      .join(' ');

  const activePoint = selectedIndex !== null ? data[selectedIndex] : null;

  return (
    <View
      onLayout={(e) => {
        const w = e.nativeEvent.layout.width;
        if (w > 0) setWidth(w);
      }}
    >
      {activePoint && (
        <View style={styles.tooltipBox}>
          <Text style={styles.tooltipLabel}>{activePoint.label}</Text>
          <Text style={styles.tooltipValue}>Val: ₹{activePoint.value.toLocaleString()}</Text>
          <Text style={styles.tooltipSub}>Inv: ₹{activePoint.invested.toLocaleString()}</Text>
        </View>
      )}
      <Svg width={width} height={height}>
        <Path
          d={buildPath((d) => d.invested)}
          stroke="rgba(255,255,255,0.28)"
          strokeWidth={1.5}
          strokeDasharray="4,4"
          fill="none"
        />
        <Path d={buildPath((d) => d.value)} stroke={lineColor} strokeWidth={2.5} fill="none" />
        {data.map((d, i) => (
          <Circle
            key={i}
            cx={getX(i)}
            cy={getY(d.value)}
            r={selectedIndex === i ? 5 : 3}
            fill={selectedIndex === i ? '#FFFFFF' : lineColor}
            stroke={selectedIndex === i ? '#0D0D0D' : 'none'}
            strokeWidth={1.5}
          />
        ))}
      </Svg>
      <View style={styles.xAxisRow}>
        {data.map((d, i) => (
          <Pressable
            key={i}
            onPress={() => setSelectedIndex(selectedIndex === i ? null : i)}
            hitSlop={8}
          >
            <Text style={[styles.xLabel, selectedIndex === i && styles.xLabelActive]}>
              {d.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export function WaveSparkline({
  pillText,
  variant = 'home',
}: {
  pillText: string;
  variant?: 'home' | 'wealth' | 'streaks' | 'budget';
}) {
  const [width, setWidth] = useState(390);
  const paths: Record<typeof variant, { d: string; area: string; dotX: number; dotY: number; colX: number }> = {
    home: {
      d: 'M0,54 C45,54 62,38 106,38 C150,38 168,48 210,42 C248,36 262,22 286,22 C314,22 338,34 390,28',
      area: 'M0,54 C45,54 62,38 106,38 C150,38 168,48 210,42 C248,36 262,22 286,22 C314,22 338,34 390,28 L390,66 L0,66 Z',
      dotX: 286,
      dotY: 22,
      colX: 274,
    },
    wealth: {
      d: 'M0,52 C60,50 110,42 170,36 C220,31 256,20 296,18 C332,16 360,12 390,10',
      area: 'M0,52 C60,50 110,42 170,36 C220,31 256,20 296,18 C332,16 360,12 390,10 L390,66 L0,66 Z',
      dotX: 296,
      dotY: 18,
      colX: 284,
    },
    streaks: {
      d: 'M0,54 C48,54 78,42 126,42 C174,42 204,28 248,26 C268,25 276,18 290,18 C326,18 352,24 390,16',
      area: 'M0,54 C48,54 78,42 126,42 C174,42 204,28 248,26 C268,25 276,18 290,18 C326,18 352,24 390,16 L390,66 L0,66 Z',
      dotX: 290,
      dotY: 18,
      colX: 278,
    },
    budget: {
      d: 'M0,52 C48,50 86,38 134,40 C184,42 214,28 254,28 C272,28 276,20 286,20 C316,20 348,30 390,26',
      area: 'M0,52 C48,50 86,38 134,40 C184,42 214,28 254,28 C272,28 276,20 286,20 C316,20 348,30 390,26 L390,66 L0,66 Z',
      dotX: 286,
      dotY: 20,
      colX: 274,
    },
  };

  const p = paths[variant];

  return (
    <View
      style={styles.waveWrap}
      onLayout={(e) => {
        const w = e.nativeEvent.layout.width;
        if (w > 0) setWidth(w);
      }}
    >
      <View style={styles.wavePill}>
        <Text style={styles.wavePillText}>{pillText}</Text>
      </View>
      <Svg viewBox="0 0 390 66" width={width} height={64} preserveAspectRatio="none">
        <Defs>
          <SvgGradient id="waveAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.22} />
            <Stop offset="100%" stopColor="#FFFFFF" stopOpacity={0.0} />
          </SvgGradient>
          <SvgGradient id="waveColGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor="#3B82F6" stopOpacity={0.35} />
            <Stop offset="100%" stopColor="#3B82F6" stopOpacity={0.0} />
          </SvgGradient>
        </Defs>
        <Rect x={p.colX} y={p.dotY} width={24} height={66 - p.dotY} rx={4} fill="url(#waveColGrad)" />
        <Path d={p.area} fill="url(#waveAreaGrad)" />
        <Path d={p.d} fill="none" stroke="#FFFFFF" strokeWidth={2.5} strokeLinecap="round" />
        <Circle cx={p.dotX} cy={p.dotY} r={4.5} fill="#FFFFFF" stroke="#2563EB" strokeWidth={2} />
      </Svg>
    </View>
  );
}

export function CircularProgressRing({
  size = 56,
  strokeWidth = 5,
  progress = 0,
  color = '#22C55E',
  trackColor = '#262D38',
  children,
}: {
  size?: number;
  strokeWidth?: number;
  progress: number;
  color?: string;
  trackColor?: string;
  children?: React.ReactNode;
}) {
  const clamped = Math.max(0, Math.min(100, progress));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (circumference * clamped) / 100;

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size}>
        <G rotation="-90" origin={`${size / 2}, ${size / 2}`}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={trackColor}
            strokeWidth={strokeWidth}
            fill="none"
          />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={`${circumference}`}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
            fill="none"
          />
        </G>
      </Svg>
      <View style={styles.ringCenter} pointerEvents="none">
        {children}
      </View>
    </View>
  );
}

export interface DonutSlice {
  name: string;
  value: number;
  color: string;
}

export function DonutChart({
  data,
  size = 150,
  strokeWidth = 20,
  centerLabel,
  centerValue,
}: {
  data: DonutSlice[];
  size?: number;
  strokeWidth?: number;
  centerLabel?: string;
  centerValue?: string;
}) {
  const total = data.reduce((acc, item) => acc + Math.max(item.value, 0), 0);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  let cumulative = 0;

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size}>
        <G rotation="-90" origin={`${size / 2}, ${size / 2}`}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={strokeWidth}
            fill="none"
          />
          {total > 0 &&
            data.map((slice, index) => {
              const fraction = Math.max(slice.value, 0) / total;
              const dashLength = fraction * circumference;
              const dashOffset = -cumulative * circumference;
              cumulative += fraction;
              return (
                <Circle
                  key={index}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  stroke={slice.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${Math.max(dashLength - 4, 0)} ${circumference}`}
                  strokeDashoffset={dashOffset}
                  strokeLinecap="round"
                  fill="none"
                />
              );
            })}
        </G>
      </Svg>
      {(centerLabel || centerValue) && (
        <View style={styles.donutCenter} pointerEvents="none">
          {centerLabel ? <Text style={styles.donutLabel}>{centerLabel}</Text> : null}
          {centerValue ? <Text style={styles.donutValue}>{centerValue}</Text> : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tooltipBox: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(0,0,0,0.85)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    marginBottom: 6,
  },
  tooltipLabel: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 9,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  tooltipValue: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
  tooltipSub: { color: 'rgba(255,255,255,0.65)', fontSize: 10, fontWeight: '700' },
  xAxisRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
    paddingHorizontal: 4,
  },
  xLabel: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 9,
    fontWeight: '800',
  },
  xLabelActive: {
    color: '#FFFFFF',
  },
  waveWrap: {
    position: 'relative',
    width: '100%',
    paddingTop: 10,
  },
  wavePill: {
    position: 'absolute',
    right: '20%',
    top: 0,
    zIndex: 10,
    backgroundColor: '#2563EB',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    elevation: 4,
  },
  wavePillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  ringCenter: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  donutCenter: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  donutLabel: {
    color: '#808080',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  donutValue: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
  },
});
