import React, { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Bot, Brain, Send, Sparkles, X } from 'lucide-react-native';
import { askBuzzitAssistant } from '../lib/ai';

interface Message {
  text: string;
  isUser: boolean;
}

export const AiAssistantModal = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { text: "👋 Hi! I'm Buzzit AI. Ask me anything about micro-investing!", isUser: false },
  ]);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || isTyping) return;
    setMessages((prev) => [...prev, { text: trimmed, isUser: true }]);
    setInput('');
    setIsTyping(true);

    const answer = await askBuzzitAssistant(trimmed);
    setMessages((prev) => [...prev, { text: answer, isUser: false }]);
    setIsTyping(false);
  };

  return (
    <>
      <Pressable style={styles.fab} onPress={() => setIsOpen(true)}>
        <Bot size={28} color="#000" />
      </Pressable>

      <Modal visible={isOpen} transparent animationType="slide">
        <KeyboardAvoidingView
          style={styles.backdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.sheet}>
            <View style={styles.header}>
              <View style={styles.headerTitleRow}>
                <Brain size={16} color="#000" />
                <Text style={styles.headerTitle}>BUZZIT AI</Text>
              </View>
              <Pressable style={styles.closeBtn} onPress={() => setIsOpen(false)}>
                <X size={18} color="#000" />
              </Pressable>
            </View>

            <ScrollView
              ref={scrollRef}
              style={styles.messagesScroll}
              contentContainerStyle={styles.messagesContent}
              onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
            >
              {messages.map((m, i) => (
                <View key={i} style={[styles.msgRow, m.isUser ? styles.msgRight : styles.msgLeft]}>
                  <View style={[styles.bubble, m.isUser ? styles.userBubble : styles.botBubble]}>
                    <Text style={[styles.msgText, m.isUser ? styles.userText : styles.botText]}>
                      {m.text}
                    </Text>
                  </View>
                </View>
              ))}
              {isTyping && (
                <View style={[styles.msgRow, styles.msgLeft]}>
                  <View style={[styles.bubble, styles.botBubble]}>
                    <Sparkles size={14} color="#fff" />
                  </View>
                </View>
              )}
            </ScrollView>

            <View style={styles.inputRow}>
              <TextInput
                placeholder="TYPE A MESSAGE..."
                placeholderTextColor="rgba(255,255,255,0.35)"
                value={input}
                onChangeText={setInput}
                onSubmitEditing={handleSend}
                style={styles.input}
              />
              <Pressable style={styles.sendBtn} onPress={handleSend}>
                <Send size={16} color="#000" />
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    bottom: 96,
    right: 18,
    width: 58,
    height: 58,
    borderRadius: 999,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 10,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
    padding: 16,
  },
  sheet: {
    height: '72%',
    backgroundColor: '#121212',
    borderRadius: 32,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
  },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerTitle: { color: '#000', fontSize: 12, fontWeight: '900', letterSpacing: 2.5 },
  closeBtn: { padding: 4 },
  messagesScroll: { flex: 1 },
  messagesContent: { padding: 16, gap: 12 },
  msgRow: { flexDirection: 'row' },
  msgRight: { justifyContent: 'flex-end' },
  msgLeft: { justifyContent: 'flex-start' },
  bubble: { maxWidth: '84%', padding: 14, borderRadius: 22 },
  userBubble: { backgroundColor: '#fff', borderTopRightRadius: 4 },
  botBubble: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderTopLeftRadius: 4,
  },
  msgText: { fontSize: 12, lineHeight: 18, fontWeight: '700' },
  userText: { color: '#000' },
  botText: { color: 'rgba(255,255,255,0.88)' },
  inputRow: {
    flexDirection: 'row',
    gap: 10,
    padding: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  input: {
    flex: 1,
    height: 46,
    borderRadius: 999,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 18,
    color: '#fff',
    fontSize: 11,
    fontWeight: '800',
  },
  sendBtn: {
    width: 46,
    height: 46,
    borderRadius: 999,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
