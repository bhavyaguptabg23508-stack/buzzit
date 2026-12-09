import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  BarChart3,
  Edit2,
  Plus,
  Receipt,
  RefreshCcw,
  ShieldCheck,
  TrendingUp,
  Zap,
} from 'lucide-react-native';
import { useBuzzit } from '../../lib/store';
import { LineChartPoint, PortfolioLineChart } from '../charts/SvgCharts';

type Timeframe = '1D' | '1W' | '1M' | '6M' | '1Y' | 'ALL';
const TIMEFRAMES: Timeframe[] = ['1D', '1W', '1M', '6M', '1Y', 'ALL'];

const MERCHANT_ICONS: Record<string, string> = {
  Amazon: '🛒',
  Starbucks: '☕',
  Zomato: '🍔',
  Swiggy: '🥡',
  Uber: '🚗',
  'Google Pay': '💳',
  PhonePe: '📲',
  Paytm: '💠',
  'Bank Spend': '🏦',
};

function generateMockData(timeframe: Timeframe, baseInvested: number): LineChartPoint[] {
  const labelsMap: Record<Timeframe, string[]> = {
    '1D': ['9AM', '11AM', '1PM', '3PM', '5PM', 'NOW'],
    '1W': ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    '1M': ['W1', 'W2', 'W3', 'W4'],
    '6M': ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'],
    '1Y': ['Q1', 'Q2', 'Q3', 'Q4'],
    ALL: ['2022', '2023', '2024', '2025'],
  };

  const labels = labelsMap[timeframe];
  return labels.map((label, idx) => {
    const progress = (idx + 1) / labels.length;
    const invested = Math.round(baseInvested * (0.7 + 0.3 * progress));
    const gainFactor = 1.15 + progress * 0.1 + Math.sin(idx + 1) * 0.02;
    return {
      label,
      value: Math.round(invested * gainFactor),
      invested,
    };
  });
}

export const HomeTab = () => {
  const {
    portfolio,
    roundUps,
    addMoneyToPortfolio,
    recordRealSpend,
    recordPastedAlert,
    dailyDepositActive,
    setDailyDepositActive,
    dailyDepositAmount,
    setDailyDepositAmount,
    pendingInvestment,
    notificationAccessEnabled,
    smsPermissionGranted,
    syncSmsNow,
    setActiveTab,
    t,
  } = useBuzzit();

  const [showChart, setShowChart] = useState(false);
  const [selectedTimeframe, setSelectedTimeframe] = useState<Timeframe>('1W');
  const [depositModalOpen, setDepositModalOpen] = useState(false);
  const [tempAmount, setTempAmount] = useState(dailyDepositAmount.toString());
  const [addMoneyOpen, setAddMoneyOpen] = useState(false);
  const [addMoneyInput, setAddMoneyInput] = useState('500');

  // Log Spend / Paste Alert Modal
  const [logSpendOpen, setLogSpendOpen] = useState(false);
  const [logMode, setLogMode] = useState<'entry' | 'paste'>('entry');
  const [spendAmountInput, setSpendAmountInput] = useState('');
  const [spendMerchantInput, setSpendMerchantInput] = useState('');
  const [pasteAlertInput, setPasteAlertInput] = useState('');

  const performanceData = useMemo(
    () => generateMockData(selectedTimeframe, portfolio.totalInvested),
    [selectedTimeframe, portfolio.totalInvested]
  );

  const handleSaveDeposit = () => {
    const val = parseInt(tempAmount, 10);
    if (!isNaN(val) && val > 0) {
      setDailyDepositAmount(val);
      setDepositModalOpen(false);
    }
  };

  const handleAddMoney = () => {
    const val = parseInt(addMoneyInput, 10);
    if (!isNaN(val) && val > 0) {
      addMoneyToPortfolio(val);
      setAddMoneyOpen(false);
    }
  };

  const handleSubmitSpend = () => {
    if (logMode === 'entry') {
      const amt = Number(spendAmountInput);
      if (!Number.isFinite(amt) || amt <= 0) return;
      const ok = recordRealSpend(amt, spendMerchantInput || 'UPI Spend');
      if (ok) {
        setSpendAmountInput('');
        setSpendMerchantInput('');
        setLogSpendOpen(false);
      }
    } else {
      const ok = recordPastedAlert(pasteAlertInput);
      if (ok) {
        setPasteAlertInput('');
        setLogSpendOpen(false);
      }
    }
  };

  const isProfitable = portfolio.currentValue >= portfolio.totalInvested;
  const chartLineColor = isProfitable ? '#10b981' : '#ef4444';
  const collectedToday = roundUps.reduce((acc, r) => acc + r.invested, 0);
  const autoDetectReady = notificationAccessEnabled || smsPermissionGranted;

  return (
    <View style={styles.container}>
      {/* Portfolio Hero Card */}
      <LinearGradient
        colors={['#e5e7eb', '#9ca3af', '#6b7280']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.heroCard}
      >
        <View style={styles.heroTopRow}>
          <View>
            <Text style={styles.heroLabel}>{t('total_portfolio')}</Text>
            <Text style={styles.heroAmount}>₹{portfolio.currentValue.toLocaleString()}</Text>
          </View>
          <View style={styles.heroRight}>
            <View style={styles.returnsPill}>
              <TrendingUp size={12} color="#000" />
              <Text style={styles.returnsPillText}>+{portfolio.returnsPercent}%</Text>
            </View>
            <Pressable style={styles.chartToggle} onPress={() => setShowChart(!showChart)}>
              <BarChart3 size={12} color="rgba(0,0,0,0.55)" />
              <Text style={styles.chartToggleText}>
                {showChart ? 'CLOSE CHART' : 'SHOW CHART'}
              </Text>
            </Pressable>
          </View>
        </View>

        {showChart && (
          <View style={styles.chartSection}>
            <View style={styles.tfRow}>
              {TIMEFRAMES.map((tf) => (
                <Pressable
                  key={tf}
                  onPress={() => setSelectedTimeframe(tf)}
                  style={[styles.tfPill, selectedTimeframe === tf && styles.tfPillActive]}
                >
                  <Text style={[styles.tfText, selectedTimeframe === tf && styles.tfTextActive]}>
                    {tf}
                  </Text>
                </Pressable>
              ))}
            </View>
            <PortfolioLineChart data={performanceData} lineColor={chartLineColor} />
          </View>
        )}

        <View style={styles.heroBottomGrid}>
          <View style={styles.heroStatCol}>
            <Text style={styles.heroStatLabel}>{t('invested')}</Text>
            <Text style={styles.heroStatValue}>₹{portfolio.totalInvested.toLocaleString()}</Text>
          </View>
          <View style={styles.heroStatCol}>
            <Text style={styles.heroStatLabel}>{t('returns')}</Text>
            <Text style={styles.heroStatValue}>
              +₹{(portfolio.currentValue - portfolio.totalInvested).toLocaleString()}
            </Text>
          </View>
        </View>
      </LinearGradient>

      {/* Portfolio Holdings & Pending Investment */}
      <View style={styles.glassCard}>
        <View style={styles.holdingsRow}>
          <View style={styles.holdingsLeft}>
            <View style={styles.iconBox}>
              <ShieldCheck size={20} color="rgba(255,255,255,0.7)" />
            </View>
            <View>
              <Text style={styles.holdingsTitle}>{t('portfolio_holdings')}</Text>
              <Pressable onPress={() => !autoDetectReady && setActiveTab('profile')}>
                <Text style={[styles.holdingsSub, autoDetectReady && styles.holdingsSubActive]}>
                  {autoDetectReady
                    ? `Auto-Detect Active (${[
                        smsPermissionGranted ? 'SMS' : null,
                        notificationAccessEnabled ? 'Notif' : null,
                      ]
                        .filter(Boolean)
                        .join(' + ')})`
                    : 'Tap to configure Auto-Detect in Profile'}
                </Text>
              </Pressable>
            </View>
          </View>
          <Text style={styles.holdingsVal}>₹{portfolio.currentValue.toLocaleString()}</Text>
        </View>

        <View style={styles.pendingWrap}>
          <View style={styles.pendingHeader}>
            <View style={styles.pendingLabelRow}>
              <Zap size={12} color="rgba(255,255,255,0.5)" />
              <Text style={styles.pendingLabel}>{t('pending_investment')} (AUTO-SWEEPS AT ₹100)</Text>
            </View>
            <Text style={styles.pendingRatio}>₹{pendingInvestment}/₹100</Text>
          </View>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.min(pendingInvestment, 100)}%` },
              ]}
            />
          </View>
        </View>
      </View>

      {/* Recent Activity */}
      <View style={styles.sectionGap}>
        <View style={styles.activityHeader}>
          <Text style={styles.sectionEyebrow}>{t('recent_activity')}</Text>
          <View style={styles.activityRightRow}>
            {smsPermissionGranted && (
              <Pressable onPress={() => void syncSmsNow()} style={styles.syncChip}>
                <RefreshCcw size={10} color="#fff" />
                <Text style={styles.syncChipText}>SYNC SMS</Text>
              </Pressable>
            )}
            <Text style={styles.collectedText}>₹{collectedToday} COLLECTED</Text>
          </View>
        </View>

        {roundUps.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              {autoDetectReady
                ? 'Listening for UPI & bank debit SMS/notifications. You can also tap Log Spend to record or paste a payment alert.'
                : 'Tap Log Spend to record a payment or paste a UPI/SMS alert, or enable Auto-Detect in Profile.'}
            </Text>
          </View>
        ) : (
          roundUps.slice(0, 4).map((r) => (
            <View key={r.id} style={styles.activityItem}>
              <View style={styles.activityLeft}>
                <View style={styles.merchantBadge}>
                  <Text style={styles.merchantEmoji}>{MERCHANT_ICONS[r.merchant] || '💎'}</Text>
                </View>
                <View>
                  <Text style={styles.merchantName}>{r.merchant}</Text>
                  <Text style={styles.spendMeta}>
                    ₹{r.spend} SPENT{r.source === 'auto' ? ' • AUTO' : ''}
                  </Text>
                </View>
              </View>
              <Text style={styles.investedPlus}>+ ₹{r.invested}</Text>
            </View>
          ))
        )}
      </View>

      {/* Primary CTA Buttons */}
      <View style={styles.ctaRow}>
        <Pressable style={styles.ctaPrimaryWrap} onPress={() => setAddMoneyOpen(true)}>
          <LinearGradient
            colors={['#e5e7eb', '#9ca3af', '#6b7280']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.ctaPrimary}
          >
            <Plus size={16} color="#000" />
            <Text style={styles.ctaPrimaryText}>{t('add_money')}</Text>
          </LinearGradient>
        </Pressable>

        <Pressable style={styles.ctaOutline} onPress={() => setLogSpendOpen(true)}>
          <Receipt size={15} color="#fff" />
          <Text style={styles.ctaOutlineText}>LOG SPEND</Text>
        </Pressable>
      </View>

      {/* Daily Auto-Deposit Card */}
      <View style={styles.depositCard}>
        <Pressable
          style={styles.depositLeft}
          onPress={() => {
            setTempAmount(dailyDepositAmount.toString());
            setDepositModalOpen(true);
          }}
        >
          <View style={styles.roundIcon}>
            <RefreshCcw size={16} color="rgba(255,255,255,0.5)" />
          </View>
          <View>
            <View style={styles.depositTitleRow}>
              <Text style={styles.depositTitle}>{t('daily_deposit')}</Text>
              <Edit2 size={12} color="rgba(255,255,255,0.4)" />
            </View>
            <Text style={styles.depositSub}>₹{dailyDepositAmount}/DAY • AUTOMATED</Text>
          </View>
        </Pressable>
        <Switch
          value={dailyDepositActive}
          onValueChange={setDailyDepositActive}
          trackColor={{ false: '#262626', true: '#9ca3af' }}
          thumbColor="#ffffff"
        />
      </View>

      {/* Log Spend / Paste Alert Modal */}
      <Modal visible={logSpendOpen} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Record Spend & Round Up</Text>
            <View style={styles.modeToggleRow}>
              <Pressable
                style={[styles.modeBtn, logMode === 'entry' && styles.modeBtnActive]}
                onPress={() => setLogMode('entry')}
              >
                <Text style={[styles.modeBtnText, logMode === 'entry' && styles.modeBtnTextActive]}>
                  Enter Amount
                </Text>
              </Pressable>
              <Pressable
                style={[styles.modeBtn, logMode === 'paste' && styles.modeBtnActive]}
                onPress={() => setLogMode('paste')}
              >
                <Text style={[styles.modeBtnText, logMode === 'paste' && styles.modeBtnTextActive]}>
                  Paste SMS / UPI
                </Text>
              </Pressable>
            </View>

            {logMode === 'entry' ? (
              <>
                <Text style={styles.modalLabel}>Amount Spent (₹)</Text>
                <TextInput
                  keyboardType="numeric"
                  placeholder="e.g. 247"
                  placeholderTextColor="#666"
                  value={spendAmountInput}
                  onChangeText={setSpendAmountInput}
                  style={styles.modalInput}
                />
                <Text style={styles.modalLabel}>Merchant / Payee</Text>
                <TextInput
                  placeholder="e.g. Zomato, Uber, Starbucks"
                  placeholderTextColor="#666"
                  value={spendMerchantInput}
                  onChangeText={setSpendMerchantInput}
                  style={styles.modalTextInput}
                />
              </>
            ) : (
              <>
                <Text style={styles.modalLabel}>Paste Bank SMS or UPI Alert</Text>
                <TextInput
                  multiline
                  placeholder="e.g. Paid ₹247 to Zomato via UPI"
                  placeholderTextColor="#666"
                  value={pasteAlertInput}
                  onChangeText={setPasteAlertInput}
                  style={styles.modalTextArea}
                />
              </>
            )}

            <View style={styles.modalActions}>
              <Pressable style={styles.modalCancel} onPress={() => setLogSpendOpen(false)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.modalSaveWrap} onPress={handleSubmitSpend}>
                <LinearGradient colors={['#e5e7eb', '#9ca3af']} style={styles.modalSave}>
                  <Text style={styles.modalSaveText}>Round Up</Text>
                </LinearGradient>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Daily Deposit Modal */}
      <Modal visible={depositModalOpen} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Set Daily Deposit</Text>
            <Text style={styles.modalLabel}>Daily Amount (₹)</Text>
            <TextInput
              keyboardType="numeric"
              value={tempAmount}
              onChangeText={setTempAmount}
              style={styles.modalInput}
              placeholderTextColor="#666"
            />
            <View style={styles.modalActions}>
              <Pressable style={styles.modalCancel} onPress={() => setDepositModalOpen(false)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.modalSaveWrap} onPress={handleSaveDeposit}>
                <LinearGradient colors={['#e5e7eb', '#9ca3af']} style={styles.modalSave}>
                  <Text style={styles.modalSaveText}>Save Amount</Text>
                </LinearGradient>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Money Modal */}
      <Modal visible={addMoneyOpen} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add Money</Text>
            <Text style={styles.modalLabel}>Investment Amount (₹)</Text>
            <TextInput
              keyboardType="numeric"
              value={addMoneyInput}
              onChangeText={setAddMoneyInput}
              style={styles.modalInput}
              placeholderTextColor="#666"
            />
            <View style={styles.modalActions}>
              <Pressable style={styles.modalCancel} onPress={() => setAddMoneyOpen(false)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.modalSaveWrap} onPress={handleAddMoney}>
                <LinearGradient colors={['#e5e7eb', '#9ca3af']} style={styles.modalSave}>
                  <Text style={styles.modalSaveText}>Invest Now</Text>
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
  container: { gap: 18, paddingBottom: 24 },
  heroCard: { borderRadius: 34, padding: 24 },
  heroTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  heroLabel: {
    color: 'rgba(0,0,0,0.55)',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.8,
    textTransform: 'uppercase',
  },
  heroAmount: { color: '#000', fontSize: 34, fontWeight: '900', marginTop: 4 },
  heroRight: { alignItems: 'flex-end', gap: 8 },
  returnsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(0,0,0,0.12)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  returnsPillText: { color: '#000', fontSize: 10, fontWeight: '900' },
  chartToggle: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  chartToggleText: { color: 'rgba(0,0,0,0.55)', fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  chartSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.08)',
    gap: 12,
  },
  tfRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 4 },
  tfPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(0,0,0,0.06)',
  },
  tfPillActive: { backgroundColor: '#000' },
  tfText: { fontSize: 9, fontWeight: '900', color: 'rgba(0,0,0,0.45)' },
  tfTextActive: { color: '#fff' },
  heroBottomGrid: {
    flexDirection: 'row',
    marginTop: 20,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  heroStatCol: { flex: 1 },
  heroStatLabel: {
    color: 'rgba(0,0,0,0.55)',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  heroStatValue: { color: '#000', fontSize: 17, fontWeight: '900', marginTop: 2 },
  glassCard: {
    backgroundColor: 'rgba(20,20,20,0.9)',
    borderRadius: 30,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    gap: 14,
  },
  holdingsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  holdingsLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1, paddingRight: 8 },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  holdingsTitle: { color: '#fff', fontSize: 12, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1 },
  holdingsSub: { color: '#f59e0b', fontSize: 10, fontWeight: '700', marginTop: 2 },
  holdingsSubActive: { color: '#22c55e' },
  holdingsVal: { color: '#fff', fontSize: 14, fontWeight: '900' },
  pendingWrap: { gap: 8 },
  pendingHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pendingLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1, paddingRight: 6 },
  pendingLabel: {
    color: '#808080',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  pendingRatio: { color: '#fff', fontSize: 10, fontWeight: '900' },
  progressTrack: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: '#fff', borderRadius: 999 },
  sectionGap: { gap: 10 },
  activityHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 4 },
  activityRightRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  syncChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  syncChipText: { color: '#fff', fontSize: 8, fontWeight: '900' },
  sectionEyebrow: {
    color: '#808080',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  collectedText: { color: '#fff', fontSize: 10, fontWeight: '900' },
  emptyCard: {
    backgroundColor: 'rgba(20,20,20,0.65)',
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  emptyText: { color: '#808080', fontSize: 12, fontWeight: '600', textAlign: 'center', lineHeight: 18 },
  activityItem: {
    backgroundColor: 'rgba(20,20,20,0.9)',
    borderRadius: 24,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  activityLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  merchantBadge: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  merchantEmoji: { fontSize: 20 },
  merchantName: { color: '#fff', fontSize: 14, fontWeight: '700' },
  spendMeta: { color: '#808080', fontSize: 10, fontWeight: '700', marginTop: 2 },
  investedPlus: { color: '#fff', fontSize: 13, fontWeight: '900' },
  ctaRow: { flexDirection: 'row', gap: 12 },
  ctaPrimaryWrap: { flex: 1 },
  ctaPrimary: {
    height: 52,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaPrimaryText: { color: '#000', fontSize: 11, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1 },
  ctaOutline: {
    flex: 1,
    height: 52,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaOutlineText: { color: '#fff', fontSize: 11, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1 },
  depositCard: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderRadius: 30,
    padding: 20,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.12)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  depositLeft: { flexDirection: 'row', alignItems: 'center', gap: 14, flex: 1 },
  roundIcon: {
    width: 38,
    height: 38,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  depositTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  depositTitle: { color: '#fff', fontSize: 14, fontWeight: '700' },
  depositSub: { color: '#808080', fontSize: 10, fontWeight: '900', marginTop: 2 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: '#141414',
    borderRadius: 28,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    gap: 12,
  },
  modalTitle: { color: '#fff', fontSize: 18, fontWeight: '900', textTransform: 'uppercase' },
  modeToggleRow: { flexDirection: 'row', gap: 8 },
  modeBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
  },
  modeBtnActive: { backgroundColor: '#fff' },
  modeBtnText: { color: '#9ca3af', fontSize: 11, fontWeight: '800' },
  modeBtnTextActive: { color: '#000' },
  modalLabel: { color: '#808080', fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1.5 },
  modalInput: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
    height: 52,
    paddingHorizontal: 16,
    color: '#fff',
    fontSize: 18,
    fontWeight: '900',
  },
  modalTextInput: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
    height: 48,
    paddingHorizontal: 16,
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  modalTextArea: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
    minHeight: 92,
    padding: 14,
    color: '#fff',
    fontSize: 13,
    textAlignVertical: 'top',
  },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 6 },
  modalCancel: {
    flex: 1,
    height: 48,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelText: { color: '#fff', fontSize: 12, fontWeight: '800', textTransform: 'uppercase' },
  modalSaveWrap: { flex: 1 },
  modalSave: { height: 48, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  modalSaveText: { color: '#000', fontSize: 12, fontWeight: '900', textTransform: 'uppercase' },
});
