import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { useTheme } from '../src/context/ThemeContext';

const COMPOSE_OPTIONS = [
  { id: '1', title: 'Send Excuse Note', sub: 'Explain an absence or late arrival' },
  { id: '2', title: 'Early Departure Request', sub: 'Request early pickup for your child' },
  { id: '3', title: 'General Enquiry', sub: 'Send a message to the school' },
];

export default function MessagesScreen() {
  const { colors } = useTheme();
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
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
    })();
  }, []);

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

  const s = styles(colors);

  return (
    <View style={s.root}>
      <View style={s.header}>
        <View style={s.headerTop}>
          <Text style={s.headerTitle}>Messages</Text>
          <Text style={s.headerSub}>Parent</Text>
        </View>
      </View>
      <ScrollView style={s.body} showsVerticalScrollIndicator={false}>
        <Text style={s.sectionLabel}>COMPOSE</Text>
        <View style={s.composeCard}>
          {COMPOSE_OPTIONS.map((opt, i) => (
            <TouchableOpacity
              key={opt.id}
              style={[s.composeRow, i < COMPOSE_OPTIONS.length - 1 && s.composeRowBorder]}
            >
              <Text style={s.composeIcon}>{i === 0 ? '✎' : i === 1 ? '→' : '✉'}</Text>
              <View style={s.composeBody}>
                <Text style={s.composeTitle}>{opt.title}</Text>
                <Text style={s.composeSub}>{opt.sub}</Text>
              </View>
              <Text style={s.composeArrow}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={s.sectionLabel}>INBOX</Text>
        {loading ? (
          <ActivityIndicator size="large" color={colors.green} style={{ marginTop: 30 }} />
        ) : messages.length === 0 ? (
          <View style={s.emptyState}>
            <Text style={s.emptyIcon}>✉</Text>
            <Text style={s.emptyTitle}>No messages yet</Text>
            <Text style={s.emptySub}>Messages from teachers and the school will appear here.</Text>
          </View>
        ) : (
          <View style={s.inboxCard}>
            {messages.map((msg, i) => (
              <TouchableOpacity
                key={msg.id}
                style={[s.msgRow, i < messages.length - 1 && s.msgRowBorder]}
              >
                <View style={s.unreadWrap}>
                  {!msg.isRead && <View style={s.unreadDot} />}
                </View>
                <View style={[s.iconWrap, { backgroundColor: colors.greenLight }]}>
                  <Text style={s.iconText}>!</Text>
                </View>
                <View style={s.msgBody}>
                  <View style={s.msgTopRow}>
                    <Text style={[s.msgSender, !msg.isRead && s.msgSenderUnread]} numberOfLines={1}>
                      {msg.sender}
                    </Text>
                    <Text style={s.msgTime}>{getTimeLabel(msg.time)}</Text>
                  </View>
                  <Text style={s.msgPreview} numberOfLines={2}>{msg.message}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

function styles(colors: any) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    header: { backgroundColor: colors.headerBg, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18 },
    headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
    headerTitle: { fontSize: 20, fontWeight: '700', color: colors.white },
    headerSub: { fontSize: 12, color: colors.textSecondary },
    body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },
    sectionLabel: { fontSize: 10, fontWeight: '700', color: colors.textSecondary, letterSpacing: 0.6, marginBottom: 8, marginLeft: 4 },
    composeCard: { backgroundColor: colors.card, borderRadius: 10, borderWidth: 1, borderColor: colors.border, marginBottom: 20, overflow: 'hidden' },
    composeRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
    composeRowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
    composeIcon: { fontSize: 20 },
    composeBody: { flex: 1 },
    composeTitle: { fontSize: 13, fontWeight: '600', color: colors.textPrimary },
    composeSub: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
    composeArrow: { fontSize: 20, color: colors.textSecondary, fontWeight: '300' },
    inboxCard: { backgroundColor: colors.card, borderRadius: 10, borderWidth: 1, borderColor: colors.border, marginBottom: 14, overflow: 'hidden' },
    msgRow: { flexDirection: 'row', alignItems: 'center', padding: 12, gap: 10 },
    msgRowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
    unreadWrap: { width: 8, alignItems: 'center' },
    unreadDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.green },
    iconWrap: { width: 34, height: 34, borderRadius: 8, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
    iconText: { fontSize: 14 },
    msgBody: { flex: 1 },
    msgTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 },
    msgSender: { fontSize: 12, fontWeight: '500', color: colors.textPrimary, flex: 1 },
    msgSenderUnread: { fontWeight: '700' },
    msgTime: { fontSize: 10, color: colors.textSecondary, marginLeft: 8 },
    msgPreview: { fontSize: 11, color: colors.textSecondary, lineHeight: 16 },
    emptyState: { alignItems: 'center', paddingTop: 40, paddingBottom: 20 },
    emptyIcon: { fontSize: 32, color: colors.border, marginBottom: 10 },
    emptyTitle: { fontSize: 14, fontWeight: '700', color: colors.textPrimary, marginBottom: 4 },
    emptySub: { fontSize: 12, color: colors.textSecondary, textAlign: 'center', lineHeight: 18 },
  });
}
