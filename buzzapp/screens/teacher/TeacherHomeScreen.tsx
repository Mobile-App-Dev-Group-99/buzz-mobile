import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { attendanceApi } from '../../src/services/api';

const COLORS = {
  green: '#1D9E75', greenLight: '#E1F5EE', greenDark: '#0F6E56',
  dark: '#1a1a18', amber: '#BA7517', amberLight: '#FAEEDA',
  red: '#A32D2D', redLight: '#FCEBEB', gray: '#F7F6F2',
  white: '#ffffff', textPrimary: '#1a1a18', textSecondary: '#888888',
};

type StudentStatus = 'present' | 'late' | 'absent';

function getStatusStyle(status: StudentStatus) {
  if (status === 'present') return { bg: COLORS.greenLight, text: COLORS.greenDark, label: 'Present' };
  if (status === 'late') return { bg: COLORS.amberLight, text: COLORS.amber, label: 'Late' };
  return { bg: COLORS.redLight, text: COLORS.red, label: 'Absent' };
}

export default function TeacherHomeScreen() {
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState('');

  useEffect(() => {
    (async () => {
      const name = await SecureStore.getItemAsync('user_username');
      setUsername(name || 'Teacher');
      try {
        const res = await attendanceApi.get('/api/attendance/summary/today');
        setSummary(res.data);
      } catch (e) { }
      setLoading(false);
    })();
  }, []);

  const present = summary?.presentToday || 0;
  const late = summary?.lateArrivals || 0;
  const absent = summary?.absent || 0;
  const total = present + late + absent;

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.logoRow}>
            <View style={styles.logoMark}><Text style={styles.logoIcon}>👆</Text></View>
            <Text style={styles.logoText}>BuzzApp</Text>
          </View>
          <View style={styles.liveBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        </View>
        <Text style={styles.className}>Today's Attendance</Text>
        <Text style={styles.classDate}>{username}</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statVal}>{loading ? '—' : present}</Text>
            <Text style={styles.statLabel}>Present</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={[styles.statVal, { color: COLORS.amber }]}>{loading ? '—' : late}</Text>
            <Text style={styles.statLabel}>Late</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={[styles.statVal, { color: '#E24B4A' }]}>{loading ? '—' : absent}</Text>
            <Text style={styles.statLabel}>Absent</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statVal}>{loading ? '—' : total}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        {loading ? (
          <ActivityIndicator size="large" color={COLORS.green} style={{ marginTop: 40 }} />
        ) : !summary ? (
          <View style={{ alignItems: 'center', paddingTop: 60 }}>
            <Text style={{ fontSize: 40, marginBottom: 10 }}>📋</Text>
            <Text style={{ fontSize: 14, color: COLORS.textSecondary }}>No attendance data today</Text>
          </View>
        ) : (
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Today's Summary</Text>
            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryVal}>{present}</Text>
                <Text style={styles.summaryLabel}>Present</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryVal, { color: COLORS.amber }]}>{late}</Text>
                <Text style={styles.summaryLabel}>Late</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryVal, { color: COLORS.red }]}>{absent}</Text>
                <Text style={styles.summaryLabel}>Absent</Text>
              </View>
            </View>
            {total > 0 && (
              <Text style={styles.summaryRate}>
                {Math.round(((present + late) / total) * 100)}% attendance rate today
              </Text>
            )}
          </View>
        )}
        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.gray },
  header: { backgroundColor: COLORS.dark, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoMark: { width: 28, height: 28, borderRadius: 8, backgroundColor: COLORS.green, alignItems: 'center', justifyContent: 'center' },
  logoIcon: { fontSize: 14 },
  logoText: { fontSize: 16, fontWeight: '600', color: COLORS.white },
  liveBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(29,158,117,0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.green },
  liveText: { fontSize: 10, fontWeight: '700', color: COLORS.green, letterSpacing: 1 },
  className: { fontSize: 18, fontWeight: '700', color: COLORS.white, marginBottom: 2 },
  classDate: { fontSize: 12, color: '#666', marginBottom: 14 },
  statsRow: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: 12 },
  statItem: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: 20, fontWeight: '700', color: COLORS.white },
  statLabel: { fontSize: 10, color: '#666', marginTop: 2 },
  statDivider: { width: 0.5, backgroundColor: 'rgba(255,255,255,0.1)' },
  body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },
  summaryCard: { backgroundColor: COLORS.white, borderRadius: 14, padding: 18, borderWidth: 0.5, borderColor: '#E0DDD5' },
  summaryTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 14 },
  summaryRow: { flexDirection: 'row', gap: 12, marginBottom: 14 },
  summaryItem: { flex: 1, alignItems: 'center', backgroundColor: COLORS.gray, borderRadius: 10, padding: 12 },
  summaryVal: { fontSize: 24, fontWeight: '700', color: COLORS.greenDark },
  summaryLabel: { fontSize: 11, color: COLORS.textSecondary, marginTop: 4 },
  summaryRate: { fontSize: 13, fontWeight: '600', color: COLORS.greenDark, textAlign: 'center' },
});
