import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { attendanceApi } from '../../src/services/api';
import { useTheme, ACCENT, SPACING, RADIUS, FONT, shadowStyle, BOTTOM_NAV_CLEARANCE } from '../../src/context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

function getEventConfig(status: string, colors: any) {
  if (status === 'ARRIVED') return { bg: ACCENT.green.tint, color: ACCENT.green.color, icon: 'checkmark-circle-outline' as const, label: 'Arrived' };
  if (status === 'LATE') return { bg: ACCENT.amber.tint, color: ACCENT.amber.color, icon: 'time-outline' as const, label: 'Late' };
  return { bg: ACCENT.red.tint, color: ACCENT.red.color, icon: 'close-circle-outline' as const, label: status };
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

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgApp }}>
      <View style={{ backgroundColor: colors.dark, paddingHorizontal: SPACING.xl, paddingTop: SPACING.xl, paddingBottom: SPACING.xxl }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.xl }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: SPACING.sm }}>
            <View style={{ width: 32, height: 32, borderRadius: RADIUS.sm, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: FONT.sm, fontWeight: '800', color: colors.dark }}>B</Text>
            </View>
            <Text style={{ fontSize: FONT.md, fontWeight: '600', color: '#FFFFFF' }}>BuzzApp</Text>
          </View>
        </View>
        <Text style={{ fontSize: FONT.xxl, fontWeight: '700', color: '#FFFFFF', marginBottom: 4 }}>
          {getGreeting()}{student ? `, ${student.firstName}` : ''}
        </Text>
        <Text style={{ fontSize: FONT.sm, color: 'rgba(255,255,255,0.6)' }}>
          {student ? `${student.className} · Student #${student.id}` : 'Loading...'}
        </Text>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: SPACING.xl, paddingTop: SPACING.xl, paddingBottom: BOTTOM_NAV_CLEARANCE }} showsVerticalScrollIndicator={false}>
        {loading ? (
          <ActivityIndicator size="large" color={colors.dark} style={{ marginTop: 40 }} />
        ) : (
          <>
            {latestEvent && (
              <View style={{ backgroundColor: colors.bgCard, borderRadius: RADIUS.xxl, padding: SPACING.xl, flexDirection: 'row', alignItems: 'center', gap: SPACING.md, marginBottom: SPACING.lg, borderWidth: 1, borderColor: colors.borderCard, ...shadowStyle(colors, 'md') }}>
                {(() => {
                  const config = getEventConfig(latestEvent.status, colors);
                  return (
                    <>
                      <View style={{ width: 44, height: 44, borderRadius: RADIUS.md, backgroundColor: config.bg, alignItems: 'center', justifyContent: 'center' }}>
                        <Ionicons name={config.icon} size={22} color={config.color} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: FONT.sm, fontWeight: '600', color: colors.textPrimary }}>
                          {latestEvent.status === 'ARRIVED' ? 'You arrived at school' :
                           latestEvent.status === 'LATE' ? 'Late arrival' : config.label}
                        </Text>
                        <Text style={{ fontSize: FONT.xs, color: colors.textSecondary, marginTop: 2 }}>
                          {latestEvent.gate} · {new Date(latestEvent.scannedAt).toLocaleTimeString()}
                        </Text>
                      </View>
                      <Text style={{ fontSize: FONT.xs, color: colors.textMuted }}>
                        {new Date(latestEvent.scannedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </Text>
                    </>
                  );
                })()}
              </View>
            )}

            <View style={{ flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.xl }}>
              <View style={{ flex: 1, backgroundColor: colors.bgCard, borderRadius: RADIUS.xxl, padding: SPACING.xl, borderWidth: 1, borderColor: colors.borderCard, ...shadowStyle(colors, 'sm') }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.md }}>
                  <View style={{ width: 32, height: 32, borderRadius: RADIUS.sm, backgroundColor: ACCENT.green.tint, alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name="trending-up" size={16} color={ACCENT.green.color} />
                  </View>
                  <Text style={{ fontSize: FONT.xs, fontWeight: '600', color: colors.textSecondary, letterSpacing: 0.5 }}>ATTENDANCE</Text>
                </View>
                <Text style={{ fontSize: FONT.hero, fontWeight: '700', color: colors.textPrimary, letterSpacing: -1 }}>{attendanceRate}</Text>
                <Text style={{ fontSize: FONT.xs, color: colors.textSecondary, marginTop: 4 }}>This term</Text>
              </View>
              <View style={{ flex: 1, backgroundColor: colors.bgCard, borderRadius: RADIUS.xxl, padding: SPACING.xl, borderWidth: 1, borderColor: colors.borderCard, ...shadowStyle(colors, 'sm') }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.md }}>
                  <View style={{ width: 32, height: 32, borderRadius: RADIUS.sm, backgroundColor: ACCENT.amber.tint, alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name="flame" size={16} color={ACCENT.amber.color} />
                  </View>
                  <Text style={{ fontSize: FONT.xs, fontWeight: '600', color: colors.textSecondary, letterSpacing: 0.5 }}>STREAK</Text>
                </View>
                <Text style={{ fontSize: FONT.hero, fontWeight: '700', color: colors.textPrimary, letterSpacing: -1 }}>{streak}</Text>
                <Text style={{ fontSize: FONT.xs, color: colors.textSecondary, marginTop: 4 }}>Days on time</Text>
              </View>
            </View>

            <Text style={{ fontSize: FONT.xs, fontWeight: '700', color: colors.textSecondary, letterSpacing: 0.6, marginBottom: SPACING.md, marginLeft: 4 }}>RECENT ACTIVITY</Text>
            <View style={{ backgroundColor: colors.bgCard, borderRadius: RADIUS.xxl, borderWidth: 1, borderColor: colors.borderCard, overflow: 'hidden', ...shadowStyle(colors, 'sm') }}>
              {attendance.slice(0, 5).map((item: any, index: number) => {
                const config = getEventConfig(item.status, colors);
                const isLast = index >= Math.min(attendance.length, 5) - 1;
                return (
                  <View key={index} style={{ flexDirection: 'row', alignItems: 'center', padding: SPACING.xl, gap: SPACING.md }}>
                    <View style={{ width: 36, height: 36, borderRadius: RADIUS.sm, backgroundColor: config.bg, alignItems: 'center', justifyContent: 'center' }}>
                      <Ionicons name={config.icon} size={18} color={config.color} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: FONT.sm, fontWeight: '600', color: colors.textPrimary }}>
                        {item.status === 'ARRIVED' ? 'Arrived at school' :
                         item.status === 'LATE' ? 'Arrived late' : config.label}
                      </Text>
                      <Text style={{ fontSize: FONT.xs, color: colors.textSecondary, marginTop: 2 }}>{item.gate}</Text>
                    </View>
                    <Text style={{ fontSize: FONT.xs, color: colors.textMuted }}>
                      {new Date(item.scannedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                    {!isLast && <View style={{ position: 'absolute', bottom: 0, left: 52, right: SPACING.xl, height: 1, backgroundColor: colors.borderCard }} />}
                  </View>
                );
              })}
              {attendance.length === 0 && (
                <View style={{ alignItems: 'center', padding: SPACING.xxl }}>
                  <Ionicons name="document-text-outline" size={32} color={colors.textMuted} />
                  <Text style={{ fontSize: FONT.sm, color: colors.textSecondary, marginTop: SPACING.md }}>No attendance records yet</Text>
                </View>
              )}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}
