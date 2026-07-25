import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { COLORS } from '../src/constants/tokens';

const COMPOSE_OPTIONS = [
  { id: '1', title: 'Send Excuse Note', sub: 'Explain an absence or late arrival' },
  { id: '2', title: 'Early Departure Request', sub: 'Request early pickup for your child' },
  { id: '3', title: 'General Enquiry', sub: 'Send a message to the school' },
];

export default function MessagesScreen() {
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

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.headerTitle}>Messages</Text>
          <Text style={styles.headerSub}>Parent</Text>
        </View>
      </View>
      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionLabel}>COMPOSE</Text>
        <View style={styles.composeCard}>
          {COMPOSE_OPTIONS.map((opt, i) => (
            <TouchableOpacity
              key={opt.id}
              style={[styles.composeRow, i < COMPOSE_OPTIONS.length - 1 && styles.composeRowBorder]}
            >
              <Text style={styles.composeIcon}>{i === 0 ? '✎' : i === 1 ? '→' : '✉'}</Text>
              <View style={styles.composeBody}>
                <Text style={styles.composeTitle}>{opt.title}</Text>
                <Text style={styles.composeSub}>{opt.sub}</Text>
              </View>
              <Text style={styles.composeArrow}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionLabel}>INBOX</Text>
        {loading ? (
          <ActivityIndicator size="large" color={COLORS.green} style={{ marginTop: 30 }} />
        ) : messages.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>✉</Text>
            <Text style={styles.emptyTitle}>No messages yet</Text>
            <Text style={styles.emptySub}>Messages from teachers and the school will appear here.</Text>
          </View>
        ) : (
          <View style={styles.inboxCard}>
            {messages.map((msg, i) => (
              <TouchableOpacity
                key={msg.id}
                style={[styles.msgRow, i < messages.length - 1 && styles.msgRowBorder]}
              >
                <View style={styles.unreadWrap}>
                  {!msg.isRead && <View style={styles.unreadDot} />}
                </View>
                <View style={[styles.iconWrap, { backgroundColor: COLORS.greenLight }]}>
                  <Text style={styles.iconText}>!</Text>
                </View>
                <View style={styles.msgBody}>
                  <View style={styles.msgTopRow}>
                    <Text style={[styles.msgSender, !msg.isRead && styles.msgSenderUnread]} numberOfLines={1}>
                      {msg.sender}
                    </Text>
                    <Text style={styles.msgTime}>{getTimeLabel(msg.time)}</Text>
                  </View>
                  <Text style={styles.msgPreview} numberOfLines={2}>{msg.message}</Text>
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

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.gray },
  header: { backgroundColor: COLORS.dark, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  headerTitle: { fontSize: 20, fontWeight: '700', color: COLORS.white },
  headerSub: { fontSize: 12, color: '#666' },
  body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },
  sectionLabel: { fontSize: 10, fontWeight: '700', color: '#bbb', letterSpacing: 0.6, marginBottom: 8, marginLeft: 4 },
  composeCard: { backgroundColor: COLORS.white, borderRadius: 10, borderWidth: 1, borderColor: COLORS.border, marginBottom: 20, overflow: 'hidden' },
  composeRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  composeRowBorder: { borderBottomWidth: 1, borderBottomColor: COLORS.border },
  composeIcon: { fontSize: 20 },
  composeBody: { flex: 1 },
  composeTitle: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
  composeSub: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  composeArrow: { fontSize: 20, color: '#ccc', fontWeight: '300' },
  inboxCard: { backgroundColor: COLORS.white, borderRadius: 10, borderWidth: 1, borderColor: COLORS.border, marginBottom: 14, overflow: 'hidden' },
  msgRow: { flexDirection: 'row', alignItems: 'center', padding: 12, gap: 10 },
  msgRowBorder: { borderBottomWidth: 1, borderBottomColor: COLORS.border },
  unreadWrap: { width: 8, alignItems: 'center' },
  unreadDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.green },
  iconWrap: { width: 34, height: 34, borderRadius: 8, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  iconText: { fontSize: 14 },
  msgBody: { flex: 1 },
  msgTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 },
  msgSender: { fontSize: 12, fontWeight: '500', color: COLORS.textPrimary, flex: 1 },
  msgSenderUnread: { fontWeight: '700' },
  msgTime: { fontSize: 10, color: '#bbb', marginLeft: 8 },
  msgPreview: { fontSize: 11, color: COLORS.textSecondary, lineHeight: 16 },
  emptyState: { alignItems: 'center', paddingTop: 40, paddingBottom: 20 },
  emptyIcon: { fontSize: 32, color: '#D8D5CC', marginBottom: 10 },
  emptyTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 4 },
  emptySub: { fontSize: 12, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 18 },
});
