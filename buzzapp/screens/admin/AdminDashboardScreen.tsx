import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import { TabBarAwareScrollView } from '../../src/components/TabBarAwareScrollView';
import * as SecureStore from 'expo-secure-store';
import { attendanceApi } from '../../src/services/api';
import { useTheme, SPACING, FONT, CATEGORY, BOTTOM_NAV_CLEARANCE } from '../../src/context/ThemeContext';
import { StatTile, GlassCard, AnimatedIcon, AuroraBackground, CategoryBadge } from '../../src/components/UIComponents';

export default function AdminDashboardScreen() {
  const { colors, reducedMotion } = useTheme();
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
    { label: 'On Campus', value: present, icon: 'checkmark-circle-outline', category: 'positive' as const },
    { label: 'Late', value: late, icon: 'time-outline', category: 'warning' as const },
    { label: 'Absent', value: absent, icon: 'close-circle-outline', category: 'negative' as const },
    { label: 'On Exeat', value: onExeat, icon: 'walk-outline', category: 'info' as const },
  ];

  function getFeedCategory(status: string) {
    if (status === 'ARRIVED') return { category: 'positive' as const, label: 'Arrived', icon: 'arrow-down-circle-outline' };
    if (status === 'LATE') return { category: 'warning' as const, label: 'Late', icon: 'time-outline' };
    if (status === 'DEPARTED') return { category: 'info' as const, label: 'Departed', icon: 'arrow-up-circle-outline' };
    return { category: 'negative' as const, label: status, icon: 'alert-circle-outline' };
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.bgApp }]}>
      <AuroraBackground />

      <View style={[styles.header, { backgroundColor: colors.bgScreenSurface }]}>
        <View style={styles.headerTop}>
          <View>
            <Text style={[styles.greeting, { color: colors.textSecondary }]}>Welcome back,</Text>
            <Text style={[styles.title, { color: colors.textPrimary }]}>{username}</Text>
          </View>
          <CategoryBadge category="positive" label="LIVE" />
        </View>
      </View>

      <TabBarAwareScrollView style={styles.body} contentContainerStyle={{ paddingBottom: BOTTOM_NAV_CLEARANCE }}>
        {loading ? (
          <ActivityIndicator size="large" color={colors.green} style={{ marginTop: 60 }} />
        ) : (
          <>
            <View style={styles.statsGrid}>
              {stats.map((stat, i) => (
                <View key={stat.label} style={styles.statWrap}>
                  <StatTile
                    label={stat.label}
                    value={stat.value}
                    iconName={stat.icon}
                    category={stat.category}
                    staggerIndex={i}
                  />
                </View>
              ))}
            </View>

            {liveFeed.length > 0 && (
              <>
                <Text style={[styles.sectionLabel, { color: colors.labelMuted }]}>Live Activity</Text>
                <GlassCard noPadding>
                  {liveFeed.map((item: any, index: number) => {
                    const feed = getFeedCategory(item.status);
                    const isLast = index >= liveFeed.length - 1;
                    return (
                      <View
                        key={item.id || index}
                        style={[styles.feedRow, !isLast && { borderBottomWidth: 1, borderBottomColor: colors.divider }]}
                      >
                        <AnimatedIcon
                          iconName={feed.icon}
                          category={feed.category}
                          containerSize={36}
                          containerRadius={10}
                          size={18}
                          staggerIndex={index}
                          showGlow={false}
                          showFloat={false}
                        />
                        <View style={styles.feedInfo}>
                          <Text style={[styles.feedName, { color: colors.textPrimary }]} numberOfLines={1}>
                            {item.studentName || 'Unknown'}
                          </Text>
                          <Text style={[styles.feedMeta, { color: colors.textSecondary }]}>
                            {item.gate || 'Gate'}
                            {item.scannedAt ? `  ${new Date(item.scannedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ''}
                          </Text>
                        </View>
                        <CategoryBadge category={feed.category} label={feed.label} size="sm" />
                      </View>
                    );
                  })}
                </GlassCard>
              </>
            )}
          </>
        )}
      </TabBarAwareScrollView>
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
  greeting: { fontSize: FONT.greeting, fontWeight: '500', marginBottom: 2 },
  title: { fontSize: FONT.xxl, fontWeight: '800', letterSpacing: -0.5 },
  body: { flex: 1, paddingHorizontal: SPACING.lg, paddingTop: SPACING.lg },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  statWrap: { flex: 1, minWidth: '46%' },
  sectionLabel: {
    fontSize: FONT.cardLabel,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: SPACING.md,
    marginLeft: SPACING.xs,
  },
  feedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    padding: SPACING.lg,
  },
  feedInfo: { flex: 1 },
  feedName: { fontSize: FONT.sm, fontWeight: '600' },
  feedMeta: { fontSize: FONT.xs, marginTop: 2 },
});
