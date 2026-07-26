import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { useTheme, ACCENT, SPACING, RADIUS, FONT, shadowStyle, BOTTOM_NAV_CLEARANCE } from '../src/context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

const COMPOSE_OPTIONS = [
  { id: '1', title: 'Send Excuse Note', sub: 'Explain an absence or late arrival', icon: 'document-text-outline' as const, color: ACCENT.green },
  { id: '2', title: 'Early Departure Request', sub: 'Request early pickup for your child', icon: 'arrow-forward-circle-outline' as const, color: ACCENT.orange },
  { id: '3', title: 'General Enquiry', sub: 'Send a message to the school', icon: 'mail-outline' as const, color: ACCENT.blue },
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

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgApp }}>
      <View style={{ paddingHorizontal: SPACING.xl, paddingTop: SPACING.xl, paddingBottom: SPACING.lg }}>
        <Text style={{ fontSize: FONT.title, fontWeight: '700', color: colors.textPrimary, letterSpacing: -0.5 }}>Messages</Text>
        <Text style={{ fontSize: FONT.sm, color: colors.textSecondary, marginTop: SPACING.xs }}>Parent</Text>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: SPACING.xl, paddingBottom: BOTTOM_NAV_CLEARANCE }} showsVerticalScrollIndicator={false}>
        <Text style={{ fontSize: FONT.xs, fontWeight: '700', color: colors.textSecondary, letterSpacing: 0.6, marginBottom: SPACING.sm, marginLeft: 4 }}>COMPOSE</Text>
        <View style={{ backgroundColor: colors.bgCard, borderRadius: RADIUS.xxl, borderWidth: 1, borderColor: colors.borderCard, marginBottom: SPACING.xl, overflow: 'hidden', ...shadowStyle(colors, 'sm') }}>
          {COMPOSE_OPTIONS.map((opt, i) => {
            const isLast = i >= COMPOSE_OPTIONS.length - 1;
            return (
              <View key={opt.id}>
                <TouchableOpacity
                  style={{ flexDirection: 'row', alignItems: 'center', padding: SPACING.xl, gap: SPACING.md }}
                >
                  <View style={{ width: 36, height: 36, borderRadius: RADIUS.sm, backgroundColor: opt.color.tint, alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name={opt.icon} size={18} color={opt.color.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: FONT.sm, fontWeight: '600', color: colors.textPrimary }}>{opt.title}</Text>
                    <Text style={{ fontSize: FONT.xs, color: colors.textSecondary, marginTop: 2 }}>{opt.sub}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
                </TouchableOpacity>
                {!isLast && <View style={{ height: 1, backgroundColor: colors.borderCard, marginLeft: 68 }} />}
              </View>
            );
          })}
        </View>

        <Text style={{ fontSize: FONT.xs, fontWeight: '700', color: colors.textSecondary, letterSpacing: 0.6, marginBottom: SPACING.sm, marginLeft: 4 }}>INBOX</Text>
        {loading ? (
          <ActivityIndicator size="large" color={colors.dark} style={{ marginTop: 30 }} />
        ) : messages.length === 0 ? (
          <View style={{ alignItems: 'center', paddingTop: 40, paddingBottom: 20 }}>
            <View style={{ width: 56, height: 56, borderRadius: RADIUS.xxl, backgroundColor: colors.bgInput, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.md }}>
              <Ionicons name="mail-open-outline" size={28} color={colors.textMuted} />
            </View>
            <Text style={{ fontSize: FONT.md, fontWeight: '700', color: colors.textPrimary, marginBottom: SPACING.xs }}>No messages yet</Text>
            <Text style={{ fontSize: FONT.sm, color: colors.textSecondary, textAlign: 'center', lineHeight: 18 }}>Messages from teachers and the school will appear here.</Text>
          </View>
        ) : (
          <View style={{ backgroundColor: colors.bgCard, borderRadius: RADIUS.xxl, borderWidth: 1, borderColor: colors.borderCard, marginBottom: SPACING.xl, overflow: 'hidden', ...shadowStyle(colors, 'sm') }}>
            {messages.map((msg, i) => {
              const isLast = i >= messages.length - 1;
              return (
                <TouchableOpacity
                  key={msg.id}
                  style={{ flexDirection: 'row', alignItems: 'center', padding: SPACING.xl, gap: SPACING.md }}
                >
                  {!msg.isRead ? (
                    <View style={{ width: 8, alignItems: 'center' }}>
                      <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: ACCENT.green.color }} />
                    </View>
                  ) : (
                    <View style={{ width: 8 }} />
                  )}
                  <View style={{ width: 36, height: 36, borderRadius: RADIUS.sm, backgroundColor: ACCENT.blue.tint, alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Ionicons name="chatbubble-outline" size={16} color={ACCENT.blue.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
                      <Text style={{ fontSize: FONT.sm, fontWeight: !msg.isRead ? '700' : '500', color: colors.textPrimary, flex: 1 }} numberOfLines={1}>
                        {msg.sender}
                      </Text>
                      <Text style={{ fontSize: FONT.xs, color: colors.textMuted, marginLeft: SPACING.sm }}>{getTimeLabel(msg.time)}</Text>
                    </View>
                    <Text style={{ fontSize: FONT.xs, color: colors.textSecondary, lineHeight: 16 }} numberOfLines={2}>{msg.message}</Text>
                  </View>
                  {!isLast && <View style={{ position: 'absolute', bottom: 0, left: 56, right: SPACING.xl, height: 1, backgroundColor: colors.borderCard }} />}
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
