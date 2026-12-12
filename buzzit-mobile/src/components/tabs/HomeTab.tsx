import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Car,
  Coffee,
  Edit2,
  Plus,
  Receipt,
  RefreshCcw,
  ShoppingBag,
  Utensils,
  Wallet,
} from 'lucide-react-native';
import { useBuzzit } from '../../lib/store';
import { CircularProgressRing, WaveSparkline } from '../charts/SvgCharts';

function getMerchantStyle(merchant: string): {
  color: string;
  bg: string;
  Icon: React.ComponentType<{ size?: number; color?: string }>;
} {
  const m = merchant.toLowerCase();
  if (m.includes('zomato') || m.includes('swiggy') || m.includes('food')) {
    return { color: '#F59E0B', bg: 'rgba(245,158,11,0.15)', Icon: Utensils };
  }
  if (m.includes('uber') || m.includes('ola') || m.includes('rapido')) {
    return { color: '#22C55E', bg: 'rgba(34,197,94,0.15)', Icon: Car };
  }
  if (m.includes('starbucks') || m.includes('cafe') || m.includes('coffee')) {
    return { color: '#9CA3AF', bg: 'rgba(156,163,175,0.15)', Icon: Coffee };
  }
  if (m.includes('amazon') || m.includes('flipkart') || m.includes('shop')) {
    return { color: '#EC489A', bg: 'rgba(236,72,154,0.15)', Icon: ShoppingBag };
  }
  return { color: '#E5E7EB', bg: 'rgba(229,231,235,0.12)', Icon: Wallet };
}

export const HomeTab = ({ hideBalance = false }: { hideBalance?: boolean }) => {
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
    roundupNearest,
    setRoundupNearest,
    notificationAccessEnabled,
    smsPermissionGranted,
    syncSmsNow,
    setActiveTab,
    showToast,
    t,
  } = useBuzzit();

  const [depositModalOpen, setDepositModalOpen] = useState(false);
  const [tempAmount, setTempAmount] = useState(dailyDepositAmount.toString());
  const [addMoneyOpen, setAddMoneyOpen] = useState(false);
  const [addMoneyInput, setAddMoneyInput] = useState('100');

  const [logSpendOpen, setLogSpendOpen] = useState(false);
  const [logMode, setLogMode] = useState<'entry' | 'paste'>('entry');
  const [spendAmountInput, setSpendAmountInput] = useState('');
  const [spendMerchantInput, setSpendMerchantInput] = useState('');
  const [pasteAlertInput, setPasteAlertInput] = useState('');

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

  const handleToggle2x = () => {
    const next = roundupNearest === 20 ? 10 : 20;
    setRoundupNearest(next);
    showToast(`Round-Up Step: ₹${next}`, next === 20 ? '2x Round-Up boost active!' : 'Standard ₹10 step active.');
  };

  const returnsAmount = portfolio.currentValue - portfolio.totalInvested;
  const collectedToday = roundUps.reduce((acc, r) => acc + r.invested, 0);
  const autoDetectReady = notificationAccessEnabled || smsPermissionGranted;
  const pendingPct = Math.min(pendingInvestment, 100);
  const remainingToSweep = Math.max(100 - pendingInvestment, 0);

  return (
    <View style={styles.root}>
      {/* Hero Wallet & Inline Action Pills */}
      <View style={styles.heroWrap}>
        <View style={styles.heroHeaderRow}>
          <Text style={styles.eyebrowMuted}>YOUR WEALTH WALLET</Text>
          <View style={styles.emeraldPill}>
            <Text style={styles.emeraldPillText}>+{portfolio.returnsPercent}% XIRR</Text>
          </View>
        </View>

        <View style={styles.balanceRow}>
          <Text style={styles.balanceBig}>
            {hideBalance ? '₹ •••••' : `₹${portfolio.currentValue.toLocaleString()}`}
          </Text>
          <Text style={styles.returnsSub}>
            {hideBalance ? '↑ Hidden' : `↑ +₹${returnsAmount.toLocaleString()} returns`}
          </Text>
        </View>

        <View style={styles.actionPillsRow}>
          <Pressable style={styles.primaryPillWrap} onPress={() => setAddMoneyOpen(true)}>
            <LinearGradient colors={['#e5e7eb', '#9ca3af']} style={styles.primaryPill}>
              <Plus size={14} color="#000" />
              <Text style={styles.primaryPillText}>Add ₹100</Text>
            </LinearGradient>
          </Pressable>

          <Pressable style={styles.ghostPill} onPress={() => setLogSpendOpen(true)}>
            <Receipt size={14} color="#fff" />
            <Text style={styles.ghostPillText}>Log Spend</Text>
          </Pressable>

          <Pressable
            style={[styles.boostCircle, roundupNearest === 20 && styles.boostCircleActive]}
            onPress={handleToggle2x}
          >
            <Text style={[styles.boostText, roundupNearest === 20 && styles.boostTextActive]}>2x</Text>
          </Pressable>
        </View>
      </View>

      {/* Wave Sparkline */}
      <WaveSparkline pillText={`+₹${returnsAmount.toLocaleString()}`} variant="home" />

      {/* Horizontal Peek Carousel */}
      <View style={styles.carouselSection}>
        <View style={styles.carouselHeader}>
          <Text style={styles.eyebrowMuted}>WEALTH GOALS & AUTO-SAVE</Text>
          <Pressable onPress={() => setActiveTab('wealthlab')}>
            <Text style={styles.viewAllText}>View all ›</Text>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.carouselList}
        >
          <View style={styles.peekCardPrimary}>
            <CircularProgressRing size={54} strokeWidth={5.5} progress={pendingPct} color="#22C55E">
              <Text style={styles.ringPct}>{pendingPct}%</Text>
            </CircularProgressRing>
            <View style={styles.peekBody}>
              <View style={styles.peekTitleRow}>
                <Text style={styles.peekTitle}>Auto-Buy Milestone</Text>
                <View style={styles.ratioChip}>
                  <Text style={styles.ratioChipText}>₹{pendingInvestment}/₹100</Text>
                </View>
              </View>
              <Text style={styles.peekDesc}>
                ₹{remainingToSweep} away from your next automatic ₹100 sweep!
              </Text>
            </View>
          </View>

          <View style={styles.peekCardSecondary}>
            <Pressable
              style={styles.peekSecInfo}
              onPress={() => {
                setTempAmount(dailyDepositAmount.toString());
                setDepositModalOpen(true);
              }}
            >
              <View style={styles.editTitleRow}>
                <Text style={styles.peekTitle}>{t('daily_deposit')}</Text>
                <Edit2 size={11} color="#9ca3af" />
              </View>
              <Text style={styles.peekSecSub}>₹{dailyDepositAmount}/day • Zero lock-in</Text>
            </Pressable>
            <Switch
              value={dailyDepositActive}
              onValueChange={setDailyDepositActive}
              trackColor={{ false: '#262626', true: '#9ca3af' }}
              thumbColor="#ffffff"
            />
          </View>
        </ScrollView>
      </View>

      {/* Obsidian Bottom Sheet */}
      <View style={styles.bottomSheet}>
        <View style={styles.dragHandle} />

        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>Today&apos;s Spare Change</Text>
          <View style={styles.sheetHeaderRight}>
            {smsPermissionGranted && (
              <Pressable onPress={() => void syncSmsNow()} style={styles.syncMiniBtn}>
                <RefreshCcw size={11} color="#fff" />
                <Text style={styles.syncMiniText}>Sync</Text>
              </Pressable>
            )}
            <View style={styles.emeraldPill}>
              <Text style={styles.emeraldPillText}>+₹{collectedToday} collected</Text>
            </View>
          </View>
        </View>

        {!autoDetectReady && (
          <Pressable style={styles.setupBanner} onPress={() => setActiveTab('profile')}>
            <Text style={styles.setupBannerText}>
              Tap to enable SMS & Notification Auto-Detect in Profile ›
            </Text>
          </Pressable>
        )}

        <View style={styles.groupedList}>
          {roundUps.length === 0 ? (
            <View style={styles.emptyRow}>
              <Text style={styles.emptyText}>
                No round-ups recorded yet. Tap Log Spend or make a UPI payment to see live round-ups here.
              </Text>
            </View>
          ) : (
            roundUps.slice(0, 5).map((r, idx) => {
              const meta = getMerchantStyle(r.merchant);
              const Icon = meta.Icon;
              const ringPct = Math.min(Math.round((r.invested / Math.max(roundupNearest, 1)) * 100), 100);
              return (
                <View
                  key={r.id}
                  style={[styles.txRow, idx < Math.min(roundUps.length, 5) - 1 && styles.txDivider]}
                >
                  <View style={styles.txLeft}>
                    <CircularProgressRing size={44} strokeWidth={3} progress={ringPct} color={meta.color}>
                      <View style={[styles.txIconInner, { backgroundColor: meta.bg }]}>
                        <Icon size={16} color={meta.color} />
                      </View>
                    </CircularProgressRing>
                    <View>
                      <Text style={styles.txMerchant}>{r.merchant}</Text>
                      <Text style={styles.txMeta}>
                        ₹{r.spend} spend → {r.source === 'auto' ? 'Auto Round-Up' : 'Manual'}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.txPlus}>+₹{r.invested}</Text>
                </View>
              );
            })
          )}
        </View>
      </View>

      {/* Log Spend Modal */}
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
  balanceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 10 },
  balanceBig: { color: '#ffffff', fontSize: 38, fontWeight: '900', letterSpacing: -1 },
  returnsSub: { color: '#9ca3af', fontSize: 12, fontWeight: '600' },
  actionPillsRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  primaryPillWrap: { flex: 1 },
  primaryPill: {
    height: 40,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  primaryPillText: { color: '#000', fontSize: 12, fontWeight: '900' },
  ghostPill: {
    flex: 1,
    height: 40,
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
  boostCircle: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  boostCircleActive: { backgroundColor: '#e5e7eb', borderColor: '#e5e7eb' },
  boostText: { color: '#fff', fontSize: 12, fontWeight: '900' },
  boostTextActive: { color: '#000' },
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
    width: 296,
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
    paddingVertical: 2,
  },
  ratioChipText: { color: '#e5e7eb', fontSize: 10, fontWeight: '800' },
  peekDesc: { color: '#808080', fontSize: 11, lineHeight: 15 },
  peekCardSecondary: {
    width: 230,
    backgroundColor: '#1c1c1c',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 24,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  peekSecInfo: { flex: 1 },
  editTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  peekSecSub: { color: '#9ca3af', fontSize: 11, fontWeight: '600', marginTop: 3 },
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
  sheetHeaderRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  syncMiniBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  syncMiniText: { color: '#fff', fontSize: 10, fontWeight: '800' },
  setupBanner: {
    backgroundColor: 'rgba(245,158,11,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(245,158,11,0.25)',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  setupBannerText: { color: '#f59e0b', fontSize: 11, fontWeight: '700', textAlign: 'center' },
  groupedList: {
    backgroundColor: '#141414',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 24,
    overflow: 'hidden',
  },
  emptyRow: { padding: 20 },
  emptyText: { color: '#808080', fontSize: 12, textAlign: 'center', lineHeight: 18 },
  txRow: {
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  txDivider: { borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.07)' },
  txLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  txIconInner: {
    width: 32,
    height: 32,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txMerchant: { color: '#fff', fontSize: 14, fontWeight: '800' },
  txMeta: { color: '#808080', fontSize: 11, marginTop: 1 },
  txPlus: { color: '#22c55e', fontSize: 14, fontWeight: '900' },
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
