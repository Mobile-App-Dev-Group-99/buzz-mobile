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

function getEventStyle(status: string) {
  if (status === 'ARRIVED') return { bg: COLORS.greenLight, color: COLORS.greenDark, icon: '🚶' };
  if (status === 'LATE') return { bg: COLORS.amberLight, color: COLORS.amber, icon: '⏰' };
  return { bg: COLORS.redLight, color: COLORS.red, icon: '❌' };
}

export default function StudentDashboardScreen() {
  const [student, setStudent] = useState<any>(null);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [termSummary, setTermSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const meRes = await attendanceApi.get('/api/student/me');
        setStudent(meRes.data);

        const [attRes, termRes] = await Promise.all([
          attendanceApi.get(`/api/attendance/student/${meRes.data.id}`),
          attendanceApi.get(`/api/attendance/student/${meRes.data.id}/term`),
        ]);
        setAttendance(attRes.data);
        setTermSummary(termRes.data);
      } catch (e) { }
      setLoading(false);
    })();
  }, []);

  const latestEvent = attendance.length > 0 ? attendance[0] : null;
  const attendanceRate = termSummary?.percentage ? `${Math.round(termSummary.percentage)}%` : '—';
  const streak = termSummary?.currentStreak || 0;

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.logoRow}>
            <View style={styles.logoMark}><Text style={styles.logoIcon}>👆</Text></View>
            <Text style={styles.logoText}>BuzzApp</Text>
          </View>
        </View>
        <Text style={styles.greeting}>
          Good morning{student ? `, ${student.firstName}` : ''} 👋
        </Text>
        <Text style={styles.greetingSub}>
          {student ? `${student.className} · Student #${student.id}` : 'Loading...'}
        </Text>
      </View>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        {loading ? (
          <ActivityIndicator size="large" color={COLORS.green} style={{ marginTop: 40 }} />
        ) : (
          <>
            {latestEvent && (
              <View style={styles.scanCard}>
                <View style={[styles.scanIcon, { backgroundColor: getEventStyle(latestEvent.status).bg }]}>
                  <Text style={{ fontSize: 20 }}>{getEventStyle(latestEvent.status).icon}</Text>
                </View>
                <View style={styles.scanBody}>
                  <Text style={styles.scanTitle}>
                    {latestEvent.status === 'ARRIVED' ? 'You arrived at school' :
                     latestEvent.status === 'LATE' ? 'Late arrival' : latestEvent.status}
                  </Text>
                  <Text style={styles.scanSub}>
                    {latestEvent.gate} · {new Date(latestEvent.scannedAt).toLocaleTimeString()}
                  </Text>
                </View>
                <Text style={styles.scanTime}>
                  {new Date(latestEvent.scannedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </View>
            )}

            <View style={styles.statsRow}>
              <View style={styles.statCard}>
                <Text style={styles.statLabel}>ATTENDANCE</Text>
                <Text style={styles.statVal}>{attendanceRate}</Text>
                <Text style={styles.statSub}>This term</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statLabel}>STREAK</Text>
                <Text style={styles.statVal}>{streak}</Text>
                <Text style={styles.statSub}>Days on time</Text>
              </View>
            </View>

            <Text style={styles.sectionLabel}>RECENT ACTIVITY</Text>
            <View style={styles.recentCard}>
              {attendance.slice(0, 5).map((item: any, index: number) => {
                const style = getEventStyle(item.status);
                return (
                  <View
                    key={index}
                    style={[styles.recentRow, index < Math.min(attendance.length, 5) - 1 && styles.recentRowBorder]}
                  >
                    <View style={[styles.recentIcon, { backgroundColor: style.bg }]}>
                      <Text style={{ fontSize: 16 }}>{style.icon}</Text>
                    </View>
                    <View style={styles.recentBody}>
                      <Text style={styles.recentEvent}>
                        {item.status === 'ARRIVED' ? 'Arrived at school' :
                         item.status === 'LATE' ? 'Arrived late' : item.status}
                      </Text>
                      <Text style={styles.recentDate}>{item.gate}</Text>
                    </View>
                    <Text style={styles.recentTime}>
                      {new Date(item.scannedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                  </View>
                );
              })}
              {attendance.length === 0 && (
                <View style={{ alignItems: 'center', padding: 20 }}>
                  <Text style={{ color: COLORS.textSecondary, fontSize: 13 }}>No attendance records yet</Text>
                </View>
              )}
            </View>
          </>
        )}
        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.gray },
  header: { backgroundColor: COLORS.dark, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoMark: { width: 28, height: 28, borderRadius: 8, backgroundColor: COLORS.green, alignItems: 'center', justifyContent: 'center' },
  logoIcon: { fontSize: 14 },
  logoText: { fontSize: 16, fontWeight: '600', color: COLORS.white },
  greeting: { fontSize: 20, fontWeight: '700', color: COLORS.white, marginBottom: 4 },
  greetingSub: { fontSize: 11, color: '#666' },
  body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },
  sectionLabel: { fontSize: 10, fontWeight: '700', color: '#bbb', letterSpacing: 0.6, marginBottom: 8, marginLeft: 4, marginTop: 8 },
  scanCard: { backgroundColor: COLORS.white, borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12, borderWidth: 0.5, borderColor: '#E0DDD5' },
  scanIcon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  scanBody: { flex: 1 },
  scanTitle: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
  scanSub: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  scanTime: { fontSize: 11, color: '#ccc' },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  statCard: { flex: 1, backgroundColor: COLORS.white, borderRadius: 12, padding: 14, borderWidth: 0.5, borderColor: '#E0DDD5' },
  statLabel: { fontSize: 10, color: COLORS.textSecondary, fontWeight: '600', letterSpacing: 0.5, marginBottom: 4 },
  statVal: { fontSize: 26, fontWeight: '700', color: COLORS.textPrimary, letterSpacing: -1 },
  statSub: { fontSize: 11, color: COLORS.textSecondary, marginBottom: 6 },
  recentCard: { backgroundColor: COLORS.white, borderRadius: 14, borderWidth: 0.5, borderColor: '#E0DDD5', overflow: 'hidden', marginBottom: 14 },
  recentRow: { flexDirection: 'row', alignItems: 'center', padding: 12, gap: 10 },
  recentRowBorder: { borderBottomWidth: 0.5, borderBottomColor: '#F7F6F2' },
  recentIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  recentBody: { flex: 1 },
  recentEvent: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary },
  recentDate: { fontSize: 11, color: COLORS.textSecondary, marginTop: 1 },
  recentTime: { fontSize: 11, color: '#bbb' },
});
