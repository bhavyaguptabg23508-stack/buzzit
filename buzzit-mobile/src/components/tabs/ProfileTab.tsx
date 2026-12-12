import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Slider from '@react-native-community/slider';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Bell,
  Calculator,
  ChevronRight,
  HelpCircle,
  MessageSquare,
  RefreshCcw,
  Settings,
  Shield,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react-native';
import { useBuzzit } from '../../lib/store';
import { LoginModal } from '../LoginModal';
import { SipCalculatorModal } from '../SipCalculatorModal';

export const ProfileTab = () => {
  const {
    roundupNearest,
    setRoundupNearest,
    user,
    nativeListenerAvailable,
    notificationAccessEnabled,
    smsPermissionGranted,
    debugLogs,
    requestNotificationAccess,
    requestSmsPermission,
    openBuzzitAppInfo,
    syncSmsNow,
    clearListenerLogs,
    showToast,
  } = useBuzzit();

  const [loginOpen, setLoginOpen] = useState(false);
  const [sipOpen, setSipOpen] = useState(false);

  const initials = `${user.firstName?.[0] || 'I'}${user.lastName?.[0] || 'U'}`.toUpperCase();
  const latestLog = debugLogs[0];

  const settingsItems = [
    { icon: Calculator, label: 'SIP Calculator', onPress: () => setSipOpen(true) },
    {
      icon: Shield,
      label: 'Security & Privacy',
      onPress: () => showToast('Security & Privacy', 'Configured locally on device'),
    },
    {
      icon: Bell,
      label: 'Notifications',
      onPress: () => showToast('Notifications', 'Configured locally on device'),
    },
    {
      icon: HelpCircle,
      label: 'Help & Support',
      onPress: () => showToast('Help & Support', 'Configured locally on device'),
    },
  ];

  return (
    <View style={styles.root}>
      {/* Hero Identity Summary */}
      <View style={styles.heroIdentity}>
        <View style={styles.identityLeft}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarInitials}>{initials}</Text>
          </View>
          <View style={styles.identityText}>
            <View style={styles.nameRow}>
              <Text style={styles.fullName} numberOfLines={1}>
                {user.firstName} {user.lastName}
              </Text>
              <View style={styles.proPill}>
                <Text style={styles.proPillText}>PRO</Text>
              </View>
            </View>
            <Text style={styles.emailText} numberOfLines={1}>
              {user.email}
            </Text>
          </View>
        </View>

        <Pressable style={styles.switchPillWrap} onPress={() => setLoginOpen(true)}>
          <LinearGradient colors={['#e5e7eb', '#9ca3af']} style={styles.switchPill}>
            <Text style={styles.switchPillText}>Switch</Text>
          </LinearGradient>
        </Pressable>
      </View>

      {/* Horizontal Peek Carousel */}
      <View style={styles.carouselSection}>
        <View style={styles.carouselHeader}>
          <Text style={styles.eyebrowMuted}>AUTO-DETECT STATUS</Text>
          <Text style={styles.nativeStatusLink}>
            {nativeListenerAvailable ? 'Native Ready ›' : 'JS Mode ›'}
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.carouselList}
        >
          <View style={styles.peekCardPrimary}>
            <View style={styles.peekBody}>
              <Text style={styles.peekTitle} numberOfLines={1}>
                {latestLog ? `${latestLog.source} • ${latestLog.label}` : 'SMS • Bank Alerts'}
              </Text>
              <Text style={styles.peekDesc}>
                {latestLog ? latestLog.status : smsPermissionGranted ? 'Listening for spends' : 'Tap Allow SMS below'}
              </Text>
            </View>
            <View
              style={[
                styles.statusPill,
                smsPermissionGranted || notificationAccessEnabled ? styles.statusActive : styles.statusOff,
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  { color: smsPermissionGranted || notificationAccessEnabled ? '#22c55e' : '#f59e0b' },
                ]}
              >
                {smsPermissionGranted || notificationAccessEnabled ? 'ACTIVE' : 'OFF'}
              </Text>
            </View>
          </View>

          <View style={styles.peekCardSecondary}>
            <View>
              <Text style={styles.peekTitle}>Round-Up Step</Text>
              <Text style={styles.peekSub}>Nearest ₹{roundupNearest}</Text>
            </View>
            <View style={styles.tuneCircle}>
              <SlidersHorizontal size={16} color="#e5e7eb" />
            </View>
          </View>
        </ScrollView>
      </View>

      {/* Obsidian Bottom Sheet */}
      <View style={styles.bottomSheet}>
        <View style={styles.dragHandle} />

        {/* Auto Round-Up Detection Card */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardTitle}>Auto Round-Up Detection</Text>
            <View
              style={[
                styles.statusPill,
                nativeListenerAvailable ? styles.statusActive : styles.statusOff,
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  { color: nativeListenerAvailable ? '#22c55e' : '#f59e0b' },
                ]}
              >
                {nativeListenerAvailable ? 'NATIVE READY' : 'JS MODE'}
              </Text>
            </View>
          </View>

          {/* Channel 1: SMS */}
          <View style={styles.channelBox}>
            <View style={styles.channelTop}>
              <View style={styles.cardTitleRow}>
                <MessageSquare size={14} color="#fff" />
                <Text style={styles.channelTitle}>1. Bank &amp; UPI SMS</Text>
              </View>
              <View
                style={[
                  styles.statusPill,
                  smsPermissionGranted ? styles.statusActive : styles.statusOff,
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    { color: smsPermissionGranted ? '#22c55e' : '#f59e0b' },
                  ]}
                >
                  {smsPermissionGranted ? 'ACTIVE' : 'OFF'}
                </Text>
              </View>
            </View>
            <View style={styles.listenerActions}>
              <Pressable style={styles.primaryActionWrap} onPress={() => void requestSmsPermission()}>
                <LinearGradient colors={['#e5e7eb', '#9ca3af']} style={styles.primaryAction}>
                  <Text style={styles.primaryActionText}>
                    {smsPermissionGranted ? 'SMS Granted' : 'Allow SMS Access'}
                  </Text>
                </LinearGradient>
              </Pressable>
              <Pressable style={styles.secondaryAction} onPress={() => void syncSmsNow()}>
                <RefreshCcw size={13} color="#fff" />
                <Text style={styles.secondaryActionText}>Sync SMS</Text>
              </Pressable>
            </View>
          </View>

          {/* Channel 2: Notifications */}
          <View style={styles.channelBox}>
            <View style={styles.channelTop}>
              <View style={styles.cardTitleRow}>
                <Bell size={14} color="#fff" />
                <Text style={styles.channelTitle}>2. UPI Notifications</Text>
              </View>
              <View
                style={[
                  styles.statusPill,
                  notificationAccessEnabled ? styles.statusActive : styles.statusOff,
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    { color: notificationAccessEnabled ? '#22c55e' : '#f59e0b' },
                  ]}
                >
                  {notificationAccessEnabled ? 'ACTIVE' : 'OFF'}
                </Text>
              </View>
            </View>
            <View style={styles.listenerActions}>
              <Pressable
                style={styles.primaryActionWrap}
                onPress={() => void requestNotificationAccess()}
              >
                <LinearGradient colors={['#e5e7eb', '#9ca3af']} style={styles.primaryAction}>
                  <Text style={styles.primaryActionText}>
                    {notificationAccessEnabled ? 'Settings' : 'Enable Access'}
                  </Text>
                </LinearGradient>
              </Pressable>
              <Pressable style={styles.secondaryAction} onPress={() => void openBuzzitAppInfo()}>
                <Settings size={13} color="#fff" />
                <Text style={styles.secondaryActionText}>App Info</Text>
              </Pressable>
            </View>
            <Text style={styles.restrictedHint}>
              Android 13+: Tap Enable Access first, then open App Info → ⋮ → Allow restricted settings. Use Log Spend on Home if your OS hides it.
            </Text>
          </View>

          {/* Recent Detector Activity */}
          <View style={styles.debugBox}>
            <View style={styles.debugHeader}>
              <Text style={styles.debugTitle}>RECENT DETECTOR ACTIVITY</Text>
              {debugLogs.length > 0 && (
                <Pressable onPress={() => void clearListenerLogs()} style={styles.clearBtn}>
                  <Trash2 size={12} color="#808080" />
                  <Text style={styles.clearText}>Clear</Text>
                </Pressable>
              )}
            </View>
            {debugLogs.length === 0 ? (
              <Text style={styles.debugEmpty}>No SMS or payment notifications processed yet.</Text>
            ) : (
              debugLogs.slice(0, 5).map((log, i) => (
                <View key={i} style={styles.debugRow}>
                  <Text style={styles.debugMeta} numberOfLines={1}>
                    {log.source} • {log.label}
                  </Text>
                  <Text
                    style={[
                      styles.debugStatus,
                      log.status.startsWith('MATCHED') && styles.debugMatched,
                    ]}
                  >
                    {log.status}
                  </Text>
                </View>
              ))
            )}
          </View>
        </View>

        {/* Round-Up Settings */}
        <View style={styles.card}>
          <View style={styles.sliderHeader}>
            <Text style={styles.cardTitle}>Round-Up Settings</Text>
            <Text style={styles.sliderVal}>Nearest ₹{roundupNearest}</Text>
          </View>
          <Slider
            minimumValue={10}
            maximumValue={100}
            step={10}
            value={roundupNearest}
            onValueChange={setRoundupNearest}
            minimumTrackTintColor="#e5e7eb"
            maximumTrackTintColor="#262626"
            thumbTintColor="#ffffff"
          />
        </View>

        {/* Settings Menu (includes compact SIP Calculator) */}
        <View style={styles.menuCard}>
          {settingsItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Pressable
                key={idx}
                style={[styles.menuRow, idx < settingsItems.length - 1 && styles.menuBorder]}
                onPress={item.onPress}
              >
                <View style={styles.menuLeft}>
                  <Icon size={18} color="#e5e7eb" />
                  <Text style={styles.menuLabel}>{item.label}</Text>
                </View>
                <ChevronRight size={17} color="#808080" />
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.footerText}>Buzzit v2.4.0 • Built with ❤️ for wealth seekers</Text>
      </View>

      <SipCalculatorModal visible={sipOpen} onClose={() => setSipOpen(false)} />
      <LoginModal visible={loginOpen} onClose={() => setLoginOpen(false)} />
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  heroIdentity: {
    paddingHorizontal: 16,
    paddingTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  identityLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  avatarCircle: {
    width: 54,
    height: 54,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: { color: '#fff', fontSize: 18, fontWeight: '900' },
  identityText: { flex: 1, gap: 2 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  fullName: { color: '#fff', fontSize: 19, fontWeight: '900' },
  proPill: {
    backgroundColor: 'rgba(34,197,94,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.3)',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  proPillText: { color: '#22c55e', fontSize: 9, fontWeight: '900' },
  emailText: { color: '#9ca3af', fontSize: 12 },
  switchPillWrap: {},
  switchPill: { borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  switchPillText: { color: '#000', fontSize: 12, fontWeight: '900' },
  carouselSection: { paddingTop: 16, paddingBottom: 18, gap: 10 },
  carouselHeader: {
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eyebrowMuted: {
    color: '#9ca3af',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  nativeStatusLink: { color: '#22c55e', fontSize: 12, fontWeight: '700' },
  carouselList: { paddingHorizontal: 16, gap: 12 },
  peekCardPrimary: {
    width: 272,
    backgroundColor: '#141414',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 24,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  peekBody: { flex: 1, gap: 2 },
  peekTitle: { color: '#fff', fontSize: 13, fontWeight: '800' },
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
  tuneCircle: {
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
  card: {
    backgroundColor: '#141414',
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    gap: 12,
  },
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { color: '#fff', fontSize: 15, fontWeight: '800' },
  statusPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  statusActive: { backgroundColor: 'rgba(34,197,94,0.14)' },
  statusOff: { backgroundColor: 'rgba(245,158,11,0.14)' },
  statusText: { fontSize: 9, fontWeight: '900' },
  listenerDesc: { color: '#9ca3af', fontSize: 12, lineHeight: 17 },
  channelBox: {
    backgroundColor: '#1c1c1c',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    borderRadius: 18,
    padding: 12,
    gap: 10,
  },
  channelTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  channelTitle: { color: '#fff', fontSize: 13, fontWeight: '800' },
  listenerActions: { flexDirection: 'row', gap: 8 },
  primaryActionWrap: { flex: 1 },
  primaryAction: { height: 38, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  primaryActionText: { color: '#000', fontSize: 11, fontWeight: '900' },
  secondaryAction: {
    paddingHorizontal: 14,
    height: 38,
    borderRadius: 999,
    backgroundColor: '#141414',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  secondaryActionText: { color: '#fff', fontSize: 11, fontWeight: '800' },
  restrictedHint: { color: '#9ca3af', fontSize: 10, lineHeight: 15 },
  debugBox: { backgroundColor: 'rgba(0,0,0,0.45)', borderRadius: 14, padding: 12, gap: 6 },
  debugHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  debugTitle: { color: '#808080', fontSize: 9, fontWeight: '900', letterSpacing: 1.5 },
  clearBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  clearText: { color: '#808080', fontSize: 10, fontWeight: '700' },
  debugEmpty: { color: '#6b7280', fontSize: 11 },
  debugRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  debugMeta: { color: '#d1d5db', fontSize: 10, flex: 1 },
  debugStatus: { color: '#f59e0b', fontSize: 10, fontWeight: '800' },
  debugMatched: { color: '#22c55e' },
  sliderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sliderVal: { color: '#e5e7eb', fontSize: 13, fontWeight: '900' },
  menuCard: {
    backgroundColor: '#141414',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  menuRow: {
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  menuBorder: { borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.07)' },
  menuLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  menuLabel: { color: '#fff', fontSize: 14, fontWeight: '700' },
  footerText: { color: '#808080', fontSize: 11, textAlign: 'center', paddingVertical: 6 },
});
