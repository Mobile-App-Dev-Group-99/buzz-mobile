import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { safetyApi } from '../src/services/api';

const COLORS = {
  green: '#1D9E75', greenLight: '#E1F5EE', greenDark: '#0F6E56',
  dark: '#1a1a18', amber: '#BA7517', amberLight: '#FAEEDA',
  red: '#A32D2D', redLight: '#FCEBEB', blue: '#185FA5', blueLight: '#E6F1FB',
  gray: '#F7F6F2', white: '#ffffff', textPrimary: '#1a1a18', textSecondary: '#888888',
};

function getIconBg(type: string) {
  const t = type?.toLowerCase() || '';
  if (t.includes('arriv') || t.includes('present')) return COLORS.greenLight;
  if (t.includes('late')) return COLORS.amberLight;
  if (t.includes('absent')) return COLORS.redLight;
  if (t.includes('exeat')) return COLORS.blueLight;
  return COLORS.greenLight;
}

function getIcon(type: string) {
  const t = type?.toLowerCase() || '';
  if (t.includes('arriv') || t.includes('present')) return '🚶';
  if (t.includes('late')) return '⏰';
  if (t.includes('absent')) return '❌';
  if (t.includes('exeat')) return '🚪';
  return '🔔';
}

export default function NotificationsScreen() {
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
      } catch (e) { }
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
    <View style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Notifications</Text>
        <Text style={styles.headerSub}>All alerts</Text>
      </View>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        {loading ? (
          <ActivityIndicator size="large" color={COLORS.green} style={{ marginTop: 40 }} />
        ) : grouped.length === 0 ? (
          <View style={{ alignItems: 'center', paddingTop: 60 }}>
            <Text style={{ fontSize: 40, marginBottom: 10 }}>🔔</Text>
            <Text style={{ fontSize: 14, color: COLORS.textSecondary }}>No notifications yet</Text>
          </View>
        ) : (
          grouped.map((group, gi) => (
            <View key={gi}>
              <View style={styles.groupLabel}>
                <Text style={styles.groupText}>{group.group}</Text>
              </View>
              <View style={styles.groupCard}>
                {group.items.map((item: any, index: number) => {
                  const type = item.type || item.title || '';
                  return (
                    <TouchableOpacity
                      key={item.id || index}
                      style={[styles.notifRow, index < group.items.length - 1 && styles.notifRowBorder]}
                    >
                      <View style={styles.unreadWrap}>
                        {!item.isRead && <View style={styles.unreadDot} />}
                      </View>
                      <View style={[styles.iconWrap, { backgroundColor: getIconBg(type) }]}>
                        <Text style={styles.iconText}>{getIcon(type)}</Text>
                      </View>
                      <View style={styles.notifBody}>
                        <Text style={styles.notifTitle}>{item.title || item.message || 'Notification'}</Text>
                        <Text style={styles.notifSub}>{item.message || item.body || ''}</Text>
                      </View>
                      <Text style={styles.notifTime}>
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

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.gray },
  header: { backgroundColor: COLORS.dark, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  headerTitle: { fontSize: 20, fontWeight: '700', color: COLORS.white },
  headerSub: { fontSize: 12, color: '#666' },
  body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },
  groupLabel: { paddingVertical: 6, paddingHorizontal: 4, marginBottom: 4 },
  groupText: { fontSize: 10, fontWeight: '700', color: '#bbb', textTransform: 'uppercase', letterSpacing: 0.6 },
  groupCard: { backgroundColor: COLORS.white, borderRadius: 14, borderWidth: 0.5, borderColor: '#E0DDD5', marginBottom: 14, overflow: 'hidden' },
  notifRow: { flexDirection: 'row', alignItems: 'center', padding: 12, gap: 10 },
  notifRowBorder: { borderBottomWidth: 0.5, borderBottomColor: '#F7F6F2' },
  unreadWrap: { width: 10, alignItems: 'center' },
  unreadDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.green },
  iconWrap: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  iconText: { fontSize: 16 },
  notifBody: { flex: 1 },
  notifTitle: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary, lineHeight: 18 },
  notifSub: { fontSize: 11, color: COLORS.textSecondary, marginTop: 1, lineHeight: 16 },
  notifTime: { fontSize: 10, color: '#ccc', flexShrink: 0 },
});
