import { useState, useCallback } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { TabBarAwareScrollView } from '../src/components/TabBarAwareScrollView';
import { notificationApi } from '../src/services/api';
import { useNotifications } from '../src/context/NotificationsContext';
import { useTheme, SPACING, RADIUS, FONT, CATEGORY, BOTTOM_NAV_CLEARANCE, CategoryKey } from '../src/context/ThemeContext';
import { GlassCard, AnimatedIcon, AuroraBackground, ScreenHeader, EmptyState } from '../src/components/UIComponents';

function getCategoryConfig(type: string | null, message: string): { category: CategoryKey; icon: string } {
  const t = type?.toUpperCase() || '';
  if (t === 'ARRIVED' || t === 'PRESENT') return { category: 'positive', icon: 'checkmark-circle-outline' };
  if (t === 'LATE') return { category: 'warning', icon: 'time-outline' };
  if (t === 'DEPARTED') return { category: 'info', icon: 'log-out-outline' };
  if (t === 'ABSENT') return { category: 'negative', icon: 'close-circle-outline' };
  if (t?.startsWith('EXEAT')) return { category: 'info', icon: 'document-text-outline' };
  const msg = message?.toLowerCase() || '';
  if (msg.includes('arriv') || msg.includes('present')) return { category: 'positive', icon: 'checkmark-circle-outline' };
  if (msg.includes('late')) return { category: 'warning', icon: 'time-outline' };
  if (msg.includes('absent')) return { category: 'negative', icon: 'close-circle-outline' };
  if (msg.includes('exeat')) return { category: 'info', icon: 'document-text-outline' };
  if (msg.includes('left') || msg.includes('depart')) return { category: 'info', icon: 'log-out-outline' };
  return { category: 'positive', icon: 'notifications-outline' };
}

export default function NotificationsScreen() {
  const { colors } = useTheme();
  const { recipient, refresh } = useNotifications();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadNotifications = useCallback(async () => {
    if (!recipient) {
      setLoading(false);
      return;
    }
    try {
      const res = await notificationApi.getForRecipient(recipient.role, recipient.recipientId);
      setNotifications(res.data || []);
    } catch (e) {
      console.warn('Failed to load notifications:', e);
    }
    setLoading(false);
    setRefreshing(false);
  }, [recipient]);

  useFocusEffect(
    useCallback(() => {
      loadNotifications();
    }, [loadNotifications])
  );

  async function handleMarkRead(id: number) {
    try {
      await notificationApi.markRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
      refresh();
    } catch (e) {
      console.warn('Failed to mark read:', e);
    }
  }

  async function handleMarkAllRead() {
    if (!recipient) return;
    try {
      await notificationApi.markAllRead(recipient.role, recipient.recipientId);
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      refresh();
    } catch (e) {
      console.warn('Failed:', e);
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
      <AuroraBackground />
      <ScreenHeader
        title="Notifications"
        subtitle={unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
        rightElement={
          unreadCount > 0 ? (
            <TouchableOpacity
              onPress={handleMarkAllRead}
              style={[s.markAllBtn, { backgroundColor: colors.bgInput }]}
            >
              <Text style={[s.markAllText, { color: colors.textSecondary }]}>Mark all read</Text>
            </TouchableOpacity>
          ) : undefined
        }
      />

      <TabBarAwareScrollView
        contentContainerStyle={{ paddingHorizontal: SPACING.xl, paddingBottom: BOTTOM_NAV_CLEARANCE }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadNotifications();
            }}
            tintColor={colors.textSecondary}
            colors={[colors.green]}
          />
        }
      >
        {loading ? (
          <View style={s.loadingWrap}>
            <AnimatedIcon iconName="notifications" category="info" containerSize={48} containerRadius={14} size={24} />
          </View>
        ) : grouped.length === 0 ? (
          <EmptyState icon="notifications-outline" title="No notifications yet" />
        ) : (
          grouped.map((group, gi) => (
            <View key={gi}>
              <Text style={[s.groupLabel, { color: colors.labelMuted }]}>{group.group}</Text>
              <GlassCard noPadding style={{ marginBottom: SPACING.xl }}>
                {group.items.map((item: any, index: number) => {
                  const config = getCategoryConfig(item.type, item.message);
                  const isLast = index >= group.items.length - 1;
                  return (
                    <TouchableOpacity
                      key={item.id || index}
                      style={[s.notifRow, !isLast && { borderBottomWidth: 1, borderBottomColor: colors.divider }]}
                      onPress={() => handleMarkRead(item.id)}
                      activeOpacity={0.7}
                    >
                      {!item.isRead ? (
                        <View style={s.unreadDot}>
                          <View style={[s.unreadDotInner, { backgroundColor: CATEGORY.positive.icon }]} />
                        </View>
                      ) : (
                        <View style={{ width: 8 }} />
                      )}
                      <AnimatedIcon
                        iconName={config.icon}
                        category={config.category}
                        containerSize={36}
                        containerRadius={RADIUS.sm}
                        size={18}
                        showGlow={false}
                        showFloat={false}
                      />
                      <View style={s.notifContent}>
                        <Text style={[s.notifMessage, { color: colors.textPrimary }]}>{item.message || 'Notification'}</Text>
                      </View>
                      <Text style={[s.notifTime, { color: colors.textMuted }]}>
                        {item.sentAt ? new Date(item.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </GlassCard>
            </View>
          ))
        )}
      </TabBarAwareScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  markAllBtn: { paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, borderRadius: RADIUS.md },
  markAllText: { fontSize: FONT.xs, fontWeight: '600' },
  loadingWrap: { alignItems: 'center', paddingTop: 60 },
  groupLabel: { fontSize: FONT.xs, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: SPACING.sm, marginLeft: 4 },
  notifRow: { flexDirection: 'row', alignItems: 'center', padding: SPACING.lg, gap: SPACING.md },
  unreadDot: { width: 8, alignItems: 'center' },
  unreadDotInner: { width: 7, height: 7, borderRadius: 4 },
  notifContent: { flex: 1 },
  notifMessage: { fontSize: FONT.sm, fontWeight: '600', lineHeight: 18 },
  notifTime: { fontSize: FONT.xs, flexShrink: 0 },
});
