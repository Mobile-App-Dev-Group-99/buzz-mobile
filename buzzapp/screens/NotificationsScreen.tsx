import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { safetyApi } from '../src/services/api';
import { useTheme } from '../src/context/ThemeContext';

function getIconBg(type: string, colors: any) {
  const t = type?.toLowerCase() || '';
  if (t.includes('arriv') || t.includes('present')) return colors.greenLight;
  if (t.includes('late')) return colors.amberLight;
  if (t.includes('absent')) return colors.redLight;
  if (t.includes('exeat')) return colors.blueLight;
  return colors.greenLight;
}

function getIcon(type: string) {
  const t = type?.toLowerCase() || '';
  if (t.includes('arriv') || t.includes('present')) return '✓';
  if (t.includes('late')) return '!';
  if (t.includes('absent')) return '✗';
  if (t.includes('exeat')) return '-';
  return '-';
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

  const s = styles(colors);

  return (
    <View style={s.root}>
      <View style={s.header}>
        <Text style={s.headerTitle}>Notifications</Text>
        <Text style={s.headerSub}>All alerts</Text>
      </View>

      <ScrollView style={s.body} showsVerticalScrollIndicator={false}>
        {loading ? (
          <ActivityIndicator size="large" color={colors.green} style={{ marginTop: 40 }} />
        ) : grouped.length === 0 ? (
          <View style={{ alignItems: 'center', paddingTop: 60 }}>
            <Text style={{ fontSize: 14, color: colors.textSecondary }}>No notifications yet</Text>
          </View>
        ) : (
          grouped.map((group, gi) => (
            <View key={gi}>
              <View style={s.groupLabel}>
                <Text style={s.groupText}>{group.group}</Text>
              </View>
              <View style={s.groupCard}>
                {group.items.map((item: any, index: number) => {
                  const type = item.type || item.title || '';
                  return (
                    <TouchableOpacity
                      key={item.id || index}
                      style={[s.notifRow, index < group.items.length - 1 && s.notifRowBorder]}
                    >
                      <View style={s.unreadWrap}>
                        {!item.isRead && <View style={s.unreadDot} />}
                      </View>
                      <View style={[s.iconWrap, { backgroundColor: getIconBg(type, colors) }]}>
                        <Text style={s.iconText}>{getIcon(type)}</Text>
                      </View>
                      <View style={s.notifBody}>
                        <Text style={s.notifTitle}>{item.title || item.message || 'Notification'}</Text>
                        <Text style={s.notifSub}>{item.message || item.body || ''}</Text>
                      </View>
                      <Text style={s.notifTime}>
                        {item.sentAt ? new Date(item.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          ))
        )}
        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

function styles(colors: any) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    header: { backgroundColor: colors.headerBg, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
    headerTitle: { fontSize: 20, fontWeight: '700', color: colors.white },
    headerSub: { fontSize: 12, color: colors.textSecondary },
    body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },
    groupLabel: { paddingVertical: 6, paddingHorizontal: 4, marginBottom: 4 },
    groupText: { fontSize: 10, fontWeight: '700', color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.6 },
    groupCard: { backgroundColor: colors.card, borderRadius: 10, borderWidth: 1, borderColor: colors.border, marginBottom: 14, overflow: 'hidden' },
    notifRow: { flexDirection: 'row', alignItems: 'center', padding: 12, gap: 10 },
    notifRowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
    unreadWrap: { width: 10, alignItems: 'center' },
    unreadDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.green },
    iconWrap: { width: 34, height: 34, borderRadius: 8, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
    iconText: { fontSize: 16 },
    notifBody: { flex: 1 },
    notifTitle: { fontSize: 12, fontWeight: '600', color: colors.textPrimary, lineHeight: 18 },
    notifSub: { fontSize: 11, color: colors.textSecondary, marginTop: 1, lineHeight: 16 },
    notifTime: { fontSize: 10, color: colors.textSecondary, flexShrink: 0 },
  });
}
