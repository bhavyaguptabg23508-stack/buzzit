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
  Flame,
  Home,
  Languages,
  TrendingUp,
  UserCircle,
  Wallet,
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
  const { activeTab, setActiveTab, setLanguage, t, toast, showToast } = useBuzzit();
  const [langModalOpen, setLangModalOpen] = useState(false);
  const [notifModalOpen, setNotifModalOpen] = useState(false);

  const tabs: { id: TabId; label: string; Icon: React.ComponentType<{ size?: number; color?: string }> }[] = [
    { id: 'home', label: t('home'), Icon: Home },
    { id: 'wealthlab', label: t('wealthlab'), Icon: TrendingUp },
    { id: 'streaks', label: t('streaks'), Icon: Flame },
    { id: 'budget', label: t('budget'), Icon: Wallet },
    { id: 'profile', label: t('profile'), Icon: UserCircle },
  ];

  const renderTab = () => {
    switch (activeTab) {
      case 'home':
        return <HomeTab />;
      case 'wealthlab':
        return <WealthLabTab />;
      case 'streaks':
        return <StreaksTab />;
      case 'budget':
        return <BudgetTab />;
      case 'profile':
        return <ProfileTab />;
      default:
        return <HomeTab />;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="light" />

      {/* Header */}
      <View style={styles.header}>
        <Pressable style={styles.brandRow} onPress={() => setActiveTab('home')}>
          <LinearGradient colors={['#e5e7eb', '#9ca3af']} style={styles.logoBadge}>
            <Text style={styles.logoText}>BZ</Text>
          </LinearGradient>
          <Text style={styles.brandName}>BUZZIT</Text>
        </Pressable>

        <View style={styles.headerActions}>
          <Pressable style={styles.headerIconBtn} onPress={() => setLangModalOpen(true)}>
            <Languages size={20} color="#a1a1a1" />
          </Pressable>
          <Pressable style={styles.headerIconBtn} onPress={() => setNotifModalOpen(true)}>
            <Bell size={20} color="#a1a1a1" />
            <View style={styles.notifBadge}>
              <Text style={styles.notifBadgeText}>2</Text>
            </View>
          </Pressable>
        </View>
      </View>

      {/* Main Content */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {renderTab()}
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

      {/* Bottom Tab Navigation */}
      <View style={styles.bottomNav}>
        {tabs.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <Pressable key={id} style={styles.navItem} onPress={() => setActiveTab(id)}>
              {isActive ? (
                <LinearGradient colors={['#e5e7eb', '#9ca3af']} style={styles.navIconActive}>
                  <Icon size={19} color="#000" />
                </LinearGradient>
              ) : (
                <View style={styles.navIconInactive}>
                  <Icon size={19} color="#808080" />
                </View>
              )}
              <Text style={[styles.navLabel, isActive && styles.navLabelActive]} numberOfLines={1}>
                {label}
              </Text>
            </Pressable>
          );
        })}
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
  safeArea: { flex: 1, backgroundColor: '#0d0d0d' },
  header: {
    paddingHorizontal: 22,
    paddingTop: 10,
    paddingBottom: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  logoBadge: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: { color: '#000', fontSize: 16, fontWeight: '900' },
  brandName: { color: '#fff', fontSize: 22, fontWeight: '900', letterSpacing: -0.5 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  headerIconBtn: { position: 'relative', padding: 4 },
  notifBadge: {
    position: 'absolute',
    top: -2,
    right: -3,
    minWidth: 15,
    height: 15,
    borderRadius: 999,
    backgroundColor: '#d1d5db',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifBadgeText: { color: '#000', fontSize: 8, fontWeight: '900' },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 24 },
  toastBanner: {
    position: 'absolute',
    top: 72,
    left: 20,
    right: 20,
    backgroundColor: '#f3f4f6',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 12,
    elevation: 12,
  },
  toastTitle: { color: '#000', fontSize: 12, fontWeight: '900', textTransform: 'uppercase' },
  toastDesc: { color: 'rgba(0,0,0,0.75)', fontSize: 11, fontWeight: '600', marginTop: 2 },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingTop: 10,
    paddingBottom: 12,
    backgroundColor: 'rgba(13,13,13,0.96)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  navItem: { alignItems: 'center', gap: 5, flex: 1 },
  navIconActive: { padding: 10, borderRadius: 16 },
  navIconInactive: { padding: 10, borderRadius: 16 },
  navLabel: { color: '#808080', fontSize: 8, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1 },
  navLabelActive: { color: '#fff' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: '#141414',
    borderRadius: 26,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    gap: 8,
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  modalTitle: { color: '#fff', fontSize: 16, fontWeight: '900', textTransform: 'uppercase' },
  langRow: {
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  langLabel: { color: '#fff', fontSize: 12, fontWeight: '800' },
  noNotifs: { color: '#808080', fontSize: 11, fontWeight: '800', textAlign: 'center', paddingVertical: 16 },
});
