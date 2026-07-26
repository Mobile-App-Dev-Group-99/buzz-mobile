import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { safetyApi } from '../src/services/api';
import { useTheme, ACCENT, SPACING, RADIUS, FONT, shadowStyle, BOTTOM_NAV_CLEARANCE } from '../src/context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

function getIconConfig(type: string) {
  const t = type?.toLowerCase() || '';
  if (t.includes('arriv') || t.includes('present')) return { bg: ACCENT.green.tint, color: ACCENT.green.color, icon: 'checkmark-circle-outline' as const };
  if (t.includes('late')) return { bg: ACCENT.amber.tint, color: ACCENT.amber.color, icon: 'time-outline' as const };
  if (t.includes('absent')) return { bg: ACCENT.red.tint, color: ACCENT.red.color, icon: 'close-circle-outline' as const };
  if (t.includes('exeat')) return { bg: ACCENT.blue.tint, color: ACCENT.blue.color, icon: 'document-text-outline' as const };
  return { bg: ACCENT.green.tint, color: ACCENT.green.color, icon: 'notifications-outline' as const };
}

export default function NotificationsScreen() {
  const { colors } = useTheme();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const parentId = await SecureStore.getItemAsync('parent_id');
        if (parentId) {
          const res = await safetyApi.get(`/api/notification/parent/${parentId}`);
          setNotifications(res.data || []);
        }
      } catch (e) {
        console.warn('Failed to load notifications:', e);
      }
      setLoading(false);
    })();
  }, []);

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

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgApp }}>
      <View style={{ paddingHorizontal: SPACING.xl, paddingTop: SPACING.xl, paddingBottom: SPACING.lg }}>
        <Text style={{ fontSize: FONT.title, fontWeight: '700', color: colors.textPrimary, letterSpacing: -0.5 }}>Notifications</Text>
        <Text style={{ fontSize: FONT.sm, color: colors.textSecondary, marginTop: SPACING.xs }}>All alerts</Text>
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
                  const type = item.type || item.title || '';
                  const config = getIconConfig(type);
                  const isLast = index >= group.items.length - 1;
                  return (
                    <TouchableOpacity
                      key={item.id || index}
                      style={{ flexDirection: 'row', alignItems: 'center', padding: SPACING.xl, gap: SPACING.md }}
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
                        <Text style={{ fontSize: FONT.sm, fontWeight: '600', color: colors.textPrimary, lineHeight: 18 }}>{item.title || item.message || 'Notification'}</Text>
                        <Text style={{ fontSize: FONT.xs, color: colors.textSecondary, marginTop: 2, lineHeight: 16 }}>{item.message || item.body || ''}</Text>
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
