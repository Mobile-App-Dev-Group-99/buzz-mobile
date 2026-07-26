import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import { attendanceApi } from '../../src/services/api';
import { useTheme, ACCENT, SPACING, RADIUS, FONT, shadowStyle } from '../../src/context/ThemeContext';
import { ScreenHeader } from '../../src/components/UIComponents';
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
    { label: 'Total Students', value: summary?.totalStudents ?? '—', icon: 'people-outline', accent: ACCENT.blue },
    { label: 'On Campus Today', value: summary?.presentToday ?? '—', icon: 'checkmark-circle-outline', accent: ACCENT.green },
    { label: 'Late Arrivals', value: summary?.lateArrivals ?? '—', icon: 'time-outline', accent: ACCENT.orange },
    { label: 'Absent', value: summary?.absent ?? '—', icon: 'close-circle-outline', accent: ACCENT.red },
    { label: 'On Exeat', value: summary?.onExeat ?? '—', icon: 'walk-outline', accent: ACCENT.purple },
  ];

  return (
    <View style={[styles.root, { backgroundColor: colors.bgApp }]}>
      <ScreenHeader title="Reports" subtitle="Attendance overview" />
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {loading ? (
          <ActivityIndicator size="large" color={colors.green} style={{ marginTop: 60 }} />
        ) : (
          reportItems.map(item => (
            <View
              key={item.label}
              style={[styles.row, { backgroundColor: colors.bgCard, borderColor: colors.borderCard }, shadowStyle(colors, 'sm')]}
            >
              <View style={[styles.iconWrap, { backgroundColor: item.accent.tint }]}>
                <Ionicons name={item.icon as any} size={20} color={item.accent.color} />
              </View>
              <View style={styles.info}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>{item.label}</Text>
                <Text style={[styles.value, { color: colors.textPrimary }]}>{item.value}</Text>
              </View>
            </View>
          ))
        )}
        <View style={{ height: BOTTOM_NAV_CLEARANCE }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { padding: SPACING.lg },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    padding: SPACING.lg,
    borderRadius: RADIUS.xxl,
    borderWidth: 1,
    marginBottom: SPACING.md,
  },
  iconWrap: { width: 44, height: 44, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1 },
  label: { fontSize: FONT.sm, fontWeight: '500' },
  value: { fontSize: FONT.xxl, fontWeight: '700', marginTop: 2 },
});
