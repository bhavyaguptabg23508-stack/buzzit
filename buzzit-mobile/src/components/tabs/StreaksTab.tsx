import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Award, CheckCircle2, Flame, Lock, Star, Trophy, Zap } from 'lucide-react-native';
import { useBuzzit } from '../../lib/store';
import { CircularProgressRing, WaveSparkline } from '../charts/SvgCharts';

export const StreaksTab = () => {
  const { streak } = useBuzzit();

  const unlockedList = streak.achievements.filter((a) => a.unlocked);
  const lockedList = streak.achievements.filter((a) => !a.unlocked);
  const unlockedPct = Math.round(
    (unlockedList.length / Math.max(streak.achievements.length, 1)) * 100
  );

  const ringColors = ['#22C55E', '#E5E7EB', '#F59E0B'];

  return (
    <View style={styles.root}>
      {/* Streak Hero Summary */}
      <View style={styles.heroWrap}>
        <View style={styles.heroHeaderRow}>
          <Text style={styles.eyebrowMuted}>{streak.currentStreak} DAY BULL STREAK</Text>
          <View style={styles.emeraldPill}>
            <Text style={styles.emeraldPillText}>x{streak.currentStreak} Multiplier</Text>
          </View>
        </View>

        <View style={styles.pointsRow}>
          <Text style={styles.pointsBig}>{streak.totalRewardPoints.toLocaleString()} pts</Text>
          <Text style={styles.pointsSub}>Consistency compounds wealth</Text>
        </View>

        <View style={styles.pillsRow}>
          <View style={styles.ghostPill}>
            <Trophy size={14} color="#F59E0B" />
            <Text style={styles.ghostPillText}>Longest: {streak.longestStreak} Days</Text>
          </View>
          <LinearGradient colors={['#e5e7eb', '#9ca3af']} style={styles.silverPill}>
            <Award size={14} color="#000" />
            <Text style={styles.silverPillText}>Pro Scout</Text>
          </LinearGradient>
        </View>
      </View>

      <WaveSparkline pillText="+300 pts" variant="streaks" />

      {/* Horizontal Peek Carousel */}
      <View style={styles.carouselSection}>
        <View style={styles.carouselHeader}>
          <Text style={styles.eyebrowMuted}>STREAK MILESTONES</Text>
          <Text style={styles.viewAllText}>
            {unlockedList.length} / {streak.achievements.length} Unlocked ›
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.carouselList}
        >
          <View style={styles.peekCardPrimary}>
            <CircularProgressRing size={54} strokeWidth={5.5} progress={unlockedPct} color="#22C55E">
              <Text style={styles.ringPct}>{unlockedPct}%</Text>
            </CircularProgressRing>
            <View style={styles.peekBody}>
              <View style={styles.peekTitleRow}>
                <Text style={styles.peekTitle}>Achievements</Text>
                <View style={styles.ratioChip}>
                  <Text style={styles.ratioChipText}>
                    {unlockedList.length} / {streak.achievements.length}
                  </Text>
                </View>
              </View>
              <Text style={styles.peekDesc}>Keep investing daily to unlock your next tier</Text>
            </View>
          </View>

          <View style={styles.peekCardSecondary}>
            <View>
              <Text style={styles.peekTitle}>Reward Points</Text>
              <Text style={styles.ptsGreen}>{streak.totalRewardPoints.toLocaleString()} pts earned</Text>
            </View>
            <View style={styles.starIconCircle}>
              <Star size={16} color="#22C55E" fill="#22C55E" />
            </View>
          </View>
        </ScrollView>
      </View>

      {/* Obsidian Bottom Sheet */}
      <View style={styles.bottomSheet}>
        <View style={styles.dragHandle} />

        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>Achievements</Text>
          <View style={styles.emeraldPill}>
            <Text style={styles.emeraldPillText}>
              {unlockedList.length} / {streak.achievements.length} Unlocked
            </Text>
          </View>
        </View>

        <View style={styles.groupedList}>
          {unlockedList.map((ach, idx) => {
            const color = ringColors[idx % ringColors.length];
            const Icon = idx === 0 ? Award : idx === 1 ? Flame : Zap;
            return (
              <View
                key={idx}
                style={[styles.achRow, idx < unlockedList.length - 1 && styles.achDivider]}
              >
                <View style={styles.achLeft}>
                  <CircularProgressRing size={44} strokeWidth={3} progress={100} color={color}>
                    <View style={[styles.achInner, { backgroundColor: `${color}22` }]}>
                      <Icon size={16} color={color} />
                    </View>
                  </CircularProgressRing>
                  <View>
                    <Text style={styles.achName}>{ach.name}</Text>
                    <Text style={[styles.achPts, { color }]}>+{ach.points} pts</Text>
                  </View>
                </View>
                <CheckCircle2 size={20} color="#22C55E" />
              </View>
            );
          })}
        </View>

        {lockedList.length > 0 && (
          <View style={styles.lockedStack}>
            {lockedList.map((ach, idx) => (
              <View key={idx} style={styles.lockedCard}>
                <View style={styles.achLeft}>
                  <View style={styles.lockedIconBox}>
                    <Trophy size={16} color="#808080" />
                  </View>
                  <View>
                    <Text style={styles.achName}>{ach.name}</Text>
                    <Text style={styles.lockedPts}>+{ach.points.toLocaleString()} pts</Text>
                  </View>
                </View>
                <Lock size={17} color="#808080" />
              </View>
            ))}
          </View>
        )}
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
  emeraldPill: {
    backgroundColor: 'rgba(34,197,94,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.3)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  emeraldPillText: { color: '#22c55e', fontSize: 11, fontWeight: '800' },
  pointsRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 10 },
  pointsBig: { color: '#fff', fontSize: 34, fontWeight: '900', letterSpacing: -0.8 },
  pointsSub: { color: '#9ca3af', fontSize: 12, fontWeight: '600', textAlign: 'right', flex: 1 },
  pillsRow: { flexDirection: 'row', gap: 10 },
  ghostPill: {
    flex: 1,
    height: 38,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  ghostPillText: { color: '#fff', fontSize: 12, fontWeight: '800' },
  silverPill: {
    flex: 1,
    height: 38,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  silverPillText: { color: '#000', fontSize: 12, fontWeight: '900' },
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
  peekTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  peekTitle: { color: '#fff', fontSize: 13, fontWeight: '800' },
  ratioChip: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  ratioChipText: { color: '#e5e7eb', fontSize: 10, fontWeight: '800' },
  peekDesc: { color: '#808080', fontSize: 11 },
  peekCardSecondary: {
    width: 220,
    backgroundColor: '#1c1c1c',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 24,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ptsGreen: { color: '#22c55e', fontSize: 11, fontWeight: '700', marginTop: 3 },
  starIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 999,
    backgroundColor: 'rgba(34,197,94,0.14)',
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
  achRow: {
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  achDivider: { borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.07)' },
  achLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  achInner: {
    width: 32,
    height: 32,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  achName: { color: '#fff', fontSize: 14, fontWeight: '800' },
  achPts: { fontSize: 11, fontWeight: '700', marginTop: 1 },
  lockedStack: { gap: 10 },
  lockedCard: {
    backgroundColor: '#141414',
    borderRadius: 20,
    padding: 14,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.14)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  lockedIconBox: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: '#1c1c1c',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockedPts: { color: '#808080', fontSize: 11, marginTop: 1 },
});
