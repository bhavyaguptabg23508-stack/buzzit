import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowRight, Lock, LogIn, Smartphone, X } from 'lucide-react-native';
import { useBuzzit } from '../lib/store';

export const LoginModal = ({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) => {
  const { loginWithEmail } = useBuzzit();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  const handleSubmit = () => {
    if (!email.trim() || !password.trim()) return;
    loginWithEmail(email.trim());
    setEmail('');
    setPassword('');
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Pressable style={styles.closeIcon} onPress={onClose}>
            <X size={18} color="#808080" />
          </Pressable>

          <View style={styles.brandWrap}>
            <LinearGradient colors={['#e5e7eb', '#9ca3af']} style={styles.logoBadge}>
              <Text style={styles.logoText}>BZ</Text>
            </LinearGradient>
            <Text style={styles.brandName}>BUZZIT</Text>
            <Text style={styles.brandSub}>WEALTH BUILDING SIMPLIFIED</Text>
          </View>

          <View style={styles.titleRow}>
            <LogIn size={18} color="#fff" />
            <Text style={styles.title}>{isRegistering ? 'JOIN US' : 'SIGN IN'}</Text>
          </View>

          <Text style={styles.label}>EMAIL ADDRESS</Text>
          <View style={styles.inputWrap}>
            <Smartphone size={16} color="#808080" />
            <TextInput
              placeholder="investor@buzzit.ai"
              placeholderTextColor="#666"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
              style={styles.input}
            />
          </View>

          <Text style={styles.label}>SECURITY PASSWORD</Text>
          <View style={styles.inputWrap}>
            <Lock size={16} color="#808080" />
            <TextInput
              placeholder="••••••••"
              placeholderTextColor="#666"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              style={styles.input}
            />
          </View>

          <Pressable onPress={handleSubmit} style={styles.submitWrap}>
            <LinearGradient colors={['#e5e7eb', '#9ca3af']} style={styles.submitBtn}>
              <Text style={styles.submitText}>
                {isRegistering ? 'REGISTER NOW' : 'CONTINUE'}
              </Text>
              <ArrowRight size={16} color="#000" />
            </LinearGradient>
          </Pressable>

          <Pressable onPress={() => setIsRegistering(!isRegistering)}>
            <Text style={styles.toggleText}>
              {isRegistering
                ? 'ALREADY HAVE AN ACCOUNT? SIGN IN'
                : 'NEW TO BUZZIT? CREATE ACCOUNT'}
            </Text>
          </Pressable>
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
    backgroundColor: '#121212',
    borderRadius: 34,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    gap: 12,
  },
  closeIcon: { position: 'absolute', top: 18, right: 18, padding: 6 },
  brandWrap: { alignItems: 'center', gap: 4, marginBottom: 4 },
  logoBadge: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  logoText: { color: '#000', fontSize: 20, fontWeight: '900' },
  brandName: { color: '#fff', fontSize: 24, fontWeight: '900', letterSpacing: 1 },
  brandSub: { color: '#808080', fontSize: 9, fontWeight: '800', letterSpacing: 1.8 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  title: { color: '#fff', fontSize: 16, fontWeight: '900' },
  label: { color: '#808080', fontSize: 9, fontWeight: '900', letterSpacing: 1.5, marginTop: 4 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 14,
    height: 48,
    paddingHorizontal: 14,
  },
  input: { flex: 1, color: '#fff', fontSize: 14 },
  submitWrap: { marginTop: 6 },
  submitBtn: {
    height: 48,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  submitText: { color: '#000', fontSize: 12, fontWeight: '900', letterSpacing: 1.4 },
  toggleText: {
    color: '#808080',
    fontSize: 10,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: 6,
  },
});
