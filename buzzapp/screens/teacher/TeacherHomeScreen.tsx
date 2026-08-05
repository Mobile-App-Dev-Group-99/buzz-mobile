import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ActivityIndicator, Alert, RefreshControl, TextInput } from 'react-native';
import { TabBarAwareFlatList } from '../../src/components/TabBarAwareFlatList';
import { attendanceApi } from '../../src/services/api';
import { useTheme, CATEGORY, SPACING, RADIUS, FONT, BOTTOM_NAV_CLEARANCE } from '../../src/context/ThemeContext';
import { GlassCard, AnimatedIcon, AuroraBackground, CategoryBadge, EmptyState, resolveIcon } from '../../src/components/UIComponents';

interface RosterStudent {
  id: number;
  firstName: string;
  lastName: string;
  className: string;
  todayStatus: string;
  todayLate: boolean;
}

export default function TeacherHomeScreen() {
  const { colors } = useTheme();
  const [className, setClassName] = useState('');
  const [roster, setRoster] = useState<RosterStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [marking, setMarking] = useState<number | null>(null);
  const [scanInput, setScanInput] = useState('');
  const [scanMsg, setScanMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadRoster = useCallback(async () => {
    try {
      const classRes = await attendanceApi.get('/api/teacher/me/class');
      const data = classRes.data;
      if (!data.assigned || !data.className) {
        setClassName('');
        setRoster([]);
        setLoading(false);
        return;
      }
      setClassName(data.className);
      const rosterRes = await attendanceApi.get(`/api/attendance/class/${data.className}/roster`);
      setRoster(rosterRes.data || []);
    } catch (e) { console.warn('Failed:', e); }
    setLoading(false);
  }, []);

  useEffect(() => { loadRoster(); }, [loadRoster]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadRoster();
    setRefreshing(false);
  }, [loadRoster]);

  const markStudent = async (studentId: number, status: string) => {
    setMarking(studentId);
    try {
      await attendanceApi.post('/api/attendance/manual', { studentId, status });
      setRoster(prev => prev.map(s => {
        if (s.id === studentId) {
          return { ...s, todayStatus: status.toUpperCase(), todayLate: status.toUpperCase() === 'LATE' };
        }
        return s;
      }));
    } catch (e: any) {
      Alert.alert('Error', e?.response?.data?.message || 'Failed to mark attendance');
    }
    setMarking(null);
  };

  const presentCount = roster.filter(s => s.todayStatus === 'ARRIVED' || s.todayStatus === 'PRESENT').length;
  const lateCount = roster.filter(s => s.todayStatus === 'LATE').length;
  const absentCount = roster.filter(s => s.todayStatus === 'ABSENT' || s.todayStatus === 'NOT_MARKED').length;

  function findStudentByQuery(query: string) {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    return roster.find(s =>
      String(s.id) === q || s.firstName.toLowerCase() === q || s.lastName.toLowerCase() === q ||
      `${s.firstName} ${s.lastName}`.toLowerCase().includes(q)
    ) || null;
  }

  const handleScan = async () => {
    setScanMsg(null);
    const student = findStudentByQuery(scanInput);
    if (!student) {
      setScanMsg({ type: 'error', text: `No student found matching "${scanInput}"` });
      setScanInput('');
      return;
    }
    try {
      await attendanceApi.post('/api/attendance/manual', { studentId: student.id, status: 'PRESENT' });
      setRoster(prev => prev.map(s => s.id === student.id ? { ...s, todayStatus: 'ARRIVED', todayLate: false } : s));
      setScanMsg({ type: 'success', text: `${student.firstName} ${student.lastName} marked present` });
    } catch (e: any) {
      setScanMsg({ type: 'error', text: e?.response?.data?.message || 'Failed to mark attendance' });
    }
    setScanInput('');
    setTimeout(() => setScanMsg(null), 3000);
  };

  const getStatusCategory = (status: string) => {
    if (status === 'ARRIVED' || status === 'PRESENT') return { category: 'positive' as const, label: 'Present' };
    if (status === 'LATE') return { category: 'warning' as const, label: 'Late' };
    if (status === 'ABSENT') return { category: 'negative' as const, label: 'Absent' };
    return { category: 'info' as const, label: 'Not Marked' };
  };

  const getInitials = (first: string, last: string) => {
    return `${(first?.[0] || '').toUpperCase()}${(last?.[0] || '').toUpperCase()}`;
  };

  const getAvatarCategory = (first: string): 'positive' | 'info' | 'warning' | 'negative' => {
    const cats: Array<'positive' | 'info' | 'warning' | 'negative'> = ['positive', 'info', 'warning', 'negative'];
    const charCode = (first?.[0] || 'A').charCodeAt(0);
    return cats[charCode % cats.length];
  };

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bgApp, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={colors.green} />
      </View>
    );
  }

  if (!className) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bgApp }}>
        <AuroraBackground />
        <View style={{ paddingHorizontal: SPACING.xl, paddingTop: SPACING.xl, paddingBottom: SPACING.lg }}>
          <Text style={{ fontSize: FONT.xxl, fontWeight: '800', color: colors.textPrimary, letterSpacing: -0.5 }}>Attendance</Text>
          <Text style={{ fontSize: FONT.sm, color: colors.textSecondary, marginTop: SPACING.xs }}>Class roster</Text>
        </View>
        <EmptyState icon="school-outline" title="No Class Assigned" subtitle="Ask your admin to assign you to a class." />
      </View>
    );
  }

  const stats = [
    { label: 'Present', value: presentCount, category: 'positive' as const, icon: 'checkmark-circle-outline' },
    { label: 'Late', value: lateCount, category: 'warning' as const, icon: 'time-outline' },
    { label: 'Absent', value: absentCount, category: 'negative' as const, icon: 'close-circle-outline' },
    { label: 'Total', value: roster.length, category: 'info' as const, icon: 'people-outline' },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgApp }}>
      <AuroraBackground />
      <View style={{ paddingHorizontal: SPACING.xl, paddingTop: SPACING.xl, paddingBottom: SPACING.lg }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <Text style={{ fontSize: FONT.xxl, fontWeight: '800', color: colors.textPrimary, letterSpacing: -0.5 }}>{className}</Text>
            <Text style={{ fontSize: FONT.sm, color: colors.textSecondary, marginTop: SPACING.xs }}>Class Roster · {roster.length} students</Text>
          </View>
          <AnimatedIcon iconName="finger-print" category="positive" containerSize={40} containerRadius={12} size={20} showGlow={false} />
        </View>
      </View>

      {/* Scan Input */}
      <View style={{ paddingHorizontal: SPACING.xl, marginBottom: SPACING.lg }}>
        <GlassCard style={{ flexDirection: 'row', alignItems: 'center', gap: SPACING.sm }}>
          <AnimatedIcon iconName="camera-outline" category="info" containerSize={28} containerRadius={8} size={16} showGlow={false} showFloat={false} />
          <TextInput
            style={{ flex: 1, fontSize: FONT.sm, color: colors.textPrimary, padding: 0 }}
            placeholder="Type student name or ID..."
            placeholderTextColor={colors.textMuted}
            value={scanInput}
            onChangeText={setScanInput}
            onSubmitEditing={handleScan}
            returnKeyType="search"
          />
          <TouchableOpacity
            onPress={handleScan}
            disabled={!scanInput.trim()}
            style={{ backgroundColor: scanInput.trim() ? colors.dark : colors.bgInput, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, borderRadius: RADIUS.md }}
          >
            {(() => { const Ic = resolveIcon('arrow-forward'); return <Ic size={16} color={scanInput.trim() ? '#FFFFFF' : colors.textMuted} />; })()}
          </TouchableOpacity>
        </GlassCard>
        {scanMsg && (
          <View style={{ marginTop: SPACING.sm, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, borderRadius: RADIUS.md, backgroundColor: scanMsg.type === 'success' ? CATEGORY.positive.tintBg : CATEGORY.negative.tintBg }}>
            <Text style={{ fontSize: FONT.xs, fontWeight: '600', color: scanMsg.type === 'success' ? CATEGORY.positive.icon : CATEGORY.negative.icon }}>{scanMsg.text}</Text>
          </View>
        )}
      </View>

      <View style={{ paddingHorizontal: SPACING.xl, marginBottom: SPACING.lg }}>
        <View style={{ flexDirection: 'row', gap: SPACING.sm }}>
          {stats.map((stat, i) => {
            const cat = CATEGORY[stat.category];
            const Ic = resolveIcon(stat.icon);
            return (
              <GlassCard key={i} style={{ flex: 1, alignItems: 'center' }}>
                <View style={{ width: 36, height: 36, borderRadius: RADIUS.sm, backgroundColor: cat.tintBg, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.sm }}>
                  <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                    <Ic size={16} color={cat.icon} />
                  </View>
                </View>
                <Text style={{ fontSize: FONT.xl, fontWeight: '800', color: cat.icon, letterSpacing: -0.5, fontVariant: ['tabular-nums'] }}>{stat.value}</Text>
                <Text style={{ fontSize: FONT.xs, color: colors.textSecondary, marginTop: 2 }}>{stat.label}</Text>
              </GlassCard>
            );
          })}
        </View>
      </View>

      <TabBarAwareFlatList
        data={roster}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item: student }) => {
          const statusConf = getStatusCategory(student.todayStatus);
          const avatarCat = getAvatarCategory(student.firstName);
          const avatarCatColors = CATEGORY[avatarCat];
          const isMarkingItem = marking === student.id;
          return (
            <GlassCard style={{ marginBottom: SPACING.sm, marginHorizontal: SPACING.xl }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: SPACING.md }}>
                <View style={{ width: 42, height: 42, borderRadius: RADIUS.md, backgroundColor: avatarCatColors.tintBg, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: FONT.sm, fontWeight: '700', color: avatarCatColors.icon }}>{getInitials(student.firstName, student.lastName)}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: FONT.sm, fontWeight: '600', color: colors.textPrimary }}>{student.firstName} {student.lastName}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 3 }}>
                    <CategoryBadge category={statusConf.category} label={statusConf.label} size="sm" showPulse={false} />
                  </View>
                </View>
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  <TouchableOpacity
                    style={{ width: 36, height: 36, borderRadius: RADIUS.sm, backgroundColor: CATEGORY.positive.tintBg, alignItems: 'center', justifyContent: 'center', opacity: isMarkingItem ? 0.5 : 1 }}
                    onPress={() => markStudent(student.id, 'PRESENT')}
                    disabled={isMarkingItem}
                  >
                    {(() => { const Ic = resolveIcon('checkmark'); return <Ic size={16} color={CATEGORY.positive.icon} />; })()}
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={{ width: 36, height: 36, borderRadius: RADIUS.sm, backgroundColor: CATEGORY.warning.tintBg, alignItems: 'center', justifyContent: 'center', opacity: isMarkingItem ? 0.5 : 1 }}
                    onPress={() => markStudent(student.id, 'LATE')}
                    disabled={isMarkingItem}
                  >
                    {(() => { const Ic = resolveIcon('time'); return <Ic size={16} color={CATEGORY.warning.icon} />; })()}
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={{ width: 36, height: 36, borderRadius: RADIUS.sm, backgroundColor: CATEGORY.negative.tintBg, alignItems: 'center', justifyContent: 'center', opacity: isMarkingItem ? 0.5 : 1 }}
                    onPress={() => markStudent(student.id, 'ABSENT')}
                    disabled={isMarkingItem}
                  >
                    {(() => { const Ic = resolveIcon('close'); return <Ic size={16} color={CATEGORY.negative.icon} />; })()}
                  </TouchableOpacity>
                </View>
              </View>
            </GlassCard>
          );
        }}
        contentContainerStyle={{ paddingTop: SPACING.sm, paddingBottom: BOTTOM_NAV_CLEARANCE }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.dark} />}
        ListEmptyComponent={
          <EmptyState icon="people-outline" title="No students in this class yet" />
        }
      />
    </View>
  );
}


