import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Slider from '@react-native-community/slider';
import {
  AlertCircle,
  Car,
  CheckCircle,
  Film,
  MoreHorizontal,
  ShoppingBag,
  Utensils,
  Wallet,
  Zap,
} from 'lucide-react-native';
import { useBuzzit } from '../../lib/store';
import { DonutChart } from '../charts/SvgCharts';

const CATEGORY_META: Record<
  string,
  { color: string; Icon: React.ComponentType<{ size?: number; color?: string }> }
> = {
  'Food & Dining': { color: '#F59E0B', Icon: Utensils },
  Shopping: { color: '#10B981', Icon: ShoppingBag },
  Transport: { color: '#EF4444', Icon: Car },
  Entertainment: { color: '#8B5CF6', Icon: Film },
  Utilities: { color: '#3B82F6', Icon: Zap },
  Others: { color: '#EC489A', Icon: MoreHorizontal },
};

export const BudgetTab = () => {
  const { budgetLimit, setBudgetLimit, budgetExpenses } = useBuzzit();

  const items = budgetExpenses.map((exp) => {
    const meta = CATEGORY_META[exp.name] || CATEGORY_META.Others;
    return { ...exp, color: meta.color, Icon: meta.Icon };
  });

  const totalSpent = items.reduce((acc, curr) => acc + curr.value, 0);
  const remaining = budgetLimit - totalSpent;
  const percent = Math.min((totalSpent / budgetLimit) * 100, 100);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Wallet size={20} color="#fff" />
          <Text style={styles.title}>BUDGET CONTROL</Text>
        </View>
        <Text style={styles.subtitle}>STAY ON TRACK WITH YOUR SPENDING</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.sliderSection}>
          <View style={styles.sliderHeader}>
            <Text style={styles.sliderLabel}>MONTHLY LIMIT</Text>
            <Text style={styles.sliderVal}>₹{budgetLimit.toLocaleString()}</Text>
          </View>
          <Slider
            minimumValue={10000}
            maximumValue={100000}
            step={1000}
            value={budgetLimit}
            onValueChange={setBudgetLimit}
            minimumTrackTintColor="#d1d5db"
            maximumTrackTintColor="#262626"
            thumbTintColor="#ffffff"
          />
        </View>

        <View style={styles.spentSection}>
          <View style={styles.spentTop}>
            <View>
              <Text style={styles.spentLabel}>TOTAL SPENT</Text>
              <Text style={styles.spentAmount}>₹{totalSpent.toLocaleString()}</Text>
            </View>
            <View
              style={[
                styles.statusBadge,
                remaining >= 0 ? styles.statusGood : styles.statusBad,
              ]}
            >
              {remaining >= 0 ? (
                <CheckCircle size={12} color="#22c55e" />
              ) : (
                <AlertCircle size={12} color="#ef4444" />
              )}
              <Text
                style={[
                  styles.statusText,
                  { color: remaining >= 0 ? '#22c55e' : '#ef4444' },
                ]}
              >
                {remaining >= 0
                  ? `₹${remaining.toLocaleString()} LEFT`
                  : `OVER BY ₹${Math.abs(remaining).toLocaleString()}`}
              </Text>
            </View>
          </View>

          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${percent}%`, backgroundColor: percent > 90 ? '#ef4444' : '#ffffff' },
              ]}
            />
          </View>
        </View>

        <View style={styles.donutWrap}>
          <DonutChart
            data={items.map((i) => ({ name: i.name, value: i.value, color: i.color }))}
            size={170}
            strokeWidth={22}
            centerLabel="USAGE"
            centerValue={`${percent.toFixed(0)}%`}
          />
        </View>

        <View style={styles.catGrid}>
          {items.map((exp, i) => {
            const Icon = exp.Icon;
            return (
              <View key={i} style={styles.catCard}>
                <View style={[styles.catIconBox, { backgroundColor: `${exp.color}25` }]}>
                  <Icon size={16} color={exp.color} />
                </View>
                <View style={styles.catTextWrap}>
                  <Text style={styles.catName} numberOfLines={1}>
                    {exp.name}
                  </Text>
                  <Text style={styles.catVal}>₹{exp.value.toLocaleString()}</Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: 18, paddingBottom: 24 },
  header: { gap: 4 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { color: '#fff', fontSize: 20, fontWeight: '900' },
  subtitle: { color: '#808080', fontSize: 10, fontWeight: '700', letterSpacing: 1.5 },
  card: {
    backgroundColor: 'rgba(20,20,20,0.9)',
    borderRadius: 32,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    gap: 20,
  },
  sliderSection: { gap: 6 },
  sliderHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  sliderLabel: { color: '#808080', fontSize: 10, fontWeight: '900', letterSpacing: 1.5 },
  sliderVal: { color: '#fff', fontSize: 12, fontWeight: '900' },
  spentSection: { gap: 12 },
  spentTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  spentLabel: { color: '#808080', fontSize: 10, fontWeight: '900', letterSpacing: 1.5 },
  spentAmount: { color: '#fff', fontSize: 28, fontWeight: '900', marginTop: 2 },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  statusGood: { backgroundColor: 'rgba(34,197,94,0.12)' },
  statusBad: { backgroundColor: 'rgba(239,68,68,0.12)' },
  statusText: { fontSize: 9, fontWeight: '900' },
  progressTrack: {
    height: 9,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.06)',
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 999 },
  donutWrap: { alignItems: 'center', paddingVertical: 6 },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
  },
  catCard: {
    width: '48%',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    borderRadius: 18,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  catIconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catTextWrap: { flex: 1 },
  catName: { color: '#808080', fontSize: 9, fontWeight: '900', textTransform: 'uppercase' },
  catVal: { color: '#fff', fontSize: 12, fontWeight: '900', marginTop: 2 },
});
