import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { safetyApi } from '../src/services/api';
import { useTheme, ACCENT, SPACING, RADIUS, FONT, shadowStyle, BOTTOM_NAV_CLEARANCE } from '../src/context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

function getIconConfig(type: string | null, message: string) {
  const t = type?.toUpperCase() || '';
  if (t === 'ARRIVED' || t === 'PRESENT') return { bg: ACCENT.green.tint, color: ACCENT.green.color, icon: 'checkmark-circle-outline' as const };
  if (t === 'LATE') return { bg: ACCENT.amber.tint, color: ACCENT.amber.color, icon: 'time-outline' as const };
  if (t === 'DEPARTED') return { bg: ACCENT.blue.tint, color: ACCENT.blue.color, icon: 'log-out-outline' as const };
  if (t === 'ABSENT') return { bg: ACCENT.red.tint, color: ACCENT.red.color, icon: 'close-circle-outline' as const };
  if (t?.startsWith('EXEAT')) return { bg: ACCENT.blue.tint, color: ACCENT.blue.color, icon: 'document-text-outline' as const };
  // Fallback to message content matching
  const msg = message?.toLowerCase() || '';
  if (msg.includes('arriv') || msg.includes('present')) return { bg: ACCENT.green.tint, color: ACCENT.green.color, icon: 'checkmark-circle-outline' as const };
  if (msg.includes('late')) return { bg: ACCENT.amber.tint, color: ACCENT.amber.color, icon: 'time-outline' as const };
  if (msg.includes('absent')) return { bg: ACCENT.red.tint, color: ACCENT.red.color, icon: 'close-circle-outline' as const };
  if (msg.includes('exeat')) return { bg: ACCENT.blue.tint, color: ACCENT.blue.color, icon: 'document-text-outline' as const };
  if (msg.includes('left') || msg.includes('depart')) return { bg: ACCENT.blue.tint, color: ACCENT.blue.color, icon: 'log-out-outline' as const };
  return { bg: ACCENT.green.tint, color: ACCENT.green.color, icon: 'notifications-outline' as const };
}

export default function NotificationsScreen() {
  const { colors } = useTheme();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [parentId, setParentId] = useState<string | null>(null);

  const loadNotifications = useCallback(async () => {
    try {
      const pid = parentId || await SecureStore.getItemAsync('parent_id');
      if (pid) {
        if (!parentId) setParentId(pid);
        const res = await safetyApi.get(`/api/notification/parent/${pid}`);
        setNotifications(res.data || []);
      }
    } catch (e) {
      console.warn('Failed to load notifications:', e);
    }
    setLoading(false);
  }, [parentId]);

  useEffect(() => { loadNotifications(); }, [loadNotifications]);

  async function handleMarkRead(id: number) {
    try {
      await safetyApi.put(`/api/notification/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    } catch (e) {
      console.warn('Failed to mark read:', e);
    }
  }

  function groupNotifications(notifs: any[]) {
    const today: any[] = [];
    const yesterday: any[] = [];
    const earlier: any[] = [];
    const now = new Date();
    const todayStr = now.toDateString();

    notifs.forEach((n: any) => {
      const d = new Date(n.sentAt || Date.now());
      if (d.toDateString() === todayStr) today.push(n);
      else if (d.toDateString() === new Date(now.getTime() - 86400000).toDateString()) yesterday.push(n);
      else earlier.push(n);
    });

    const groups = [];
    if (today.length > 0) groups.push({ group: 'Today', items: today });
    if (yesterday.length > 0) groups.push({ group: 'Yesterday', items: yesterday });
    if (earlier.length > 0) groups.push({ group: 'Earlier', items: earlier });
    return groups;
  }

  const grouped = groupNotifications(notifications);
  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgApp }}>
      <View style={{ paddingHorizontal: SPACING.xl, paddingTop: SPACING.xl, paddingBottom: SPACING.lg }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <Text style={{ fontSize: FONT.title, fontWeight: '700', color: colors.textPrimary, letterSpacing: -0.5 }}>Notifications</Text>
            <Text style={{ fontSize: FONT.sm, color: colors.textSecondary, marginTop: SPACING.xs }}>
              {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
            </Text>
          </View>
          {unreadCount > 0 && (
            <TouchableOpacity
              onPress={async () => {
                try {
                  await safetyApi.put(`/api/notification/parent/${parentId}/read-all`);
                  setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
                } catch (e) { console.warn('Failed:', e); }
              }}
              style={{ paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, borderRadius: RADIUS.md, backgroundColor: colors.bgInput }}
            >
              <Text style={{ fontSize: FONT.xs, fontWeight: '600', color: colors.textSecondary }}>Mark all read</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: SPACING.xl, paddingBottom: BOTTOM_NAV_CLEARANCE }} showsVerticalScrollIndicator={false}>
        {loading ? (
          <ActivityIndicator size="large" color={colors.dark} style={{ marginTop: 40 }} />
        ) : grouped.length === 0 ? (
          <View style={{ alignItems: 'center', paddingTop: 60 }}>
            <View style={{ width: 56, height: 56, borderRadius: RADIUS.xxl, backgroundColor: colors.bgInput, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.md }}>
              <Ionicons name="notifications-off-outline" size={28} color={colors.textMuted} />
            </View>
            <Text style={{ fontSize: FONT.sm, color: colors.textSecondary }}>No notifications yet</Text>
          </View>
        ) : (
          grouped.map((group, gi) => (
            <View key={gi}>
              <Text style={{ fontSize: FONT.xs, fontWeight: '700', color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: SPACING.sm, marginLeft: 4 }}>{group.group}</Text>
              <View style={{ backgroundColor: colors.bgCard, borderRadius: RADIUS.xxl, borderWidth: 1, borderColor: colors.borderCard, marginBottom: SPACING.xl, overflow: 'hidden', ...shadowStyle(colors, 'sm') }}>
                {group.items.map((item: any, index: number) => {
                  const config = getIconConfig(item.type, item.message);
                  const isLast = index >= group.items.length - 1;
                  return (
                    <TouchableOpacity
                      key={item.id || index}
                      style={{ flexDirection: 'row', alignItems: 'center', padding: SPACING.xl, gap: SPACING.md, opacity: item.isRead ? 0.7 : 1 }}
                      onPress={() => handleMarkRead(item.id)}
                      activeOpacity={0.7}
                    >
                      {!item.isRead ? (
                        <View style={{ width: 8, alignItems: 'center' }}>
                          <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: ACCENT.green.color }} />
                        </View>
                      ) : (
                        <View style={{ width: 8 }} />
                      )}
                      <View style={{ width: 36, height: 36, borderRadius: RADIUS.sm, backgroundColor: config.bg, alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Ionicons name={config.icon} size={18} color={config.color} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: FONT.sm, fontWeight: '600', color: colors.textPrimary, lineHeight: 18 }}>{item.message || 'Notification'}</Text>
                      </View>
                      <Text style={{ fontSize: FONT.xs, color: colors.textMuted, flexShrink: 0 }}>
                        {item.sentAt ? new Date(item.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                      </Text>
                      {!isLast && <View style={{ position: 'absolute', bottom: 0, left: 56, right: SPACING.xl, height: 1, backgroundColor: colors.borderCard }} />}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}
