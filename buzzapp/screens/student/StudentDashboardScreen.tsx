import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { attendanceApi } from '../../src/services/api';
import { useTheme } from '../../src/context/ThemeContext';

function getEventStyle(status: string, colors: any) {
  if (status === 'ARRIVED') return { bg: colors.greenLight, color: colors.greenDark, icon: '✓' };
  if (status === 'LATE') return { bg: colors.amberLight, color: colors.amber, icon: '!' };
  return { bg: colors.redLight, color: colors.red, icon: '✗' };
}

export default function StudentDashboardScreen() {
  const { colors } = useTheme();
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
      } catch (e) { console.warn('Failed:', e); }
      setLoading(false);
    })();
  }, []);

  const latestEvent = attendance.length > 0 ? attendance[0] : null;
  const attendanceRate = termSummary?.percentage ? `${Math.round(termSummary.percentage)}%` : '—';
  const streak = termSummary?.currentStreak || 0;

  const s = styles(colors);

  return (
    <View style={s.root}>
      <View style={s.header}>
        <View style={s.headerTop}>
          <View style={s.logoRow}>
            <View style={s.logoMark}><Text style={s.logoIcon}>B</Text></View>
            <Text style={s.logoText}>BuzzApp</Text>
          </View>
        </View>
        <Text style={s.greeting}>
          Good morning{student ? `, ${student.firstName}` : ''}
        </Text>
        <Text style={s.greetingSub}>
          {student ? `${student.className} · Student #${student.id}` : 'Loading...'}
        </Text>
      </View>

      <ScrollView style={s.body} showsVerticalScrollIndicator={false}>
        {loading ? (
          <ActivityIndicator size="large" color={colors.green} style={{ marginTop: 40 }} />
        ) : (
          <>
            {latestEvent && (
              <View style={s.scanCard}>
                <View style={[s.scanIcon, { backgroundColor: getEventStyle(latestEvent.status, colors).bg }]}>
                  <Text style={{ fontSize: 20 }}>{getEventStyle(latestEvent.status, colors).icon}</Text>
                </View>
                <View style={s.scanBody}>
                  <Text style={s.scanTitle}>
                    {latestEvent.status === 'ARRIVED' ? 'You arrived at school' :
                     latestEvent.status === 'LATE' ? 'Late arrival' : latestEvent.status}
                  </Text>
                  <Text style={s.scanSub}>
                    {latestEvent.gate} · {new Date(latestEvent.scannedAt).toLocaleTimeString()}
                  </Text>
                </View>
                <Text style={s.scanTime}>
                  {new Date(latestEvent.scannedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </View>
            )}

            <View style={s.statsRow}>
              <View style={s.statCard}>
                <Text style={s.statLabel}>ATTENDANCE</Text>
                <Text style={s.statVal}>{attendanceRate}</Text>
                <Text style={s.statSub}>This term</Text>
              </View>
              <View style={s.statCard}>
                <Text style={s.statLabel}>STREAK</Text>
                <Text style={s.statVal}>{streak}</Text>
                <Text style={s.statSub}>Days on time</Text>
              </View>
            </View>

            <Text style={s.sectionLabel}>RECENT ACTIVITY</Text>
            <View style={s.recentCard}>
              {attendance.slice(0, 5).map((item: any, index: number) => {
                const style = getEventStyle(item.status, colors);
                return (
                  <View
                    key={index}
                    style={[s.recentRow, index < Math.min(attendance.length, 5) - 1 && s.recentRowBorder]}
                  >
                    <View style={[s.recentIcon, { backgroundColor: style.bg }]}>
                      <Text style={{ fontSize: 16 }}>{style.icon}</Text>
                    </View>
                    <View style={s.recentBody}>
                      <Text style={s.recentEvent}>
                        {item.status === 'ARRIVED' ? 'Arrived at school' :
                         item.status === 'LATE' ? 'Arrived late' : item.status}
                      </Text>
                      <Text style={s.recentDate}>{item.gate}</Text>
                    </View>
                    <Text style={s.recentTime}>
                      {new Date(item.scannedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                  </View>
                );
              })}
              {attendance.length === 0 && (
                <View style={{ alignItems: 'center', padding: 20 }}>
                  <Text style={{ color: colors.textSecondary, fontSize: 13 }}>No attendance records yet</Text>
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

function styles(colors: any) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    header: { backgroundColor: colors.headerBg, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18 },
    headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
    logoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    logoMark: { width: 28, height: 28, borderRadius: 8, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
    logoIcon: { fontSize: 14 },
    logoText: { fontSize: 16, fontWeight: '600', color: colors.white },
    greeting: { fontSize: 20, fontWeight: '700', color: colors.white, marginBottom: 4 },
    greetingSub: { fontSize: 11, color: colors.textSecondary },
    body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },
    sectionLabel: { fontSize: 10, fontWeight: '700', color: colors.textSecondary, letterSpacing: 0.6, marginBottom: 8, marginLeft: 4, marginTop: 8 },
    scanCard: { backgroundColor: colors.card, borderRadius: 10, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12, borderWidth: 1, borderColor: colors.border },
    scanIcon: { width: 38, height: 38, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
    scanBody: { flex: 1 },
    scanTitle: { fontSize: 13, fontWeight: '600', color: colors.textPrimary },
    scanSub: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
    scanTime: { fontSize: 11, color: colors.textSecondary },
    statsRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
    statCard: { flex: 1, backgroundColor: colors.inputBg, borderRadius: 10, padding: 14 },
    statLabel: { fontSize: 10, color: colors.textSecondary, fontWeight: '600', letterSpacing: 0.5, marginBottom: 4 },
    statVal: { fontSize: 26, fontWeight: '700', color: colors.textPrimary, letterSpacing: -1 },
    statSub: { fontSize: 11, color: colors.textSecondary, marginBottom: 6 },
    recentCard: { backgroundColor: colors.card, borderRadius: 10, borderWidth: 1, borderColor: colors.border, overflow: 'hidden', marginBottom: 14 },
    recentRow: { flexDirection: 'row', alignItems: 'center', padding: 12, gap: 10 },
    recentRowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
    recentIcon: { width: 36, height: 36, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
    recentBody: { flex: 1 },
    recentEvent: { fontSize: 12, fontWeight: '600', color: colors.textPrimary },
    recentDate: { fontSize: 11, color: colors.textSecondary, marginTop: 1 },
    recentTime: { fontSize: 11, color: colors.textSecondary },
  });
}
