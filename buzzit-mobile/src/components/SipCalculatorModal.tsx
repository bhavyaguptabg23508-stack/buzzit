import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Slider from '@react-native-community/slider';
import { LinearGradient } from 'expo-linear-gradient';
import { TrendingUp, X } from 'lucide-react-native';
import { useBuzzit } from '../lib/store';
import { DonutChart } from './charts/SvgCharts';

export const SipCalculatorModal = ({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) => {
  const { t } = useBuzzit();
  const [sipAmount, setSipAmount] = useState(5000);
  const [sipYears, setSipYears] = useState(10);
  const [sipReturns, setSipReturns] = useState(12);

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

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <TrendingUp size={16} color="#fff" />
              <Text style={styles.title}>{t('sip_calculator')}</Text>
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <X size={18} color="#808080" />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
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
              <DonutChart data={donutData} size={104} strokeWidth={14} />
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
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: '#141414',
    borderRadius: 30,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    maxHeight: '85%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { color: '#fff', fontSize: 15, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1 },
  closeBtn: { padding: 4 },
  body: { gap: 14 },
  sliderBlock: { gap: 4 },
  sliderHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  sliderLabel: { color: '#808080', fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1 },
  sliderValue: { color: '#fff', fontSize: 12, fontWeight: '900' },
  resultRow: { flexDirection: 'row', gap: 10 },
  resultDarkCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 20,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  resultDarkLabel: { color: '#808080', fontSize: 9, fontWeight: '900', textTransform: 'uppercase', marginBottom: 3 },
  resultDarkVal: { color: '#fff', fontSize: 16, fontWeight: '900' },
  resultLightCard: { flex: 1, borderRadius: 20, padding: 14, alignItems: 'center' },
  resultLightLabel: { color: 'rgba(0,0,0,0.6)', fontSize: 9, fontWeight: '900', textTransform: 'uppercase', marginBottom: 3 },
  resultLightVal: { color: '#000', fontSize: 16, fontWeight: '900' },
  chartRow: { flexDirection: 'row', alignItems: 'center', gap: 18, paddingTop: 4 },
  legendCol: { flex: 1, gap: 10 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  legendDot: { width: 10, height: 10, borderRadius: 999 },
  legendLabel: { color: '#808080', fontSize: 9, fontWeight: '900', textTransform: 'uppercase' },
  legendValue: { color: '#fff', fontSize: 13, fontWeight: '900' },
});
