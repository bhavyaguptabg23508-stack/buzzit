import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Svg, { Path, Circle, G } from 'react-native-svg';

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
  const height = 140;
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
          stroke="rgba(0,0,0,0.28)"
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
            fill={selectedIndex === i ? '#000000' : lineColor}
            stroke={selectedIndex === i ? '#FFFFFF' : 'none'}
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
    color: 'rgba(0,0,0,0.4)',
    fontSize: 9,
    fontWeight: '800',
  },
  xLabelActive: {
    color: '#000000',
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
