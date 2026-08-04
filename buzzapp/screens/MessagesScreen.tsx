import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Alert, TextInput, Modal, ActivityIndicator } from 'react-native';
import { TabBarAwareScrollView } from '../src/components/TabBarAwareScrollView';
import * as SecureStore from 'expo-secure-store';
import { useTheme, SPACING, RADIUS, FONT, CATEGORY, BOTTOM_NAV_CLEARANCE } from '../src/context/ThemeContext';
import { GlassCard, AnimatedIcon, AuroraBackground, ScreenHeader, SectionHeader, EmptyState, PrimaryButton } from '../src/components/UIComponents';

const COMPOSE_OPTIONS = [
  { id: '1', title: 'Send Excuse Note', sub: 'Explain an absence or late arrival', icon: 'document-text-outline', category: 'positive' as const },
  { id: '2', title: 'Early Departure Request', sub: 'Request early pickup for your child', icon: 'arrow-forward', category: 'warning' as const },
  { id: '3', title: 'General Enquiry', sub: 'Send a message to the school', icon: 'mail-outline', category: 'info' as const },
];

export default function MessagesScreen() {
  const { colors } = useTheme();
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState<any | null>(null);
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [composeType, setComposeType] = useState('');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetchMessages();
  }, []);

  async function fetchMessages() {
    setLoading(true);
    try {
      const parentId = await SecureStore.getItemAsync('parent_id');
      if (parentId) {
        const { safetyApi } = await import('../src/services/api');
        const res = await safetyApi.get(`/api/notification/parent/${parentId}`);
        const data = Array.isArray(res.data) ? res.data : [];
        setMessages(data.map((n: any) => ({
          id: String(n.id || Math.random()),
          sender: n.title || n.type || 'School',
          message: n.message || n.body || '',
          time: n.sentAt || n.createdAt || '',
          isRead: n.isRead || false,
        })));
      }
    } catch (e) {}
    setLoading(false);
  }

  function getTimeLabel(dateStr: string) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffDays = Math.floor(diffMs / 86400000);
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  }

  function handleComposePress(opt: typeof COMPOSE_OPTIONS[number]) {
    setComposeType(opt.title);
    setComposeSubject('');
    setComposeBody('');
    setShowComposeModal(true);
  }

  async function handleSend() {
    if (!composeBody.trim()) {
      Alert.alert('Empty Message', 'Please enter a message before sending.');
      return;
    }
    setSending(true);
    try {
      const parentId = await SecureStore.getItemAsync('parent_id');
      const { safetyApi } = await import('../src/services/api');
      await safetyApi.post('/api/notification/send', {
        parentId,
        title: composeType,
        subject: composeSubject.trim() || composeType,
        message: composeBody.trim(),
      });
      setShowComposeModal(false);
      Alert.alert('Sent', 'Your message has been sent to the school.');
    } catch (e: any) {
      Alert.alert('Failed', e?.response?.data?.message || 'Unable to send message. Please try again.');
    } finally {
      setSending(false);
    }
  }

  function handleInboxPress(msg: any) {
    setSelectedMessage(msg);
    if (!msg.isRead) {
      setMessages(prev => prev.map(m => m.id === msg.id ? { ...m, isRead: true } : m));
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgApp }}>
      <AuroraBackground />
      <ScreenHeader title="Messages" subtitle="Parent" />

      <TabBarAwareScrollView contentContainerStyle={{ paddingHorizontal: SPACING.xl, paddingBottom: BOTTOM_NAV_CLEARANCE }}>
        <SectionHeader title="Compose" />
        <GlassCard noPadding style={{ marginBottom: SPACING.xl }}>
          {COMPOSE_OPTIONS.map((opt, i) => {
            const isLast = i >= COMPOSE_OPTIONS.length - 1;
            return (
              <TouchableOpacity
                key={opt.id}
                style={[s.composeRow, !isLast && { borderBottomWidth: 1, borderBottomColor: colors.divider }]}
                onPress={() => handleComposePress(opt)}
                activeOpacity={0.7}
              >
                <AnimatedIcon
                  iconName={opt.icon}
                  category={opt.category}
                  containerSize={36}
                  containerRadius={RADIUS.sm}
                  size={18}
                  showGlow={false}
                  showFloat={false}
                />
                <View style={s.composeContent}>
                  <Text style={[s.composeTitle, { color: colors.textPrimary }]}>{opt.title}</Text>
                  <Text style={[s.composeSub, { color: colors.textSecondary }]}>{opt.sub}</Text>
                </View>
                <AnimatedIcon iconName="chevron-forward" category="info" containerSize={24} containerRadius={6} size={12} showGlow={false} showFloat={false} />
              </TouchableOpacity>
            );
          })}
        </GlassCard>

        <SectionHeader title="Inbox" />
        {loading ? (
          <View style={s.loadingWrap}>
            <AnimatedIcon iconName="chatbubbles" category="info" containerSize={48} containerRadius={14} size={24} />
          </View>
        ) : messages.length === 0 ? (
          <EmptyState icon="mail-open-outline" title="No messages yet" subtitle="Messages from teachers and the school will appear here." />
        ) : (
          <GlassCard noPadding style={{ marginBottom: SPACING.xl }}>
            {messages.map((msg, i) => {
              const isLast = i >= messages.length - 1;
              return (
                <TouchableOpacity
                  key={msg.id}
                  style={[s.msgRow, !isLast && { borderBottomWidth: 1, borderBottomColor: colors.divider }]}
                  onPress={() => handleInboxPress(msg)}
                  activeOpacity={0.7}
                >
                  {!msg.isRead ? (
                    <View style={s.unreadDot}>
                      <View style={[s.unreadDotInner, { backgroundColor: CATEGORY.positive.icon }]} />
                    </View>
                  ) : (
                    <View style={{ width: 8 }} />
                  )}
                  <AnimatedIcon
                    iconName="chatbubbles-outline"
                    category="info"
                    containerSize={36}
                    containerRadius={RADIUS.sm}
                    size={16}
                    showGlow={false}
                    showFloat={false}
                  />
                  <View style={s.msgContent}>
                    <View style={s.msgHeader}>
                      <Text style={[s.msgSender, { color: colors.textPrimary, fontWeight: !msg.isRead ? '700' : '500' }]} numberOfLines={1}>
                        {msg.sender}
                      </Text>
                      <Text style={[s.msgTime, { color: colors.textMuted }]}>{getTimeLabel(msg.time)}</Text>
                    </View>
                    <Text style={[s.msgText, { color: colors.textSecondary }]} numberOfLines={2}>{msg.message}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </GlassCard>
        )}
      </TabBarAwareScrollView>

      {/* Compose Modal */}
      <Modal visible={showComposeModal} transparent animationType="fade">
        <View style={[s.modalOverlay, { backgroundColor: colors.overlay || 'rgba(0,0,0,0.4)' }]}>
          <GlassCard style={s.modalCard}>
            <Text style={[s.modalTitle, { color: colors.textPrimary }]}>{composeType}</Text>
            <Text style={[s.modalSub, { color: colors.textSecondary }]}>Your message will be sent to the school administration.</Text>

            <Text style={[s.inputLabel, { color: colors.textSecondary }]}>Subject (optional)</Text>
            <TextInput
              style={[s.input, { backgroundColor: colors.bgInput, color: colors.textPrimary, borderColor: colors.borderCard }]}
              value={composeSubject}
              onChangeText={setComposeSubject}
              placeholder="e.g. Absence on Monday"
              placeholderTextColor={colors.textMuted}
            />

            <Text style={[s.inputLabel, { color: colors.textSecondary }]}>Message *</Text>
            <TextInput
              style={[s.input, s.textArea, { backgroundColor: colors.bgInput, color: colors.textPrimary, borderColor: colors.borderCard }]}
              value={composeBody}
              onChangeText={setComposeBody}
              placeholder="Type your message here..."
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />

            <View style={s.modalBtns}>
              <TouchableOpacity
                style={[s.modalCancel, { backgroundColor: colors.bgInput }]}
                onPress={() => setShowComposeModal(false)}
              >
                <Text style={[s.modalCancelText, { color: colors.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[s.modalSend, { backgroundColor: CATEGORY.positive.icon, opacity: sending || !composeBody.trim() ? 0.5 : 1 }]}
                onPress={handleSend}
                disabled={sending || !composeBody.trim()}
              >
                {sending ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={s.modalSendText}>Send</Text>
                )}
              </TouchableOpacity>
            </View>
          </GlassCard>
        </View>
      </Modal>

      {/* Message Detail Modal */}
      <Modal visible={!!selectedMessage} transparent animationType="fade">
        <View style={[s.modalOverlay, { backgroundColor: colors.overlay || 'rgba(0,0,0,0.4)' }]}>
          <GlassCard style={s.modalCard}>
            {selectedMessage && (
              <>
                <View style={s.detailHeader}>
                  <AnimatedIcon iconName="chatbubbles" category="info" containerSize={36} containerRadius={RADIUS.sm} size={18} showGlow={false} showFloat={false} />
                  <View style={{ flex: 1 }}>
                    <Text style={[s.modalTitle, { color: colors.textPrimary }]}>{selectedMessage.sender}</Text>
                    <Text style={[s.modalSub, { color: colors.textMuted }]}>{getTimeLabel(selectedMessage.time) || 'Unknown date'}</Text>
                  </View>
                </View>
                <Text style={[s.detailBody, { color: colors.textPrimary }]}>{selectedMessage.message}</Text>
                <TouchableOpacity
                  style={[s.modalCancel, { backgroundColor: colors.bgInput, marginTop: SPACING.lg }]}
                  onPress={() => setSelectedMessage(null)}
                >
                  <Text style={[s.modalCancelText, { color: colors.textSecondary }]}>Close</Text>
                </TouchableOpacity>
              </>
            )}
          </GlassCard>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  composeRow: { flexDirection: 'row', alignItems: 'center', padding: SPACING.lg, gap: SPACING.md },
  composeContent: { flex: 1 },
  composeTitle: { fontSize: FONT.sm, fontWeight: '600' },
  composeSub: { fontSize: FONT.xs, marginTop: 2 },
  loadingWrap: { alignItems: 'center', paddingTop: 40 },
  msgRow: { flexDirection: 'row', alignItems: 'center', padding: SPACING.lg, gap: SPACING.md },
  unreadDot: { width: 8, alignItems: 'center' },
  unreadDotInner: { width: 7, height: 7, borderRadius: 4 },
  msgContent: { flex: 1 },
  msgHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 },
  msgSender: { fontSize: FONT.sm, flex: 1 },
  msgTime: { fontSize: FONT.xs, marginLeft: SPACING.sm },
  msgText: { fontSize: FONT.xs, lineHeight: 16 },
  modalOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 },
  modalCard: { width: '100%', padding: SPACING.xxl },
  modalTitle: { fontSize: FONT.lg, fontWeight: '700', marginBottom: SPACING.xs },
  modalSub: { fontSize: FONT.sm, marginBottom: SPACING.xl },
  inputLabel: { fontSize: FONT.xs, fontWeight: '600', marginBottom: SPACING.xs },
  input: { borderWidth: 1, borderRadius: RADIUS.md, padding: SPACING.md, fontSize: FONT.sm, marginBottom: SPACING.md },
  textArea: { height: 100, paddingTop: SPACING.md },
  modalBtns: { flexDirection: 'row', gap: SPACING.md, marginTop: SPACING.md },
  modalCancel: { flex: 1, borderRadius: RADIUS.md, height: 48, alignItems: 'center', justifyContent: 'center' },
  modalCancelText: { fontSize: FONT.sm, fontWeight: '600' },
  modalSend: { flex: 1, borderRadius: RADIUS.md, height: 48, alignItems: 'center', justifyContent: 'center' },
  modalSendText: { fontSize: FONT.sm, fontWeight: '600', color: '#FFFFFF' },
  detailHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, marginBottom: SPACING.lg },
  detailBody: { fontSize: FONT.md, lineHeight: 22 },
});
