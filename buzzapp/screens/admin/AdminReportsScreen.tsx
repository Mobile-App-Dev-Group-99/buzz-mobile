import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ActivityIndicator, TouchableOpacity, Alert, Linking } from 'react-native';
import { attendanceApi, reportEndpoints, buildReportUrl } from '../../src/services/api';
import { useTheme, SPACING, RADIUS, FONT, CATEGORY } from '../../src/context/ThemeContext';
import { ScreenHeader, GlassCard, AnimatedIcon, AuroraBackground } from '../../src/components/UIComponents';
import { TabBarAwareScrollView } from '../../src/components/TabBarAwareScrollView';
import { BOTTOM_NAV_CLEARANCE } from '../../src/context/ThemeContext';

export default function AdminReportsScreen() {
  const { colors } = useTheme();
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState<string | null>(null);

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

  const exportItems = [
    { key: 'attendance', label: 'Attendance Report (30 days)', sub: 'Daily attendance rate CSV', endpoint: reportEndpoints.attendance, icon: 'calendar-outline', category: 'info' as const },
    { key: 'students', label: 'Student Attendance', sub: 'Per-student term summary CSV', endpoint: reportEndpoints.students, icon: 'people-outline', category: 'positive' as const },
    { key: 'exeats', label: 'Exeat Report', sub: 'All exeat requests CSV', endpoint: reportEndpoints.exeats, icon: 'walk-outline', category: 'warning' as const },
  ];

  async function handleDownload(item: (typeof exportItems)[number]) {
    setDownloading(item.key);
    try {
      const url = await buildReportUrl(item.endpoint);
      if (!url) {
        Alert.alert('Error', 'You are not signed in. Please log out and back in.');
        return;
      }
      const supported = await Linking.canOpenURL(url);
      if (!supported) {
        Alert.alert('Error', 'Could not open the report download link on this device');
        return;
      }
      await Linking.openURL(url);
    } catch (e) {
      console.warn('Download failed:', e);
      Alert.alert('Error', 'Could not download the report. Please try again.');
    } finally {
      setDownloading(null);
    }
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.bgApp }]}>
      <AuroraBackground />
      <ScreenHeader title="Reports" subtitle="Attendance overview" />
      <TabBarAwareScrollView contentContainerStyle={styles.body}>
        <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Today at a glance</Text>
        {loading ? (
          <ActivityIndicator size="large" color={colors.green} style={{ marginTop: 20 }} />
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

        <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Download reports</Text>
        {exportItems.map((item, index) => (
          <GlassCard key={item.key} style={styles.row}>
            <TouchableOpacity style={styles.rowInner} onPress={() => handleDownload(item)} disabled={!!downloading}>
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
                <Text style={[styles.sub, { color: colors.textMuted }]}>{item.sub}</Text>
              </View>
              {downloading === item.key ? (
                <ActivityIndicator size="small" color={colors.green} />
              ) : (
                <Text style={{ fontSize: FONT.xs, fontWeight: '700', color: CATEGORY.positive.icon, textTransform: 'uppercase', letterSpacing: 0.5 }}>Download</Text>
              )}
            </TouchableOpacity>
          </GlassCard>
        ))}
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
  sub: { fontSize: FONT.xs, marginTop: 2 },
  value: { fontSize: FONT.xxl, fontWeight: '700', marginTop: 2 },
  sectionLabel: {
    fontSize: FONT.xs,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
    marginLeft: SPACING.xs,
  },
});
