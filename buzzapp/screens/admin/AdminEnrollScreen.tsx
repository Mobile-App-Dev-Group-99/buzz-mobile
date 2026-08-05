import { useState, useEffect, useCallback, useRef } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { TabBarAwareFlatList } from '../../src/components/TabBarAwareFlatList';
import { attendanceApi, biometricApi } from '../../src/services/api';
import { useFingerprint, ScannerState } from '../../src/hooks/useFingerprint';
import { useTheme, SPACING, RADIUS, FONT, CATEGORY, BOTTOM_NAV_CLEARANCE } from '../../src/context/ThemeContext';
import { ScreenHeader, EmptyState, Avatar, GlassCard, AuroraBackground, CategoryBadge, AnimatedIcon, resolveIcon } from '../../src/components/UIComponents';

interface Student {
  id: number;
  firstName: string;
  lastName: string;
  className: string;
  gender: string | null;
  studentType: string | null;
}

type EnrollState = 'idle' | 'connecting' | 'enrolling' | 'testing';

function statusConfig(state: ScannerState) {
  switch (state) {
    case 'connected': return { category: 'positive' as const, label: 'Connected' };
    case 'searching': return { category: 'info' as const, label: 'Connecting…' };
    case 'error': return { category: 'negative' as const, label: 'Error' };
    default: return { category: 'info' as const, label: 'Not connected' };
  }
}

export default function AdminEnrollScreen() {
  const { colors } = useTheme();
  const { state, device, errorMessage, start, stop, enroll, identify } = useFingerprint();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [enrolledIds, setEnrolledIds] = useState<Set<number>>(new Set());
  const [action, setAction] = useState<EnrollState>('idle');
  const [actionStudent, setActionStudent] = useState<Student | null>(null);
  const [resultMsg, setResultMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [activeStudentId, setActiveStudentId] = useState<number | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await attendanceApi.get('/api/admin/students');
        const list = Array.isArray(res.data) ? res.data : (res.data?.content || []);
        setStudents(list);
      } catch (e) {
        console.warn('Failed to load students:', e);
      }
      setLoading(false);
    })();
  }, []);

  const flashResult = (type: 'success' | 'error', text: string) => {
    setResultMsg({ type, text });
    setTimeout(() => setResultMsg(null), 4000);
  };

  const doEnroll = async (student: Student) => {
    setResultMsg(null);
    if (state !== 'connected') {
      Alert.alert('Scanner Not Connected', 'Connect the USB fingerprint scanner first.');
      return;
    }
    setAction('enrolling');
    setActionStudent(student);
    setActiveStudentId(student.id);
    try {
      const ok = await enroll(student.id);
      if (!ok) {
        flashResult('error', 'Enrollment failed — try placing the finger more firmly.');
        return;
      }
      await biometricApi.register(student.id, 'usb', student.id);
      setEnrolledIds(prev => new Set(prev).add(student.id));
      flashResult('success', `${student.firstName} ${student.lastName} enrolled successfully.`);
    } catch (e: any) {
      flashResult('error', e?.response?.data?.message || e?.message || 'Enrollment failed.');
    } finally {
      setAction('idle');
      setActionStudent(null);
      setActiveStudentId(null);
    }
  };

  const doTest = async () => {
    setResultMsg(null);
    if (state !== 'connected') {
      Alert.alert('Scanner Not Connected', 'Connect the USB fingerprint scanner first.');
      return;
    }
    setAction('testing');
    try {
      const slot = await identify();
      if (slot === null || slot < 0) {
        flashResult('error', 'No matching fingerprint found.');
        return;
      }
      const res = await biometricApi.verify(slot);
      const matched = res.data;
      flashResult('success', `Matched: ${matched.studentName} (${matched.className}) — ${matched.studentCode}`);
    } catch (e: any) {
      flashResult('error', e?.response?.data?.message || e?.message || 'Verification failed.');
    } finally {
      setAction('idle');
    }
  };

  const filtered = students.filter(s =>
    `${s.firstName} ${s.lastName} ${s.className}`.toLowerCase().includes(search.toLowerCase())
  );

  const scannerStatus = statusConfig(state);
  const scannerStateLabel =
    state === 'connected' && device ? device.deviceName : scannerStatus.label;

  return (
    <View style={[styles.root, { backgroundColor: colors.bgApp }]}>
      <AuroraBackground />
      <View style={{ backgroundColor: colors.bgScreenSurface }}>
        <ScreenHeader
          title="Fingerprint Enrollment"
          subtitle="Enroll students on the USB scanner"
          rightIcon="finger-print"
          onRightPress={() => {
            if (enrolledIds.size > 0) {
              Alert.alert('Enrolled', `${enrolledIds.size} student(s) enrolled this session.`);
            }
          }}
        />
      </View>

      <View style={{ paddingHorizontal: SPACING.xl, marginBottom: SPACING.md }}>
        <GlassCard style={{ alignItems: 'center', gap: SPACING.md }}>
          <View style={styles.scannerHeader}>
            <AnimatedIcon
              iconName="finger-print"
              category={scannerStatus.category}
              containerSize={40}
              containerRadius={12}
              size={20}
              showGlow={false}
              showFloat={false}
            />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: FONT.sm, fontWeight: '600', color: colors.textPrimary }}>{scannerStateLabel}</Text>
              <Text style={{ fontSize: FONT.xs, color: colors.textSecondary, marginTop: 2 }}>
                {state === 'connected' ? 'USB fingerprint scanner ready' : 'Plug in the scanner via USB/OTG'}
              </Text>
            </View>
            <CategoryBadge category={scannerStatus.category} label={scannerStatus.label} size="sm" showPulse={state === 'searching'} />
          </View>

          {errorMessage && (
            <View style={[styles.errorBanner, { backgroundColor: CATEGORY.negative.tintBg }]}>
              <Text style={{ fontSize: FONT.xs, color: CATEGORY.negative.icon, flex: 1 }}>{errorMessage}</Text>
            </View>
          )}

          {resultMsg && (
            <View style={[styles.resultBanner, { backgroundColor: resultMsg.type === 'success' ? CATEGORY.positive.tintBg : CATEGORY.negative.tintBg }]}>
              <Text style={{ fontSize: FONT.xs, fontWeight: '600', color: resultMsg.type === 'success' ? CATEGORY.positive.icon : CATEGORY.negative.icon }}>
                {resultMsg.text}
              </Text>
            </View>
          )}

          <View style={styles.scannerActions}>
            {state !== 'connected' ? (
              <TouchableOpacity
                style={[styles.primaryBtn, { backgroundColor: CATEGORY.positive.icon }, state === 'searching' && { opacity: 0.6 }]}
                onPress={() => start()}
                disabled={state === 'searching'}
              >
                <Text style={styles.primaryBtnText}>{state === 'searching' ? 'Connecting…' : 'Connect Scanner'}</Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.connectedActions}>
                <TouchableOpacity
                  style={[styles.primaryBtn, { backgroundColor: CATEGORY.info.icon }]}
                  onPress={doTest}
                  disabled={action === 'testing'}
                >
                  <Text style={styles.primaryBtnText}>{action === 'testing' ? 'Scanning…' : 'Test Fingerprint'}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.secondaryBtn, { backgroundColor: colors.bgInput, borderColor: colors.borderInput }]}
                  onPress={() => stop()}
                >
                  <Text style={[styles.secondaryBtnText, { color: colors.textSecondary }]}>Disconnect</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </GlassCard>
      </View>

      <View style={{ paddingHorizontal: SPACING.xl, marginBottom: SPACING.md }}>
        <View style={[styles.searchBar, { backgroundColor: colors.glassBg, borderColor: colors.glassBorder }]}>
          {(() => { const Ic = resolveIcon('search'); return <Ic size={18} color={colors.textMuted} />; })()}
          <TextInput
            style={{ flex: 1, fontSize: FONT.sm, color: colors.textPrimary, padding: 0 }}
            placeholder="Search students..."
            placeholderTextColor={colors.textMuted}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              {(() => { const Ic = resolveIcon('close-circle'); return <Ic size={18} color={colors.textMuted} />; })()}
            </TouchableOpacity>
          )}
        </View>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={colors.green} style={{ marginTop: 60 }} />
      ) : (
        <TabBarAwareFlatList
          data={filtered}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.body}
          ListEmptyComponent={
            <EmptyState icon="people-outline" title="No Students Found" subtitle="Register students from the Actions tab." />
          }
          renderItem={({ item }) => {
            const isEnrolled = enrolledIds.has(item.id);
            const isActive = activeStudentId === item.id;
            return (
              <GlassCard style={styles.card}>
                <View style={styles.cardInner}>
                  <Avatar name={`${item.firstName} ${item.lastName}`} size={42} />
                  <View style={styles.cardBody}>
                    <Text style={{ fontSize: FONT.md, fontWeight: '600', color: colors.textPrimary }} numberOfLines={1}>
                      {item.firstName} {item.lastName}
                    </Text>
                    <Text style={{ fontSize: FONT.xs, color: colors.textSecondary, marginTop: 2 }} numberOfLines={1}>
                      {item.className} · ID {item.id}
                    </Text>
                  </View>
                  {isEnrolled ? (
                    <CategoryBadge category="positive" label="Enrolled" size="sm" showPulse={false} />
                  ) : (
                    <TouchableOpacity
                      style={[styles.enrollBtn, { backgroundColor: CATEGORY.positive.tintBg, opacity: action === 'enrolling' && !isActive ? 0.5 : 1 }]}
                      disabled={action === 'enrolling' && !isActive}
                      onPress={() => doEnroll(item)}
                    >
                      {isActive && action === 'enrolling' ? (
                        <ActivityIndicator size="small" color={CATEGORY.positive.icon} />
                      ) : (
                        <Text style={{ fontSize: FONT.xs, fontWeight: '700', color: CATEGORY.positive.icon }}>Enroll</Text>
                      )}
                    </TouchableOpacity>
                  )}
                </View>
                {isActive && action === 'enrolling' && (
                  <View style={[styles.enrollingHint, { backgroundColor: CATEGORY.info.tintBg }]}>
                    <Text style={{ fontSize: FONT.xs, color: CATEGORY.info.icon }}>
                      {actionStudent ? `${actionStudent.firstName}: place finger on scanner (2 impressions)…` : 'Enrolling…'}
                    </Text>
                  </View>
                )}
              </GlassCard>
            );
          }}
          ListFooterComponent={<View style={{ height: BOTTOM_NAV_CLEARANCE }} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { paddingHorizontal: SPACING.lg, paddingTop: SPACING.xs },
  card: { marginBottom: SPACING.md },
  cardInner: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  cardBody: { flex: 1 },
  scannerHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, width: '100%' },
  errorBanner: { borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, width: '100%' },
  resultBanner: { borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, width: '100%' },
  scannerActions: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, width: '100%' },
  connectedActions: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, flex: 1 },
  primaryBtn: { flex: 1, borderRadius: RADIUS.md, paddingVertical: SPACING.md, alignItems: 'center' },
  primaryBtnText: { fontSize: FONT.sm, fontWeight: '700', color: '#FFFFFF' },
  secondaryBtn: { borderRadius: RADIUS.md, paddingVertical: SPACING.md, paddingHorizontal: SPACING.lg, alignItems: 'center', borderWidth: 1 },
  secondaryBtnText: { fontSize: FONT.sm, fontWeight: '600' },
  searchBar: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
  },
  enrollBtn: { borderRadius: RADIUS.sm, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, alignItems: 'center', justifyContent: 'center', minWidth: 64 },
  enrollingHint: { borderRadius: RADIUS.sm, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, marginTop: SPACING.md },
});
