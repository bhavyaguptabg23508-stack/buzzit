import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ArrowUpRight, Landmark, PlusCircle, Timer, TrendingUp } from 'lucide-react-native';
import { useBuzzit } from '../../lib/store';
import { CircularProgressRing, WaveSparkline } from '../charts/SvgCharts';

export const WealthLabTab = () => {
  const { goals, addGoal, topUpGoal, t } = useBuzzit();

  const [isNewGoalOpen, setIsNewGoalOpen] = useState(false);
  const [newGoalName, setNewGoalName] = useState('');
  const [newGoalTarget, setNewGoalTarget] = useState('');
  const [newGoalYears, setNewGoalYears] = useState('5');

  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [topUpAmount, setTopUpAmount] = useState('');

  const handleCreateGoal = () => {
    const target = Number(newGoalTarget);
    const years = Number(newGoalYears) || 5;
    if (!newGoalName.trim() || !target || target <= 0) return;
    addGoal({ name: newGoalName.trim(), target, current: 0, years });
    setNewGoalName('');
    setNewGoalTarget('');
    setIsNewGoalOpen(false);
  };

  const handleTopUp = () => {
    const amt = Number(topUpAmount);
    if (selectedGoalId && amt > 0) {
      topUpGoal(selectedGoalId, amt);
      setTopUpAmount('');
      setSelectedGoalId(null);
    }
  };

  const featuredGoal = goals[0];
  const featuredProgress = featuredGoal
    ? Math.min((featuredGoal.current / featuredGoal.target) * 100, 100)
    : 0;
  const featuredYearsLeft = featuredGoal
    ? Math.max(featuredGoal.years * (1 - featuredProgress / 100), 0)
    : 0;
  const selectedGoal = goals.find((g) => g.id === selectedGoalId);

  return (
    <View style={styles.root}>
      {/* Hero Goal Summary */}
      <View style={styles.heroWrap}>
        <View style={styles.heroHeaderRow}>
          <Text style={styles.eyebrowMuted}>
            {featuredGoal ? `ACTIVE GOAL • ${featuredGoal.name.toUpperCase()}` : 'WEALTH GOALS'}
          </Text>
          <View style={styles.emeraldPill}>
            <Text style={styles.emeraldPillText}>
              {featuredGoal ? `${featuredProgress.toFixed(0)}% Funded` : 'Ready'}
            </Text>
          </View>
        </View>

        <View style={styles.balanceRow}>
          <Text style={styles.balanceBig}>
            ₹{featuredGoal ? Math.round(featuredGoal.current).toLocaleString() : '0'}
          </Text>
          <Text style={styles.targetSub}>
            {featuredGoal
              ? `of ₹${featuredGoal.target.toLocaleString()}`
              : t('wealth_lab_desc')}
          </Text>
        </View>

        <View style={styles.actionPillsRow}>
          <Pressable
            style={styles.primaryPillWrap}
            onPress={() => {
              if (featuredGoal) {
                setSelectedGoalId(featuredGoal.id);
              } else {
                setIsNewGoalOpen(true);
              }
            }}
          >
            <View style={styles.primaryPill}>
              <TrendingUp size={15} color="#FFFFFF" />
              <Text style={styles.primaryPillText}>Invest More</Text>
            </View>
          </Pressable>

          <Pressable style={styles.ghostPill} onPress={() => setIsNewGoalOpen(true)}>
            <PlusCircle size={14} color="#fff" />
            <Text style={styles.ghostPillText}>New Goal</Text>
          </Pressable>
        </View>
      </View>

      <WaveSparkline
        pillText={featuredGoal ? `${featuredYearsLeft.toFixed(1)} yrs left` : 'Plan goals'}
        variant="wealth"
      />

      {/* Horizontal Peek Carousel */}
      <View style={styles.carouselSection}>
        <View style={styles.carouselHeader}>
          <Text style={styles.eyebrowMuted}>GOAL PROGRESS</Text>
          <Text style={styles.viewAllText}>{goals.length} {goals.length === 1 ? 'goal' : 'goals'}</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.carouselList}
        >
          {goals.length === 0 ? (
            <Pressable style={styles.peekCardPrimary} onPress={() => setIsNewGoalOpen(true)}>
              <CircularProgressRing size={54} strokeWidth={5.5} progress={0} color="#22C55E">
                <Text style={styles.ringPct}>0%</Text>
              </CircularProgressRing>
              <View style={styles.peekBody}>
                <Text style={styles.peekTitle}>Create Your First Goal</Text>
                <Text style={styles.peekDesc}>{t('wealth_lab_desc')}</Text>
              </View>
            </Pressable>
          ) : (
            goals.map((goal) => {
              const pct = Math.min((goal.current / goal.target) * 100, 100);
              return (
                <Pressable
                  key={goal.id}
                  style={styles.peekCardPrimary}
                  onPress={() => setSelectedGoalId(goal.id)}
                >
                  <CircularProgressRing size={54} strokeWidth={5.5} progress={pct} color="#22C55E">
                    <Text style={styles.ringPct}>{pct.toFixed(0)}%</Text>
                  </CircularProgressRing>
                  <View style={styles.peekBody}>
                    <View style={styles.peekTitleRow}>
                      <Text style={styles.peekTitle} numberOfLines={1}>
                        {goal.name}
                      </Text>
                      <View style={styles.ratioChip}>
                        <Text style={styles.ratioChipText}>₹{goal.target.toLocaleString()}</Text>
                      </View>
                    </View>
                    <Text style={styles.peekDesc}>Saved: ₹{Math.round(goal.current).toLocaleString()}</Text>
                  </View>
                </Pressable>
              );
            })
          )}
        </ScrollView>
      </View>

      {/* Obsidian Bottom Sheet */}
      <View style={styles.bottomSheet}>
        <View style={styles.dragHandle} />

        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>All Goals</Text>
          <View style={styles.ratioChip}>
            <Text style={styles.ratioChipText}>{goals.length} Active</Text>
          </View>
        </View>

        {goals.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              No goals created yet. Tap &quot;New Goal&quot; above to set your financial target.
            </Text>
          </View>
        ) : (
          goals.map((goal) => {
            const progress = Math.min((goal.current / goal.target) * 100, 100);
            const yearsRemaining = Math.max(goal.years * (1 - progress / 100), 0);
            return (
              <View key={goal.id} style={styles.goalCard}>
                <View style={styles.goalTop}>
                  <View style={styles.goalLeft}>
                    <View style={styles.goalIconBox}>
                      <Landmark size={18} color="rgba(255,255,255,0.65)" />
                    </View>
                    <View>
                      <Text style={styles.goalName}>{goal.name}</Text>
                      <Text style={styles.goalTarget}>₹{goal.target.toLocaleString()} Target</Text>
                    </View>
                  </View>
                  <View style={styles.pctBadge}>
                    <Text style={styles.pctText}>{progress.toFixed(0)}%</Text>
                  </View>
                </View>

                <View style={styles.progressGroup}>
                  <View style={styles.progressTrack}>
                    <View style={[styles.progressFill, { width: `${progress}%` }]} />
                  </View>
                  <View style={styles.progressLabels}>
                    <Text style={styles.savedText}>Saved: ₹{Math.round(goal.current).toLocaleString()}</Text>
                    <Text style={styles.targetVal}>₹{goal.target.toLocaleString()}</Text>
                  </View>
                </View>

                <View style={styles.goalFooter}>
                  <View style={styles.projRow}>
                    <Timer size={12} color="#9ca3af" />
                    <Text style={styles.projText}>{yearsRemaining.toFixed(1)} years to go</Text>
                  </View>
                  <Pressable
                    style={styles.investMoreBtn}
                    onPress={() => setSelectedGoalId(goal.id)}
                  >
                    <ArrowUpRight size={13} color="#fff" />
                    <Text style={styles.investMoreText}>Invest More</Text>
                  </Pressable>
                </View>
              </View>
            );
          })
        )}
      </View>

      {/* New Goal Modal */}
      <Modal visible={isNewGoalOpen} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Create New Goal</Text>
            <Text style={styles.modalLabel}>Goal Name</Text>
            <TextInput
              placeholder="e.g. Dream House"
              placeholderTextColor="#666"
              value={newGoalName}
              onChangeText={setNewGoalName}
              style={styles.modalInput}
            />
            <Text style={styles.modalLabel}>Target Amount (₹)</Text>
            <TextInput
              placeholder="500000"
              placeholderTextColor="#666"
              keyboardType="numeric"
              value={newGoalTarget}
              onChangeText={setNewGoalTarget}
              style={styles.modalInput}
            />
            <Text style={styles.modalLabel}>Timeframe (Years)</Text>
            <TextInput
              placeholder="5"
              placeholderTextColor="#666"
              keyboardType="numeric"
              value={newGoalYears}
              onChangeText={setNewGoalYears}
              style={styles.modalInput}
            />
            <View style={styles.modalActions}>
              <Pressable style={styles.modalCancel} onPress={() => setIsNewGoalOpen(false)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.modalSaveWrap} onPress={handleCreateGoal}>
                <View style={styles.modalSave}>
                  <Text style={styles.modalSaveText}>Set Goal</Text>
                </View>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Top Up Modal */}
      <Modal visible={!!selectedGoalId} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Invest in {selectedGoal?.name}</Text>
            <Text style={styles.modalLabel}>Amount to Invest (₹)</Text>
            <TextInput
              placeholder="5000"
              placeholderTextColor="#666"
              keyboardType="numeric"
              value={topUpAmount}
              onChangeText={setTopUpAmount}
              style={styles.modalInput}
            />
            <View style={styles.modalActions}>
              <Pressable style={styles.modalCancel} onPress={() => setSelectedGoalId(null)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.modalSaveWrap} onPress={handleTopUp}>
                <View style={styles.modalSave}>
                  <Text style={styles.modalSaveText}>Add Funds</Text>
                </View>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  heroWrap: { paddingHorizontal: 16, paddingTop: 10, gap: 12 },
  heroHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  eyebrowMuted: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.1,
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
  emeraldPillText: { color: '#22C55E', fontSize: 11, fontWeight: '800' },
  balanceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 10 },
  balanceBig: { color: '#FFFFFF', fontSize: 34, fontWeight: '800', letterSpacing: -0.8 },
  targetSub: { color: '#94A3B8', fontSize: 12, fontWeight: '600' },
  actionPillsRow: { flexDirection: 'row', gap: 10 },
  primaryPillWrap: { flex: 1 },
  primaryPill: {
    height: 40,
    borderRadius: 999,
    backgroundColor: '#2563EB',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  primaryPillText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  ghostPill: {
    flex: 1,
    height: 40,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  ghostPillText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  carouselSection: { paddingTop: 6, paddingBottom: 18, gap: 10 },
  carouselHeader: {
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  viewAllText: { color: '#94A3B8', fontSize: 12, fontWeight: '700' },
  carouselList: { paddingHorizontal: 16, gap: 12 },
  peekCardPrimary: {
    width: 292,
    backgroundColor: '#161B22',
    borderWidth: 1,
    borderColor: '#262D38',
    borderRadius: 24,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  ringPct: { color: '#F8FAFC', fontSize: 11, fontWeight: '800' },
  peekBody: { flex: 1, gap: 4 },
  peekTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 6 },
  peekTitle: { color: '#F8FAFC', fontSize: 13, fontWeight: '800', flex: 1 },
  ratioChip: {
    backgroundColor: '#172554',
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  ratioChipText: { color: '#93C5FD', fontSize: 10, fontWeight: '800' },
  peekDesc: { color: '#94A3B8', fontSize: 11 },
  bottomSheet: {
    flex: 1,
    backgroundColor: '#0D1117',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderTopColor: '#262D38',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 28,
    gap: 14,
  },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: 999,
    backgroundColor: '#262D38',
    alignSelf: 'center',
  },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sheetTitle: { color: '#F8FAFC', fontSize: 16, fontWeight: '800' },
  emptyCard: {
    backgroundColor: '#161B22',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: '#262D38',
  },
  emptyText: { color: '#94A3B8', fontSize: 12, textAlign: 'center', lineHeight: 18 },
  goalCard: {
    backgroundColor: '#161B22',
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: '#262D38',
    gap: 14,
  },
  goalTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  goalLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  goalIconBox: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#1C222D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  goalName: { color: '#F8FAFC', fontSize: 15, fontWeight: '900', textTransform: 'uppercase' },
  goalTarget: { color: '#94A3B8', fontSize: 11, fontWeight: '700', marginTop: 2 },
  pctBadge: {
    backgroundColor: '#172554',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  pctText: { color: '#93C5FD', fontSize: 10, fontWeight: '900' },
  progressGroup: { gap: 8 },
  progressTrack: { height: 7, backgroundColor: '#262D38', borderRadius: 999, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#22C55E', borderRadius: 999 },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  savedText: { color: '#94A3B8', fontSize: 10, fontWeight: '800' },
  targetVal: { color: '#F8FAFC', fontSize: 10, fontWeight: '900' },
  goalFooter: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#262D38',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  projRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  projText: { color: '#F8FAFC', fontSize: 11, fontWeight: '700' },
  investMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#1C222D',
    borderWidth: 1,
    borderColor: '#262D38',
  },
  investMoreText: { color: '#60A5FA', fontSize: 10, fontWeight: '900', textTransform: 'uppercase' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.78)', justifyContent: 'center', padding: 24 },
  modalCard: {
    backgroundColor: '#161B22',
    borderRadius: 28,
    padding: 24,
    borderWidth: 1,
    borderColor: '#262D38',
    gap: 10,
  },
  modalTitle: { color: '#F8FAFC', fontSize: 18, fontWeight: '900', textTransform: 'uppercase', marginBottom: 4 },
  modalLabel: { color: '#94A3B8', fontSize: 10, fontWeight: '900', textTransform: 'uppercase' },
  modalInput: {
    backgroundColor: '#1C222D',
    borderWidth: 1,
    borderColor: '#262D38',
    borderRadius: 14,
    height: 48,
    paddingHorizontal: 14,
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '700',
  },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 8 },
  modalCancel: {
    flex: 1,
    height: 46,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#262D38',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelText: { color: '#F8FAFC', fontSize: 11, fontWeight: '800', textTransform: 'uppercase' },
  modalSaveWrap: { flex: 1 },
  modalSave: {
    height: 46,
    borderRadius: 999,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSaveText: { color: '#FFFFFF', fontSize: 11, fontWeight: '900', textTransform: 'uppercase' },
});
