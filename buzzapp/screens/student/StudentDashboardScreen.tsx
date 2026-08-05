import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { TabBarAwareScrollView } from '../../src/components/TabBarAwareScrollView';
import { attendanceApi, selfService } from '../../src/services/api';
import { useTheme, SPACING, RADIUS, FONT, CATEGORY, BOTTOM_NAV_CLEARANCE } from '../../src/context/ThemeContext';
import { GlassCard, AnimatedIcon, AuroraBackground, CategoryBadge } from '../../src/components/UIComponents';

function getEventCategory(status: string) {
  if (status === 'ARRIVED') return { category: 'positive' as const, label: 'Arrived', icon: 'checkmark-circle-outline' };
  if (status === 'LATE') return { category: 'warning' as const, label: 'Late', icon: 'time-outline' };
  return { category: 'negative' as const, label: status, icon: 'close-circle-outline' };
}

export default function StudentDashboardScreen() {
  const { colors } = useTheme();
  const [student, setStudent] = useState<any>(null);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [termSummary, setTermSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [checkingIn, setCheckingIn] = useState(false);

  const loadData = useCallback(async () => {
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
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const latestEvent = attendance.length > 0 ? attendance[0] : null;
  const attendanceRate = termSummary?.attendancePercentage ? `${Math.round(termSummary.attendancePercentage)}%` : '—';
  const streak = termSummary?.currentStreak || 0;

  const alreadyCheckedIn = !!latestEvent &&
    latestEvent.scannedAt && new Date(latestEvent.scannedAt).toDateString() === new Date().toDateString() &&
    (latestEvent.status === 'ARRIVED' || latestEvent.status === 'LATE');

  const handlePhoneCheckIn = useCallback(async () => {
    if (checkingIn) return;
    setCheckingIn(true);
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      if (!hasHardware) {
        Alert.alert('Unavailable', 'This phone has no fingerprint or face unlock hardware.');
        return;
      }
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      if (!isEnrolled) {
        Alert.alert('No Biometrics', 'Enroll a fingerprint or face in your phone settings first.');
        return;
      }
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Confirm it is you to check in',
        cancelLabel: 'Cancel',
      });
      if (!result.success) return;

      const res = await selfService.checkIn();
      const data = res.data;
      const status = (data.status || '').toUpperCase();
      const time = new Date(data.scannedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      Alert.alert(
        status === 'LATE' ? 'Checked in — late' : 'Checked in!',
        `${data.studentName} · ${status === 'LATE' ? 'Late arrival' : 'Arrived'} at ${time}`
      );
      await loadData();
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || 'Check-in failed';
      Alert.alert('Check-in failed', msg);
    } finally {
      setCheckingIn(false);
    }
  }, [checkingIn, loadData]);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgApp }}>
      <AuroraBackground />

      <View style={[styles.header, { backgroundColor: colors.bgScreenSurface }]}>
        <View style={styles.headerRow}>
          <View style={styles.brandRow}>
            <View style={[styles.brandMark, { backgroundColor: colors.dark }]}>
              <Text style={{ fontSize: FONT.sm, fontWeight: '800', color: colors.textInverse }}>B</Text>
            </View>
            <Text style={[styles.brandName, { color: colors.textPrimary }]}>BuzzApp</Text>
          </View>
        </View>
        <Text style={[styles.greeting, { color: colors.textSecondary }]}>
          {getGreeting()}{student ? `, ${student.firstName}` : ''}
        </Text>
        <Text style={[styles.subtitle, { color: colors.labelMuted }]}>
          {student ? `${student.className} · Student #${student.id}` : 'Loading...'}
        </Text>
      </View>

      <TabBarAwareScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: SPACING.lg, paddingTop: SPACING.lg, paddingBottom: BOTTOM_NAV_CLEARANCE }}>
        {loading ? (
          <ActivityIndicator size="large" color={colors.green} style={{ marginTop: 40 }} />
        ) : (
          <>
            {alreadyCheckedIn ? (
              <GlassCard style={{ flexDirection: 'row', alignItems: 'center', gap: SPACING.md }}>
                <AnimatedIcon iconName="checkmark-circle" category="positive" containerSize={40} containerRadius={12} size={20} showGlow={false} showFloat={false} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: FONT.sm, fontWeight: '600', color: colors.textPrimary }}>Checked in today</Text>
                  <Text style={{ fontSize: FONT.xs, color: colors.textSecondary, marginTop: 2 }}>
                    {new Date(latestEvent.scannedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · {latestEvent.gate}
                  </Text>
                </View>
                <CategoryBadge category="positive" label="DONE" size="sm" showPulse={false} />
              </GlassCard>
            ) : (
              <GlassCard style={{ flexDirection: 'row', alignItems: 'center', gap: SPACING.md }}>
                <AnimatedIcon iconName="finger-print" category="positive" containerSize={40} containerRadius={12} size={20} showGlow={false} showFloat={false} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: FONT.sm, fontWeight: '600', color: colors.textPrimary }}>Self check-in</Text>
                  <Text style={{ fontSize: FONT.xs, color: colors.textSecondary, marginTop: 2 }}>Verify it is you with your phone's fingerprint</Text>
                </View>
                <TouchableOpacity
                  style={[styles.checkInBtn, { backgroundColor: CATEGORY.positive.icon }]}
                  onPress={handlePhoneCheckIn}
                  disabled={checkingIn}
                >
                  <Text style={styles.checkInBtnText}>{checkingIn ? '...' : 'Check In'}</Text>
                </TouchableOpacity>
              </GlassCard>
            )}

            {latestEvent && (
              <GlassCard style={{ flexDirection: 'row', alignItems: 'center', gap: SPACING.md }}>
                {(() => {
                  const config = getEventCategory(latestEvent.status);
                  return (
                    <>
                      <AnimatedIcon
                        iconName={config.icon}
                        category={config.category}
                        containerSize={40}
                        containerRadius={12}
                        size={20}
                        showGlow={false}
                      />
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: FONT.sm, fontWeight: '600', color: colors.textPrimary }}>
                          {latestEvent.status === 'ARRIVED' ? 'You arrived at school' :
                           latestEvent.status === 'LATE' ? 'Late arrival' : config.label}
                        </Text>
                        <Text style={{ fontSize: FONT.xs, color: colors.textSecondary, marginTop: 2 }}>
                          {latestEvent.gate} · {new Date(latestEvent.scannedAt).toLocaleTimeString()}
                        </Text>
                      </View>
                      <CategoryBadge category={config.category} label={config.label} size="sm" showPulse={false} />
                    </>
                  );
                })()}
              </GlassCard>
            )}

            <View style={{ flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.xl }}>
              <GlassCard style={{ flex: 1 }}>
                <View style={styles.statHeader}>
                  <AnimatedIcon iconName="trending-up" category="positive" containerSize={32} containerRadius={8} size={16} showGlow={false} showFloat={false} />
                  <Text style={[styles.statLabel, { color: colors.labelMuted }]}>ATTENDANCE</Text>
                </View>
                <Text style={[styles.statValue, { color: colors.textPrimary }]}>{attendanceRate}</Text>
                <Text style={[styles.statSub, { color: colors.textSecondary }]}>This term</Text>
              </GlassCard>

              <GlassCard style={{ flex: 1 }}>
                <View style={styles.statHeader}>
                  <AnimatedIcon iconName="flame" category="warning" containerSize={32} containerRadius={8} size={16} showGlow={false} showFloat={false} />
                  <Text style={[styles.statLabel, { color: colors.labelMuted }]}>STREAK</Text>
                </View>
                <Text style={[styles.statValue, { color: colors.textPrimary }]}>{streak}</Text>
                <Text style={[styles.statSub, { color: colors.textSecondary }]}>Days on time</Text>
              </GlassCard>
            </View>

            <Text style={[styles.sectionLabel, { color: colors.labelMuted }]}>RECENT ACTIVITY</Text>
            <GlassCard noPadding>
              {attendance.slice(0, 5).map((item: any, index: number) => {
                const config = getEventCategory(item.status);
                const isLast = index >= Math.min(attendance.length, 5) - 1;
                return (
                  <View key={index} style={[styles.feedRow, !isLast && { borderBottomWidth: 1, borderBottomColor: colors.divider }]}>
                    <AnimatedIcon
                      iconName={config.icon}
                      category={config.category}
                      containerSize={36}
                      containerRadius={10}
                      size={18}
                      staggerIndex={index}
                      showGlow={false}
                      showFloat={false}
                    />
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
                  </View>
                );
              })}
              {attendance.length === 0 && (
                <View style={{ alignItems: 'center', padding: SPACING.xxl }}>
                  <AnimatedIcon iconName="document-text-outline" category="info" containerSize={56} containerRadius={16} size={28} showGlow={false} showFloat={false} />
                  <Text style={{ fontSize: FONT.sm, color: colors.textSecondary, marginTop: SPACING.md }}>No attendance records yet</Text>
                </View>
              )}
            </GlassCard>
          </>
        )}
      </TabBarAwareScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 56,
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.xxl,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  brandMark: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: { fontSize: FONT.md, fontWeight: '700' },
  greeting: { fontSize: FONT.xxl, fontWeight: '800', letterSpacing: -0.5, marginBottom: 4 },
  subtitle: { fontSize: FONT.sm, fontWeight: '500' },
  statHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.md },
  statLabel: { fontSize: FONT.cardLabel, fontWeight: '800', letterSpacing: 1 },
  statValue: { fontSize: FONT.hero, fontWeight: '800', letterSpacing: -1, fontVariant: ['tabular-nums'] },
  statSub: { fontSize: FONT.xs, marginTop: 4 },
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
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  checkInBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
  },
  checkInBtnText: { fontSize: FONT.sm, fontWeight: '700', color: '#fff' },
});
