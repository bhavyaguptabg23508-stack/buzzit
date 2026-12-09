import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowUpRight, Landmark, Plus, Timer, TrendingUp } from 'lucide-react-native';
import { useBuzzit } from '../../lib/store';
import { DonutChart } from '../charts/SvgCharts';

export const WealthLabTab = () => {
  const { goals, addGoal, topUpGoal, t } = useBuzzit();

  const [sipAmount, setSipAmount] = useState(5000);
  const [sipYears, setSipYears] = useState(10);
  const [sipReturns, setSipReturns] = useState(12);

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

  const monthlyRate = sipReturns / 12 / 100;
  const months = sipYears * 12;
  const futureValue = Math.round(
    sipAmount * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate)
  );
  const invested = Math.round(sipAmount * months);
  const wealthGained = Math.max(futureValue - invested, 0);

  const donutData = [
    { name: t('invested'), value: invested, color: '#4a4a4a' },
    { name: t('returns'), value: wealthGained, color: '#a1a1a1' },
  ];

  const selectedGoal = goals.find((g) => g.id === selectedGoalId);

  return (
    <View style={styles.container}>
      <View style={styles.headerBlock}>
        <View style={styles.titleRow}>
          <TrendingUp size={24} color="#fff" />
          <Text style={styles.pageTitle}>{t('wealthlab')}</Text>
        </View>
        <Text style={styles.pageSub}>{t('wealth_lab_desc')}</Text>
      </View>

      {/* Active Goals */}
      <View style={styles.goalsSection}>
        <View style={styles.goalsHeader}>
          <Text style={styles.eyebrow}>ACTIVE GOALS</Text>
          <Pressable style={styles.newGoalBtn} onPress={() => setIsNewGoalOpen(true)}>
            <Plus size={12} color="#fff" />
            <Text style={styles.newGoalText}>New Goal</Text>
          </Pressable>
        </View>

        {goals.length === 0 ? (
          <View style={styles.emptyGoalsCard}>
            <Text style={styles.emptyGoalsText}>
              No goals yet. Tap &quot;New Goal&quot; to set your first target.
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
                      <Landmark size={20} color="rgba(255,255,255,0.5)" />
                    </View>
                    <View>
                      <Text style={styles.goalName}>{goal.name}</Text>
                      <Text style={styles.goalTarget}>
                        ₹{goal.target.toLocaleString()} Target
                      </Text>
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
                  <View>
                    <Text style={styles.projLabel}>PROJECTION</Text>
                    <View style={styles.projRow}>
                      <Timer size={12} color="rgba(255,255,255,0.4)" />
                      <Text style={styles.projText}>{yearsRemaining.toFixed(1)} years to go</Text>
                    </View>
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

      {/* SIP Calculator */}
      <View style={styles.sipCard}>
        <View style={styles.sipTitleRow}>
          <TrendingUp size={16} color="#fff" />
          <Text style={styles.sipTitle}>{t('sip_calculator')}</Text>
        </View>

        <View style={styles.sliderBlock}>
          <View style={styles.sliderHeader}>
            <Text style={styles.sliderLabel}>{t('monthly_investment')}</Text>
            <Text style={styles.sliderValue}>₹{sipAmount.toLocaleString()}</Text>
          </View>
          <Slider
            minimumValue={500}
            maximumValue={50000}
            step={500}
            value={sipAmount}
            onValueChange={setSipAmount}
            minimumTrackTintColor="#d1d5db"
            maximumTrackTintColor="#262626"
            thumbTintColor="#ffffff"
          />
        </View>

        <View style={styles.sliderBlock}>
          <View style={styles.sliderHeader}>
            <Text style={styles.sliderLabel}>{t('investment_period')}</Text>
            <Text style={styles.sliderValue}>{sipYears} years</Text>
          </View>
          <Slider
            minimumValue={1}
            maximumValue={30}
            step={1}
            value={sipYears}
            onValueChange={setSipYears}
            minimumTrackTintColor="#d1d5db"
            maximumTrackTintColor="#262626"
            thumbTintColor="#ffffff"
          />
        </View>

        <View style={styles.sliderBlock}>
          <View style={styles.sliderHeader}>
            <Text style={styles.sliderLabel}>{t('expected_returns')} (%)</Text>
            <Text style={styles.sliderValue}>{sipReturns}%</Text>
          </View>
          <Slider
            minimumValue={5}
            maximumValue={30}
            step={0.5}
            value={sipReturns}
            onValueChange={setSipReturns}
            minimumTrackTintColor="#d1d5db"
            maximumTrackTintColor="#262626"
            thumbTintColor="#ffffff"
          />
        </View>

        <View style={styles.resultRow}>
          <View style={styles.resultDarkCard}>
            <Text style={styles.resultDarkLabel}>{t('total_value')}</Text>
            <Text style={styles.resultDarkVal}>₹{futureValue.toLocaleString()}</Text>
          </View>
          <LinearGradient
            colors={['#e5e7eb', '#9ca3af', '#6b7280']}
            style={styles.resultLightCard}
          >
            <Text style={styles.resultLightLabel}>{t('wealth_gained')}</Text>
            <Text style={styles.resultLightVal}>₹{wealthGained.toLocaleString()}</Text>
          </LinearGradient>
        </View>

        <View style={styles.chartRow}>
          <DonutChart data={donutData} size={115} strokeWidth={15} />
          <View style={styles.legendCol}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#4a4a4a' }]} />
              <View>
                <Text style={styles.legendLabel}>{t('invested')}</Text>
                <Text style={styles.legendValue}>₹{invested.toLocaleString()}</Text>
              </View>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#a1a1a1' }]} />
              <View>
                <Text style={styles.legendLabel}>{t('returns')}</Text>
                <Text style={styles.legendValue}>₹{wealthGained.toLocaleString()}</Text>
              </View>
            </View>
          </View>
        </View>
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
                <LinearGradient colors={['#e5e7eb', '#9ca3af']} style={styles.modalSave}>
                  <Text style={styles.modalSaveText}>Set Goal</Text>
                </LinearGradient>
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
                <LinearGradient colors={['#e5e7eb', '#9ca3af']} style={styles.modalSave}>
                  <Text style={styles.modalSaveText}>Add Funds</Text>
                </LinearGradient>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: 20, paddingBottom: 24 },
  headerBlock: { gap: 4 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  pageTitle: { color: '#fff', fontSize: 22, fontWeight: '900', textTransform: 'uppercase' },
  pageSub: { color: '#808080', fontSize: 12, fontWeight: '600' },
  goalsSection: { gap: 12 },
  goalsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  eyebrow: { color: '#808080', fontSize: 10, fontWeight: '900', letterSpacing: 2 },
  newGoalBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  newGoalText: { color: '#fff', fontSize: 10, fontWeight: '900', textTransform: 'uppercase' },
  emptyGoalsCard: {
    backgroundColor: 'rgba(20,20,20,0.7)',
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  emptyGoalsText: { color: '#808080', fontSize: 12, textAlign: 'center', fontWeight: '600' },
  goalCard: {
    backgroundColor: 'rgba(20,20,20,0.9)',
    borderRadius: 30,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    gap: 14,
  },
  goalTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  goalLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  goalIconBox: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  goalName: { color: '#fff', fontSize: 15, fontWeight: '900', textTransform: 'uppercase' },
  goalTarget: { color: '#808080', fontSize: 10, fontWeight: '700', marginTop: 2 },
  pctBadge: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  pctText: { color: '#fff', fontSize: 10, fontWeight: '900' },
  progressGroup: { gap: 8 },
  progressTrack: { height: 7, backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 999, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#fff', borderRadius: 999 },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  savedText: { color: '#808080', fontSize: 10, fontWeight: '900' },
  targetVal: { color: '#fff', fontSize: 10, fontWeight: '900' },
  goalFooter: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  projLabel: { color: '#808080', fontSize: 8, fontWeight: '900', letterSpacing: 1.5 },
  projRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 3 },
  projText: { color: '#fff', fontSize: 10, fontWeight: '800' },
  investMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  investMoreText: { color: '#fff', fontSize: 9, fontWeight: '900', textTransform: 'uppercase' },
  sipCard: {
    backgroundColor: 'rgba(20,20,20,0.9)',
    borderRadius: 30,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    gap: 16,
  },
  sipTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sipTitle: { color: '#fff', fontSize: 14, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1 },
  sliderBlock: { gap: 4 },
  sliderHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  sliderLabel: { color: '#808080', fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1 },
  sliderValue: { color: '#fff', fontSize: 12, fontWeight: '900' },
  resultRow: { flexDirection: 'row', gap: 12 },
  resultDarkCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 22,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  resultDarkLabel: { color: '#808080', fontSize: 9, fontWeight: '900', textTransform: 'uppercase', marginBottom: 4 },
  resultDarkVal: { color: '#fff', fontSize: 17, fontWeight: '900' },
  resultLightCard: { flex: 1, borderRadius: 22, padding: 16, alignItems: 'center' },
  resultLightLabel: { color: 'rgba(0,0,0,0.6)', fontSize: 9, fontWeight: '900', textTransform: 'uppercase', marginBottom: 4 },
  resultLightVal: { color: '#000', fontSize: 17, fontWeight: '900' },
  chartRow: { flexDirection: 'row', alignItems: 'center', gap: 20, paddingTop: 4 },
  legendCol: { flex: 1, gap: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  legendDot: { width: 10, height: 10, borderRadius: 999 },
  legendLabel: { color: '#808080', fontSize: 9, fontWeight: '900', textTransform: 'uppercase' },
  legendValue: { color: '#fff', fontSize: 13, fontWeight: '900' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'center', padding: 24 },
  modalCard: {
    backgroundColor: '#141414',
    borderRadius: 28,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    gap: 10,
  },
  modalTitle: { color: '#fff', fontSize: 18, fontWeight: '900', textTransform: 'uppercase', marginBottom: 4 },
  modalLabel: { color: '#808080', fontSize: 10, fontWeight: '900', textTransform: 'uppercase' },
  modalInput: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 14,
    height: 48,
    paddingHorizontal: 14,
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 8 },
  modalCancel: {
    flex: 1,
    height: 46,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelText: { color: '#fff', fontSize: 11, fontWeight: '800', textTransform: 'uppercase' },
  modalSaveWrap: { flex: 1 },
  modalSave: { height: 46, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  modalSaveText: { color: '#000', fontSize: 11, fontWeight: '900', textTransform: 'uppercase' },
});
