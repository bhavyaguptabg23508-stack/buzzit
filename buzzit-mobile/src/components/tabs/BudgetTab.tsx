import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Slider from '@react-native-community/slider';
import {
  Car,
  Film,
  MoreHorizontal,
  PieChart as PieIcon,
  ShoppingBag,
  Utensils,
  Zap,
} from 'lucide-react-native';
import { useBuzzit } from '../../lib/store';
import { CircularProgressRing, WaveSparkline } from '../charts/SvgCharts';

const CATEGORY_META: Record<
  string,
  { color: string; Icon: React.ComponentType<{ size?: number; color?: string }> }
> = {
  'Food & Dining': { color: '#F59E0B', Icon: Utensils },
  Shopping: { color: '#E5E7EB', Icon: ShoppingBag },
  Transport: { color: '#22C55E', Icon: Car },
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
  const percent = Math.min(Math.round((totalSpent / Math.max(budgetLimit, 1)) * 100), 100);
  const overBudget = remaining < 0;

  return (
    <View style={styles.root}>
      {/* Hero Spend & Limit Slider */}
      <View style={styles.heroWrap}>
        <View style={styles.heroHeaderRow}>
          <Text style={styles.eyebrowMuted}>TOTAL SPENT THIS MONTH</Text>
          <View style={[styles.statusPill, overBudget ? styles.pillRed : styles.pillGreen]}>
            <Text style={[styles.statusPillText, { color: overBudget ? '#ef4444' : '#22c55e' }]}>
              {overBudget
                ? `Over by ₹${Math.abs(remaining).toLocaleString()}`
                : `₹${remaining.toLocaleString()} left`}
            </Text>
          </View>
        </View>

        <View style={styles.balanceRow}>
          <Text style={styles.balanceBig}>₹{totalSpent.toLocaleString()}</Text>
          <Text style={styles.subText}>Stay on track with your spending</Text>
        </View>

        <View style={styles.limitBox}>
          <View style={styles.limitHeader}>
            <Text style={styles.limitLabel}>MONTHLY LIMIT</Text>
            <Text style={styles.limitVal}>₹{budgetLimit.toLocaleString()}</Text>
          </View>
          <Slider
            minimumValue={10000}
            maximumValue={100000}
            step={1000}
            value={budgetLimit}
            onValueChange={setBudgetLimit}
            minimumTrackTintColor="#e5e7eb"
            maximumTrackTintColor="#262626"
            thumbTintColor="#ffffff"
          />
        </View>
      </View>

      <WaveSparkline pillText={`${percent}% used`} variant="budget" />

      {/* Horizontal Peek Carousel */}
      <View style={styles.carouselSection}>
        <View style={styles.carouselHeader}>
          <Text style={styles.eyebrowMuted}>BUDGET HEALTH</Text>
          <Text style={styles.viewAllText}>This Month ›</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.carouselList}
        >
          <View style={styles.peekCardPrimary}>
            <CircularProgressRing
              size={54}
              strokeWidth={5.5}
              progress={percent}
              color={percent > 90 ? '#EF4444' : '#22C55E'}
            >
              <Text style={styles.ringPct}>{percent}%</Text>
            </CircularProgressRing>
            <View style={styles.peekBody}>
              <View style={styles.peekTitleRow}>
                <Text style={styles.peekTitle}>Budget Control</Text>
                <View style={styles.ratioChip}>
                  <Text style={styles.ratioChipText}>{overBudget ? 'Over Cap' : 'On Track'}</Text>
                </View>
              </View>
              <Text style={styles.peekDesc}>
                {overBudget ? 'Monthly spend exceeded your cap' : 'Well under your monthly spend cap'}
              </Text>
            </View>
          </View>

          <View style={styles.peekCardSecondary}>
            <View>
              <Text style={styles.peekTitle}>{items.length} Categories</Text>
              <Text style={styles.peekSub}>₹{totalSpent.toLocaleString()} total</Text>
            </View>
            <View style={styles.catCircleIcon}>
              <PieIcon size={16} color="#e5e7eb" />
            </View>
          </View>
        </ScrollView>
      </View>

      {/* Obsidian Bottom Sheet */}
      <View style={styles.bottomSheet}>
        <View style={styles.dragHandle} />

        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>Spend Breakdown</Text>
          <View style={styles.ratioChip}>
            <Text style={styles.ratioChipText}>This Month</Text>
          </View>
        </View>

        <View style={styles.groupedList}>
          {items.map((exp, idx) => {
            const Icon = exp.Icon;
            const sharePct = totalSpent > 0 ? Math.round((exp.value / totalSpent) * 100) : 0;
            return (
              <View
                key={idx}
                style={[styles.catRow, idx < items.length - 1 && styles.catDivider]}
              >
                <View style={styles.catLeft}>
                  <CircularProgressRing size={44} strokeWidth={3} progress={sharePct} color={exp.color}>
                    <View style={[styles.catInner, { backgroundColor: `${exp.color}22` }]}>
                      <Icon size={16} color={exp.color} />
                    </View>
                  </CircularProgressRing>
                  <View>
                    <Text style={styles.catName}>{exp.name}</Text>
                    <Text style={styles.catShare}>{sharePct}% of monthly spend</Text>
                  </View>
                </View>
                <Text style={styles.catVal}>₹{exp.value.toLocaleString()}</Text>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  heroWrap: { paddingHorizontal: 16, paddingTop: 10, gap: 12 },
  heroHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  eyebrowMuted: {
    color: '#9ca3af',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  statusPill: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3, borderWidth: 1 },
  pillGreen: { backgroundColor: 'rgba(34,197,94,0.15)', borderColor: 'rgba(34,197,94,0.3)' },
  pillRed: { backgroundColor: 'rgba(239,68,68,0.15)', borderColor: 'rgba(239,68,68,0.3)' },
  statusPillText: { fontSize: 11, fontWeight: '800' },
  balanceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 10 },
  balanceBig: { color: '#fff', fontSize: 34, fontWeight: '900', letterSpacing: -0.8 },
  subText: { color: '#9ca3af', fontSize: 12, fontWeight: '600', flex: 1 },
  limitBox: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 6,
    gap: 2,
  },
  limitHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  limitLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  limitVal: { color: '#fff', fontSize: 13, fontWeight: '900' },
  carouselSection: { paddingTop: 6, paddingBottom: 18, gap: 10 },
  carouselHeader: {
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  viewAllText: { color: '#9ca3af', fontSize: 12, fontWeight: '700' },
  carouselList: { paddingHorizontal: 16, gap: 12 },
  peekCardPrimary: {
    width: 292,
    backgroundColor: '#141414',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 24,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  ringPct: { color: '#fff', fontSize: 11, fontWeight: '900' },
  peekBody: { flex: 1, gap: 4 },
  peekTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 6 },
  peekTitle: { color: '#fff', fontSize: 13, fontWeight: '800' },
  ratioChip: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  ratioChipText: { color: '#e5e7eb', fontSize: 10, fontWeight: '800' },
  peekDesc: { color: '#808080', fontSize: 11 },
  peekCardSecondary: {
    width: 215,
    backgroundColor: '#1c1c1c',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 24,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  peekSub: { color: '#9ca3af', fontSize: 11, fontWeight: '700', marginTop: 3 },
  catCircleIcon: {
    width: 36,
    height: 36,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomSheet: {
    flex: 1,
    backgroundColor: '#0d0d0d',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.09)',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 28,
    gap: 14,
  },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignSelf: 'center',
  },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sheetTitle: { color: '#fff', fontSize: 16, fontWeight: '800' },
  groupedList: {
    backgroundColor: '#141414',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 24,
    overflow: 'hidden',
  },
  catRow: {
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  catDivider: { borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.07)' },
  catLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  catInner: {
    width: 32,
    height: 32,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catName: { color: '#fff', fontSize: 14, fontWeight: '800' },
  catShare: { color: '#808080', fontSize: 11, marginTop: 1 },
  catVal: { color: '#fff', fontSize: 14, fontWeight: '900' },
});
