import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {
  Bell,
  Eye,
  EyeOff,
  Flame,
  FlaskConical,
  Home,
  Languages,
  PieChart,
  User,
  X,
} from 'lucide-react-native';
import { BuzzitProvider, TabId, useBuzzit } from './src/lib/store';
import { LANGUAGES } from './src/lib/translations';
import { HomeTab } from './src/components/tabs/HomeTab';
import { WealthLabTab } from './src/components/tabs/WealthLabTab';
import { StreaksTab } from './src/components/tabs/StreaksTab';
import { BudgetTab } from './src/components/tabs/BudgetTab';
import { ProfileTab } from './src/components/tabs/ProfileTab';
import { AiAssistantModal } from './src/components/AiAssistantModal';

const BuzzitShell = () => {
  const { activeTab, setActiveTab, setLanguage, streak, t, toast, showToast } = useBuzzit();
  const [langModalOpen, setLangModalOpen] = useState(false);
  const [notifModalOpen, setNotifModalOpen] = useState(false);
  const [hideBalance, setHideBalance] = useState(false);

  const tabTitles: Record<TabId, string> = {
    home: t('home'),
    wealthlab: t('wealthlab'),
    streaks: t('streaks'),
    budget: t('budget'),
    profile: t('profile'),
  };

  const renderTab = () => {
    switch (activeTab) {
      case 'home':
        return <HomeTab hideBalance={hideBalance} />;
      case 'wealthlab':
        return <WealthLabTab />;
      case 'streaks':
        return <StreaksTab />;
      case 'budget':
        return <BudgetTab />;
      case 'profile':
        return <ProfileTab />;
      default:
        return <HomeTab hideBalance={hideBalance} />;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="light" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={['#16368F', '#0B1A42', '#0D1117']}
          locations={[0, 0.42, 1]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={styles.heroBackdrop}
        >
          {/* Floating Pill Header */}
          <View style={styles.pillHeader}>
            <Pressable style={styles.brandPill} onPress={() => setActiveTab('home')}>
              <View style={styles.logoCircle}>
                <Text style={styles.logoText}>BZ</Text>
              </View>
              <Text style={styles.screenPillTitle}>{tabTitles[activeTab]}</Text>
            </Pressable>

            <View style={styles.headerRightRow}>
              <Pressable style={styles.streakPill} onPress={() => setActiveTab('streaks')}>
                <Text style={styles.streakPillText}>{streak.currentStreak}d Streak</Text>
              </Pressable>

              {activeTab === 'home' ? (
                <Pressable
                  style={styles.circleIconBtn}
                  onPress={() => setHideBalance((prev) => !prev)}
                  accessibilityLabel={hideBalance ? 'Show balance' : 'Hide balance'}
                >
                  {hideBalance ? (
                    <EyeOff size={16} color="#fff" />
                  ) : (
                    <Eye size={16} color="#fff" />
                  )}
                </Pressable>
              ) : (
                <Pressable style={styles.circleIconBtn} onPress={() => setLangModalOpen(true)}>
                  <Languages size={16} color="#fff" />
                </Pressable>
              )}

              <Pressable style={styles.circleIconBtn} onPress={() => setNotifModalOpen(true)}>
                <Bell size={16} color="#fff" />
                <View style={styles.notifBadge}>
                  <Text style={styles.notifBadgeText}>2</Text>
                </View>
              </Pressable>
            </View>
          </View>

          {renderTab()}
        </LinearGradient>
      </ScrollView>

      {/* Toast Banner */}
      {toast && (
        <View style={styles.toastBanner}>
          <Text style={styles.toastTitle}>{toast.title}</Text>
          {toast.description ? <Text style={styles.toastDesc}>{toast.description}</Text> : null}
        </View>
      )}

      {/* Floating AI Assistant */}
      <AiAssistantModal />

      {/* Bottom Navigation: Streaks | Wealth Lab | [HOME FAB] | Budget | Profile */}
      <View style={styles.bottomNav}>
        <Pressable style={styles.navItem} onPress={() => setActiveTab('streaks')}>
          <Flame size={20} color={activeTab === 'streaks' ? '#60A5FA' : '#94A3B8'} />
          <Text style={[styles.navLabel, activeTab === 'streaks' && styles.navLabelActive]}>
            {t('streaks')}
          </Text>
        </Pressable>

        <Pressable style={styles.navItem} onPress={() => setActiveTab('wealthlab')}>
          <FlaskConical size={20} color={activeTab === 'wealthlab' ? '#60A5FA' : '#94A3B8'} />
          <Text style={[styles.navLabel, activeTab === 'wealthlab' && styles.navLabelActive]}>
            {t('wealthlab')}
          </Text>
        </Pressable>

        {/* Centered Elevated Home FAB */}
        <View style={styles.centerSlot}>
          <Pressable
            style={styles.centerFabWrap}
            onPress={() => setActiveTab('home')}
            accessibilityLabel={t('home')}
          >
            <View
              style={[
                styles.centerFab,
                activeTab === 'home' ? styles.centerFabActive : styles.centerFabInactive,
              ]}
            >
              <Home size={24} color="#FFFFFF" />
            </View>
          </Pressable>
          <Text style={[styles.navLabel, activeTab === 'home' && styles.navLabelActive]}>
            {t('home')}
          </Text>
        </View>

        <Pressable style={styles.navItem} onPress={() => setActiveTab('budget')}>
          <PieChart size={20} color={activeTab === 'budget' ? '#60A5FA' : '#94A3B8'} />
          <Text style={[styles.navLabel, activeTab === 'budget' && styles.navLabelActive]}>
            {t('budget')}
          </Text>
        </Pressable>

        <Pressable style={styles.navItem} onPress={() => setActiveTab('profile')}>
          <User size={20} color={activeTab === 'profile' ? '#60A5FA' : '#94A3B8'} />
          <Text style={[styles.navLabel, activeTab === 'profile' && styles.navLabelActive]}>
            {t('profile')}
          </Text>
        </Pressable>
      </View>

      {/* Language Picker Modal */}
      <Modal visible={langModalOpen} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Language</Text>
              <Pressable onPress={() => setLangModalOpen(false)}>
                <X size={18} color="#808080" />
              </Pressable>
            </View>
            {LANGUAGES.map((lang) => (
              <Pressable
                key={lang.id}
                style={styles.langRow}
                onPress={() => {
                  setLanguage(lang.id);
                  setLangModalOpen(false);
                  showToast('Language Updated', `App language set to ${lang.label}`);
                }}
              >
                <Text style={styles.langLabel}>{lang.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>

      {/* Notifications Modal */}
      <Modal visible={notifModalOpen} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Notifications</Text>
              <Pressable onPress={() => setNotifModalOpen(false)}>
                <X size={18} color="#808080" />
              </Pressable>
            </View>
            <Pressable
              style={styles.langRow}
              onPress={() => {
                setNotifModalOpen(false);
                setLangModalOpen(true);
              }}
            >
              <Text style={styles.langLabel}>🌐 Change App Language</Text>
            </Pressable>
            <Text style={styles.noNotifs}>NO NEW NOTIFICATIONS</Text>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <BuzzitProvider>
        <BuzzitShell />
      </BuzzitProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#0D1117' },
  scroll: { flex: 1, backgroundColor: '#0D1117' },
  scrollContent: { flexGrow: 1 },
  heroBackdrop: { flex: 1 },
  pillHeader: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    paddingLeft: 6,
    paddingRight: 14,
    paddingVertical: 5,
  },
  logoCircle: {
    width: 28,
    height: 28,
    borderRadius: 999,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: { color: '#FFFFFF', fontSize: 11, fontWeight: '900' },
  screenPillTitle: { color: '#F8FAFC', fontSize: 13, fontWeight: '800' },
  headerRightRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  streakPill: {
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  streakPillText: { color: '#F8FAFC', fontSize: 11, fontWeight: '800' },
  circleIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notifBadge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 18,
    height: 18,
    borderRadius: 999,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  notifBadgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '900' },
  toastBanner: {
    position: 'absolute',
    top: 66,
    left: 16,
    right: 16,
    backgroundColor: '#2563EB',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 12,
    elevation: 12,
  },
  toastTitle: { color: '#FFFFFF', fontSize: 12, fontWeight: '900', textTransform: 'uppercase' },
  toastDesc: { color: 'rgba(255,255,255,0.88)', fontSize: 11, fontWeight: '600', marginTop: 2 },
  bottomNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: 10,
    backgroundColor: 'rgba(22, 27, 34, 0.96)',
    borderTopWidth: 1,
    borderTopColor: '#262D38',
  },
  navItem: { flex: 1, alignItems: 'center', gap: 3, paddingVertical: 4 },
  navLabel: { color: '#94A3B8', fontSize: 10, fontWeight: '700' },
  navLabelActive: { color: '#60A5FA', fontWeight: '900' },
  centerSlot: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  centerFabWrap: { marginTop: -24 },
  centerFab: {
    width: 50,
    height: 50,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#0D1117',
    elevation: 10,
  },
  centerFabActive: {
    backgroundColor: '#2563EB',
  },
  centerFabInactive: {
    backgroundColor: '#1E40AF',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: '#161B22',
    borderRadius: 26,
    padding: 20,
    borderWidth: 1,
    borderColor: '#262D38',
    gap: 8,
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  modalTitle: { color: '#F8FAFC', fontSize: 16, fontWeight: '900', textTransform: 'uppercase' },
  langRow: {
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: '#1C222D',
  },
  langLabel: { color: '#F8FAFC', fontSize: 12, fontWeight: '800' },
  noNotifs: { color: '#94A3B8', fontSize: 11, fontWeight: '800', textAlign: 'center', paddingVertical: 12 },
});
