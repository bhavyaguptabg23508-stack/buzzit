import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CheckCircle2, Flame, Star, Trophy } from 'lucide-react-native';
import { useBuzzit } from '../../lib/store';

export const StreaksTab = () => {
  const { streak } = useBuzzit();

  return (
    <View style={styles.container}>
      <View style={styles.heroCard}>
        <View style={styles.circleWrap}>
          <View style={styles.flameCircle}>
            <Flame size={48} color="#000" />
          </View>
          <View style={styles.badgeCount}>
            <Text style={styles.badgeCountText}>x{streak.currentStreak}</Text>
          </View>
        </View>

        <View style={styles.titleGroup}>
          <Text style={styles.streakTitle}>{streak.currentStreak} DAY STREAK</Text>
          <Text style={styles.streakSub}>CONSISTENCY IS THE NEW WEALTH.</Text>
        </View>

        <View style={styles.pointsPill}>
          <Star size={14} color="#fff" fill="#fff" />
          <Text style={styles.pointsText}>{streak.totalRewardPoints} REWARD POINTS</Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCol}>
            <Text style={styles.statLabel}>LONGEST</Text>
            <Text style={styles.statVal}>{streak.longestStreak} DAYS</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.statCol}>
            <Text style={styles.statLabel}>RANK</Text>
            <Text style={styles.statVal}>PRO SCOUT</Text>
          </View>
        </View>
      </View>

      <View style={styles.achSection}>
        <View style={styles.achHeader}>
          <Trophy size={15} color="#808080" />
          <Text style={styles.achTitle}>ACHIEVEMENTS</Text>
        </View>

        {streak.achievements.map((ach, idx) => (
          <View
            key={idx}
            style={[styles.achCard, !ach.unlocked && styles.achLocked]}
          >
            <View style={styles.achLeft}>
              <View style={[styles.achIconBox, !ach.unlocked && styles.achIconLocked]}>
                <Text style={styles.achEmoji}>{ach.icon}</Text>
              </View>
              <View>
                <Text style={styles.achName}>{ach.name}</Text>
                <Text style={styles.achPts}>+{ach.points} POINTS</Text>
              </View>
            </View>
            {ach.unlocked ? (
              <CheckCircle2 size={22} color="#fff" />
            ) : (
              <View style={styles.pendingRing} />
            )}
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: 22, paddingBottom: 24 },
  heroCard: {
    backgroundColor: 'rgba(20,20,20,0.9)',
    borderRadius: 36,
    padding: 28,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    alignItems: 'center',
    gap: 18,
  },
  circleWrap: { position: 'relative' },
  flameCircle: {
    width: 104,
    height: 104,
    borderRadius: 999,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 6,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  badgeCount: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 42,
    height: 42,
    borderRadius: 999,
    backgroundColor: '#fff',
    borderWidth: 4,
    borderColor: '#0d0d0d',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeCountText: { color: '#000', fontSize: 13, fontWeight: '900' },
  titleGroup: { alignItems: 'center', gap: 4 },
  streakTitle: { color: '#fff', fontSize: 26, fontWeight: '900' },
  streakSub: { color: '#808080', fontSize: 10, fontWeight: '800', letterSpacing: 1.5 },
  pointsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  pointsText: { color: '#fff', fontSize: 10, fontWeight: '900', letterSpacing: 1.5 },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
    width: '100%',
    justifyContent: 'center',
    gap: 28,
  },
  statCol: { alignItems: 'center' },
  statLabel: { color: '#808080', fontSize: 9, fontWeight: '900', letterSpacing: 1.5 },
  statVal: { color: '#fff', fontSize: 14, fontWeight: '900', marginTop: 2 },
  divider: { width: 1, height: 28, backgroundColor: 'rgba(255,255,255,0.1)' },
  achSection: { gap: 12 },
  achHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 4 },
  achTitle: { color: '#808080', fontSize: 10, fontWeight: '900', letterSpacing: 2 },
  achCard: {
    backgroundColor: 'rgba(20,20,20,0.9)',
    borderRadius: 28,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  achLocked: { opacity: 0.35 },
  achLeft: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  achIconBox: {
    width: 48,
    height: 48,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  achIconLocked: { backgroundColor: '#000' },
  achEmoji: { fontSize: 22 },
  achName: { color: '#fff', fontSize: 14, fontWeight: '900', textTransform: 'uppercase' },
  achPts: { color: '#808080', fontSize: 9, fontWeight: '800', letterSpacing: 1.2, marginTop: 2 },
  pendingRing: {
    width: 22,
    height: 22,
    borderRadius: 999,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.25)',
  },
});
