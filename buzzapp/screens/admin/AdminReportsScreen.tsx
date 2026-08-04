import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import { attendanceApi } from '../../src/services/api';
import { useTheme, SPACING, RADIUS, FONT } from '../../src/context/ThemeContext';
import { ScreenHeader, GlassCard, AnimatedIcon, AuroraBackground } from '../../src/components/UIComponents';
import { TabBarAwareScrollView } from '../../src/components/TabBarAwareScrollView';
import { BOTTOM_NAV_CLEARANCE } from '../../src/context/ThemeContext';

export default function AdminReportsScreen() {
  const { colors } = useTheme();
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await attendanceApi.get('/api/attendance/summary/today');
        setSummary(res.data);
      } catch (e) { console.warn('Failed:', e); }
      setLoading(false);
    })();
  }, []);

  const reportItems = [
    { label: 'Total Students', value: summary?.totalStudents ?? '—', icon: 'people-outline', category: 'info' as const },
    { label: 'On Campus Today', value: summary?.presentToday ?? '—', icon: 'checkmark-circle-outline', category: 'positive' as const },
    { label: 'Late Arrivals', value: summary?.lateArrivals ?? '—', icon: 'time-outline', category: 'warning' as const },
    { label: 'Absent', value: summary?.absent ?? '—', icon: 'close-circle-outline', category: 'negative' as const },
    { label: 'On Exeat', value: summary?.onExeat ?? '—', icon: 'walk-outline', category: 'info' as const },
  ];

  return (
    <View style={[styles.root, { backgroundColor: colors.bgApp }]}>
      <AuroraBackground />
      <ScreenHeader title="Reports" subtitle="Attendance overview" />
      <TabBarAwareScrollView contentContainerStyle={styles.body}>
        {loading ? (
          <ActivityIndicator size="large" color={colors.green} style={{ marginTop: 60 }} />
        ) : (
          reportItems.map((item, index) => (
            <GlassCard key={item.label} style={styles.row}>
              <View style={styles.rowInner}>
                <AnimatedIcon
                  iconName={item.icon}
                  category={item.category}
                  staggerIndex={index}
                  containerSize={44}
                  containerRadius={RADIUS.md}
                  size={20}
                />
                <View style={styles.info}>
                  <Text style={[styles.label, { color: colors.textSecondary }]}>{item.label}</Text>
                  <Text style={[styles.value, { color: colors.textPrimary }]}>{item.value}</Text>
                </View>
              </View>
            </GlassCard>
          ))
        )}
        <View style={{ height: BOTTOM_NAV_CLEARANCE }} />
      </TabBarAwareScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { padding: SPACING.lg },
  row: {
    marginBottom: SPACING.md,
  },
  rowInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  info: { flex: 1 },
  label: { fontSize: FONT.sm, fontWeight: '500' },
  value: { fontSize: FONT.xxl, fontWeight: '700', marginTop: 2 },
});
