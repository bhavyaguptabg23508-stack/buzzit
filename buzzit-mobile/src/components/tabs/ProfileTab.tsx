import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Slider from '@react-native-community/slider';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Bell,
  ChevronRight,
  HelpCircle,
  Info,
  LogIn,
  MessageSquare,
  Radio,
  RefreshCcw,
  Settings,
  Shield,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react-native';
import { useBuzzit } from '../../lib/store';
import { LoginModal } from '../LoginModal';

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

  const initials = `${user.firstName?.[0] || 'I'}${user.lastName?.[0] || 'U'}`.toUpperCase();

  const settingsItems = [
    { icon: Shield, label: 'Security & Privacy' },
    { icon: Bell, label: 'Notifications' },
    { icon: HelpCircle, label: 'Help & Support' },
  ];

  return (
    <View style={styles.container}>
      {/* Avatar Header */}
      <View style={styles.profileHeader}>
        <View style={styles.avatarRing}>
          <Text style={styles.avatarInitials}>{initials}</Text>
        </View>
        <Text style={styles.fullName}>
          {user.firstName} {user.lastName}
        </Text>
        <Text style={styles.emailLine}>{user.email} • Pro Member</Text>
        <Pressable style={styles.switchBtn} onPress={() => setLoginOpen(true)}>
          <LogIn size={13} color="#fff" />
          <Text style={styles.switchBtnText}>Switch / Sign In</Text>
        </Pressable>
      </View>

      {/* Native Kotlin Auto Spend Detection Card */}
      <View style={styles.card}>
        <View style={styles.cardHeaderRow}>
          <View style={styles.cardTitleRow}>
            <Radio
              size={16}
              color={smsPermissionGranted || notificationAccessEnabled ? '#22c55e' : '#fff'}
            />
            <Text style={styles.cardTitle}>Auto Round-Up Detection</Text>
          </View>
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

        <Text style={styles.listenerDesc}>
          Enable SMS or Notification Access below for automatic background spend detection.
        </Text>

        {/* Channel 1: SMS Permission */}
        <View style={styles.channelBox}>
          <View style={styles.channelTop}>
            <View style={styles.cardTitleRow}>
              <MessageSquare size={14} color="#fff" />
              <Text style={styles.channelTitle}>1. Bank & UPI SMS</Text>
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

        {/* Channel 2: Notification Listener */}
        <View style={styles.channelBox}>
          <View style={styles.channelTop}>
            <View style={styles.cardTitleRow}>
              <Bell size={14} color="#fff" />
              <Text style={styles.channelTitle}>2. UPI App Notifications</Text>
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
                  {notificationAccessEnabled ? 'Notification Settings' : 'Enable Notification Access'}
                </Text>
              </LinearGradient>
            </Pressable>
            <Pressable style={styles.secondaryAction} onPress={() => void openBuzzitAppInfo()}>
              <Settings size={13} color="#fff" />
              <Text style={styles.secondaryActionText}>App Info</Text>
            </Pressable>
          </View>
          <Text style={styles.restrictedHint}>
            Android 13+ tip: Tap Enable Notification Access first to trigger the Restricted prompt, then tap App Info → ⋮ (top right) → Allow restricted settings. On phones that hide this option for sideloaded APKs, use Log Spend on Home.
          </Text>
        </View>

        {/* Native Listener Diagnostics */}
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
            <Text style={styles.debugEmpty}>
              No SMS or payment notifications processed yet.
            </Text>
          ) : (
            debugLogs.slice(0, 6).map((log, i) => (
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
        <View style={styles.cardTitleRow}>
          <SlidersHorizontal size={16} color="#fff" />
          <Text style={styles.cardTitle}>Round-Up Settings</Text>
        </View>
        <View style={styles.sliderHeader}>
          <Text style={styles.sliderLabel}>Round to nearest</Text>
          <Text style={styles.sliderVal}>₹{roundupNearest}</Text>
        </View>
        <Slider
          minimumValue={10}
          maximumValue={100}
          step={10}
          value={roundupNearest}
          onValueChange={setRoundupNearest}
          minimumTrackTintColor="#d1d5db"
          maximumTrackTintColor="#262626"
          thumbTintColor="#ffffff"
        />
      </View>

      {/* Menu Items */}
      <View style={styles.menuCard}>
        {settingsItems.map((item, idx) => {
          const Icon = item.icon;
          return (
            <Pressable
              key={idx}
              style={[styles.menuRow, idx < settingsItems.length - 1 && styles.menuBorder]}
              onPress={() => showToast(item.label, 'Configured locally on device')}
            >
              <View style={styles.menuLeft}>
                <View style={styles.menuIconBox}>
                  <Icon size={16} color="#808080" />
                </View>
                <Text style={styles.menuLabel}>{item.label}</Text>
              </View>
              <ChevronRight size={16} color="#808080" />
            </Pressable>
          );
        })}
      </View>

      {/* Leadership Info */}
      <View style={styles.leadershipCard}>
        <View style={styles.leadershipHeader}>
          <Info size={12} color="#808080" />
          <Text style={styles.leadershipEyebrow}>BUZZIT LEADERSHIP</Text>
        </View>
        <View style={styles.leaderRow}>
          <Text style={styles.leaderRole}>FOUNDER & CEO</Text>
          <Text style={styles.leaderName}>ANSH GUPTA</Text>
        </View>
        <View style={styles.leaderRow}>
          <Text style={styles.leaderRole}>CTO</Text>
          <Text style={styles.leaderName}>BHAVYA GUPTA</Text>
        </View>
      </View>

      <Text style={styles.footerText}>Buzzit v2.4.0 • Built with ❤️ for wealth seekers</Text>

      <LoginModal visible={loginOpen} onClose={() => setLoginOpen(false)} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: 18, paddingBottom: 24 },
  profileHeader: { alignItems: 'center', paddingVertical: 10, gap: 6 },
  avatarRing: {
    width: 88,
    height: 88,
    borderRadius: 999,
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.08)',
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  avatarInitials: { color: '#fff', fontSize: 28, fontWeight: '900' },
  fullName: { color: '#fff', fontSize: 20, fontWeight: '900' },
  emailLine: { color: '#808080', fontSize: 12, fontWeight: '600' },
  switchBtn: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  switchBtnText: { color: '#fff', fontSize: 11, fontWeight: '800' },
  card: {
    backgroundColor: 'rgba(20,20,20,0.9)',
    borderRadius: 28,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    gap: 12,
  },
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { color: '#fff', fontSize: 14, fontWeight: '800' },
  statusPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  statusActive: { backgroundColor: 'rgba(34,197,94,0.14)' },
  statusOff: { backgroundColor: 'rgba(245,158,11,0.14)' },
  statusText: { fontSize: 9, fontWeight: '900' },
  listenerDesc: { color: '#9ca3af', fontSize: 12, lineHeight: 18 },
  channelBox: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    borderRadius: 18,
    padding: 12,
    gap: 10,
  },
  channelTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  channelTitle: { color: '#fff', fontSize: 12, fontWeight: '800' },
  listenerActions: { flexDirection: 'row', gap: 10 },
  primaryActionWrap: { flex: 1 },
  primaryAction: { height: 40, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  primaryActionText: { color: '#000', fontSize: 10, fontWeight: '900', textTransform: 'uppercase' },
  secondaryAction: {
    paddingHorizontal: 14,
    height: 40,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  secondaryActionText: { color: '#fff', fontSize: 10, fontWeight: '800', textTransform: 'uppercase' },
  restrictedHint: { color: '#9ca3af', fontSize: 10, lineHeight: 15 },
  debugBox: {
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderRadius: 16,
    padding: 12,
    gap: 6,
  },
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
  sliderLabel: { color: '#808080', fontSize: 12, fontWeight: '700' },
  sliderVal: { color: '#fff', fontSize: 14, fontWeight: '900' },
  menuCard: {
    backgroundColor: 'rgba(20,20,20,0.9)',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    overflow: 'hidden',
  },
  menuRow: {
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  menuBorder: { borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)' },
  menuLeft: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  menuIconBox: {
    width: 38,
    height: 38,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: { color: '#fff', fontSize: 14, fontWeight: '700' },
  leadershipCard: {
    backgroundColor: 'rgba(20,20,20,0.7)',
    borderRadius: 28,
    padding: 20,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.12)',
    gap: 10,
  },
  leadershipHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  leadershipEyebrow: { color: '#808080', fontSize: 10, fontWeight: '900', letterSpacing: 2 },
  leaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  leaderRole: { color: '#808080', fontSize: 10, fontWeight: '900', letterSpacing: 1.5 },
  leaderName: { color: '#fff', fontSize: 12, fontWeight: '900' },
  footerText: { color: '#808080', fontSize: 11, textAlign: 'center', paddingVertical: 8 },
});
