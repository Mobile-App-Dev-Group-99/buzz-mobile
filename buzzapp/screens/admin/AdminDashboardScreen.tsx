import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import { attendanceApi } from '../../src/services/api';
import { useTheme, ACCENT, SPACING, RADIUS, FONT, shadowStyle } from '../../src/context/ThemeContext';
import { StatCard, ScreenHeader } from '../../src/components/UIComponents';
import { BOTTOM_NAV_CLEARANCE } from '../../src/context/ThemeContext';

export default function AdminDashboardScreen() {
  const { colors } = useTheme();
  const [summary, setSummary] = useState<any>(null);
  const [liveFeed, setLiveFeed] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState('');

  useEffect(() => {
    (async () => {
      const name = await SecureStore.getItemAsync('user_username');
      setUsername(name || 'Admin');
      try {
        const [summaryRes, liveRes] = await Promise.all([
          attendanceApi.get('/api/attendance/summary/today'),
          attendanceApi.get('/api/attendance/live'),
        ]);
        setSummary(summaryRes.data);
        setLiveFeed(Array.isArray(liveRes.data) ? liveRes.data.slice(0, 5) : []);
      } catch (e) { console.warn('Failed:', e); }
      setLoading(false);
    })();
  }, []);

  const present = summary?.presentToday || 0;
  const late = summary?.lateArrivals || 0;
  const absent = summary?.absent || 0;
  const onExeat = summary?.onExeat || 0;

  const stats = [
    { label: 'On Campus', value: present, icon: 'checkmark-circle-outline' as const, accent: ACCENT.green.color },
    { label: 'Late', value: late, icon: 'time-outline' as const, accent: ACCENT.orange.color },
    { label: 'Absent', value: absent, icon: 'close-circle-outline' as const, accent: ACCENT.red.color },
    { label: 'On Exeat', value: onExeat, icon: 'walk-outline' as const, accent: ACCENT.blue.color },
  ];

  function getFeedStyle(status: string) {
    if (status === 'ARRIVED') return { bg: ACCENT.green.tint, color: ACCENT.green.color, icon: 'arrow-down-circle-outline' as const, label: 'Arrived' };
    if (status === 'LATE') return { bg: ACCENT.orange.tint, color: ACCENT.orange.color, icon: 'time-outline' as const, label: 'Late' };
    if (status === 'DEPARTED') return { bg: ACCENT.blue.tint, color: ACCENT.blue.color, icon: 'arrow-up-circle-outline' as const, label: 'Departed' };
    return { bg: ACCENT.red.tint, color: ACCENT.red.color, icon: 'alert-circle-outline' as const, label: status };
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.bgApp }]}>
      <View style={[styles.header, { backgroundColor: colors.bgHeader }]}>
        <View style={styles.headerTop}>
          <View>
            <Text style={[styles.greeting, { color: colors.textSecondary }]}>Welcome back,</Text>
            <Text style={[styles.title, { color: colors.textInverse }]}>{username}</Text>
          </View>
          <View style={[styles.liveBadge, { backgroundColor: ACCENT.green.tint }]}>
            <View style={[styles.liveDot, { backgroundColor: ACCENT.green.color }]} />
            <Text style={[styles.liveText, { color: ACCENT.green.color }]}>LIVE</Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        {loading ? (
          <ActivityIndicator size="large" color={colors.green} style={{ marginTop: 60 }} />
        ) : (
          <>
            <View style={styles.statsGrid}>
              {stats.map(stat => (
                <View key={stat.label} style={styles.statWrap}>
                  <StatCard
                    label={stat.label}
                    value={stat.value}
                    icon={stat.icon}
                    accentColor={stat.accent}
                  />
                </View>
              ))}
            </View>

            {liveFeed.length > 0 && (
              <>
                <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Live Activity</Text>
                <View style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.borderCard }, shadowStyle(colors, 'sm')]}>
                  {liveFeed.map((item: any, index: number) => {
                    const feedStyle = getFeedStyle(item.status);
                    return (
                      <View
                        key={item.id || index}
                        style={[styles.feedRow, index < liveFeed.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.borderCard }]}
                      >
                        <View style={[styles.feedIconBadge, { backgroundColor: feedStyle.bg }]}>
                          <Ionicons name={feedStyle.icon} size={18} color={feedStyle.color} />
                        </View>
                        <View style={styles.feedInfo}>
                          <Text style={[styles.feedName, { color: colors.textPrimary }]} numberOfLines={1}>
                            {item.studentName || 'Unknown'}
                          </Text>
                          <Text style={[styles.feedMeta, { color: colors.textSecondary }]}>
                            {item.gate || 'Gate'}
                            {item.scannedAt ? `  ${new Date(item.scannedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ''}
                          </Text>
                        </View>
                        <View style={[styles.statusBadge, { backgroundColor: feedStyle.bg }]}>
                          <Text style={[styles.statusText, { color: feedStyle.color }]}>{feedStyle.label}</Text>
                        </View>
                      </View>
                    );
                  })}
                </View>
              </>
            )}
          </>
        )}
        <View style={{ height: BOTTOM_NAV_CLEARANCE }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    paddingTop: 56,
    paddingBottom: SPACING.xl,
    paddingHorizontal: SPACING.xl,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: { fontSize: FONT.sm, marginBottom: SPACING.xs },
  title: { fontSize: FONT.xxl, fontWeight: '700', letterSpacing: -0.5 },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.pill,
  },
  liveDot: { width: 7, height: 7, borderRadius: 4 },
  liveText: { fontSize: 10, fontWeight: '700', letterSpacing: 0.8 },
  body: { flex: 1, paddingHorizontal: SPACING.lg, paddingTop: SPACING.lg },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  statWrap: { flex: 1, minWidth: '46%' },
  sectionLabel: {
    fontSize: FONT.xs,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: SPACING.md,
    marginLeft: SPACING.xs,
  },
  card: {
    borderRadius: RADIUS.xxl,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: SPACING.lg,
  },
  feedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    padding: SPACING.lg,
  },
  feedIconBadge: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedInfo: { flex: 1 },
  feedName: { fontSize: FONT.sm, fontWeight: '600' },
  feedMeta: { fontSize: FONT.xs, marginTop: 2 },
  statusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.pill,
  },
  statusText: { fontSize: 10, fontWeight: '600' },
});
