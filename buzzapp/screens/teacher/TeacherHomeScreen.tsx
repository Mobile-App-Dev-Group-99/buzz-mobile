import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, ActivityIndicator, Alert, RefreshControl, TextInput } from 'react-native';
import { attendanceApi } from '../../src/services/api';
import { useTheme, ACCENT, SPACING, RADIUS, FONT, shadowStyle, BOTTOM_NAV_CLEARANCE } from '../../src/context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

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
          return {
            ...s,
            todayStatus: status.toUpperCase(),
            todayLate: status.toUpperCase() === 'LATE',
          };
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
      String(s.id) === q ||
      s.firstName.toLowerCase() === q ||
      s.lastName.toLowerCase() === q ||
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
      setRoster(prev => prev.map(s =>
        s.id === student.id ? { ...s, todayStatus: 'ARRIVED', todayLate: false } : s
      ));
      setScanMsg({ type: 'success', text: `${student.firstName} ${student.lastName} marked present` });
    } catch (e: any) {
      setScanMsg({ type: 'error', text: e?.response?.data?.message || 'Failed to mark attendance' });
    }
    setScanInput('');
    setTimeout(() => setScanMsg(null), 3000);
  };

  const getStatusConfig = (status: string) => {
    if (status === 'ARRIVED' || status === 'PRESENT') return { bg: ACCENT.green.tint, color: ACCENT.green.color, label: 'Present' };
    if (status === 'LATE') return { bg: ACCENT.amber.tint, color: ACCENT.amber.color, label: 'Late' };
    if (status === 'ABSENT') return { bg: ACCENT.red.tint, color: ACCENT.red.color, label: 'Absent' };
    return { bg: colors.bgInput, color: colors.textMuted, label: 'Not Marked' };
  };

  const getInitials = (first: string, last: string) => {
    return `${(first?.[0] || '').toUpperCase()}${(last?.[0] || '').toUpperCase()}`;
  };

  const getAvatarColor = (first: string) => {
    const palette = [ACCENT.green, ACCENT.blue, ACCENT.purple, ACCENT.orange, ACCENT.teal];
    const charCode = (first?.[0] || 'A').charCodeAt(0);
    return palette[charCode % palette.length];
  };

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bgApp, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={colors.dark} />
      </View>
    );
  }

  if (!className) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bgApp }}>
        <View style={{ paddingHorizontal: SPACING.xl, paddingTop: SPACING.xl, paddingBottom: SPACING.lg }}>
          <Text style={{ fontSize: FONT.title, fontWeight: '700', color: colors.textPrimary, letterSpacing: -0.5 }}>Attendance</Text>
          <Text style={{ fontSize: FONT.sm, color: colors.textSecondary, marginTop: SPACING.xs }}>Class roster</Text>
        </View>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 }}>
          <View style={{ width: 56, height: 56, borderRadius: RADIUS.xxl, backgroundColor: colors.bgInput, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.lg }}>
            <Ionicons name="school-outline" size={28} color={colors.textMuted} />
          </View>
          <Text style={{ fontSize: FONT.md, fontWeight: '600', color: colors.textPrimary, marginBottom: SPACING.xs }}>No Class Assigned</Text>
          <Text style={{ fontSize: FONT.sm, color: colors.textSecondary, textAlign: 'center' }}>Ask your admin to assign you to a class.</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgApp }}>
      <View style={{ paddingHorizontal: SPACING.xl, paddingTop: SPACING.xl, paddingBottom: SPACING.lg }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <Text style={{ fontSize: FONT.title, fontWeight: '700', color: colors.textPrimary, letterSpacing: -0.5 }}>{className}</Text>
            <Text style={{ fontSize: FONT.sm, color: colors.textSecondary, marginTop: SPACING.xs }}>Class Roster · {roster.length} students</Text>
          </View>
          <View style={{ width: 40, height: 40, borderRadius: RADIUS.sm, backgroundColor: ACCENT.green.tint, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="finger-print" size={22} color={ACCENT.green.color} />
          </View>
        </View>
      </View>

      {/* Scan Input */}
      <View style={{ paddingHorizontal: SPACING.xl, marginBottom: SPACING.lg }}>
        <View style={{ backgroundColor: colors.bgCard, borderRadius: RADIUS.xxl, borderWidth: 1.5, borderColor: colors.borderInput, padding: SPACING.md, flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, ...shadowStyle(colors, 'sm') }}>
          <Ionicons name="camera-outline" size={20} color={colors.textSecondary} />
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
            <Ionicons name="arrow-forward" size={16} color={scanInput.trim() ? '#FFFFFF' : colors.textMuted} />
          </TouchableOpacity>
        </View>
        {scanMsg && (
          <View style={{ marginTop: SPACING.sm, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, borderRadius: RADIUS.md, backgroundColor: scanMsg.type === 'success' ? ACCENT.green.tint : ACCENT.red.tint }}>
            <Text style={{ fontSize: FONT.xs, fontWeight: '600', color: scanMsg.type === 'success' ? ACCENT.green.color : ACCENT.red.color }}>{scanMsg.text}</Text>
          </View>
        )}
      </View>

      <View style={{ paddingHorizontal: SPACING.xl, marginBottom: SPACING.lg }}>
        <View style={{ flexDirection: 'row', gap: SPACING.sm }}>
          {[
            { label: 'Present', value: presentCount, bg: ACCENT.green.tint, color: ACCENT.green.color, icon: 'checkmark-circle-outline' as const },
            { label: 'Late', value: lateCount, bg: ACCENT.amber.tint, color: ACCENT.amber.color, icon: 'time-outline' as const },
            { label: 'Absent', value: absentCount, bg: ACCENT.red.tint, color: ACCENT.red.color, icon: 'close-circle-outline' as const },
            { label: 'Total', value: roster.length, bg: colors.bgInput, color: colors.textPrimary, icon: 'people-outline' as const },
          ].map((stat, i) => (
            <View key={i} style={{ flex: 1, backgroundColor: colors.bgCard, borderRadius: RADIUS.xxl, padding: SPACING.md, borderWidth: 1, borderColor: colors.borderCard, alignItems: 'center', ...shadowStyle(colors, 'sm') }}>
              <View style={{ width: 36, height: 36, borderRadius: RADIUS.sm, backgroundColor: stat.bg, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.sm }}>
                <Ionicons name={stat.icon} size={18} color={stat.color} />
              </View>
              <Text style={{ fontSize: FONT.xl, fontWeight: '700', color: stat.color, letterSpacing: -0.5 }}>{stat.value}</Text>
              <Text style={{ fontSize: FONT.xs, color: colors.textSecondary, marginTop: 2 }}>{stat.label}</Text>
            </View>
          ))}
        </View>
      </View>

      <FlatList
        data={roster}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item: student }) => {
          const statusConfig = getStatusConfig(student.todayStatus);
          const avatarColors = getAvatarColor(student.firstName);
          const isMarkingItem = marking === student.id;
          return (
            <View style={{ backgroundColor: colors.bgCard, borderRadius: RADIUS.xxl, padding: SPACING.xl, borderWidth: 1, borderColor: colors.borderCard, marginBottom: SPACING.sm, marginHorizontal: SPACING.xl, ...shadowStyle(colors, 'sm') }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: SPACING.md }}>
                <View style={{ width: 42, height: 42, borderRadius: RADIUS.md, backgroundColor: avatarColors.tint, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: FONT.sm, fontWeight: '700', color: avatarColors.color }}>{getInitials(student.firstName, student.lastName)}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: FONT.sm, fontWeight: '600', color: colors.textPrimary }}>{student.firstName} {student.lastName}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 3 }}>
                    <View style={{ paddingHorizontal: 8, paddingVertical: 2, borderRadius: RADIUS.pill, backgroundColor: statusConfig.bg }}>
                      <Text style={{ fontSize: FONT.xs, fontWeight: '600', color: statusConfig.color }}>{statusConfig.label}</Text>
                    </View>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  <TouchableOpacity
                    style={{ width: 36, height: 36, borderRadius: RADIUS.sm, backgroundColor: ACCENT.green.tint, alignItems: 'center', justifyContent: 'center', opacity: isMarkingItem ? 0.5 : 1 }}
                    onPress={() => markStudent(student.id, 'PRESENT')}
                    disabled={isMarkingItem}
                  >
                    <Ionicons name="checkmark" size={16} color={ACCENT.green.color} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={{ width: 36, height: 36, borderRadius: RADIUS.sm, backgroundColor: ACCENT.amber.tint, alignItems: 'center', justifyContent: 'center', opacity: isMarkingItem ? 0.5 : 1 }}
                    onPress={() => markStudent(student.id, 'LATE')}
                    disabled={isMarkingItem}
                  >
                    <Ionicons name="time" size={16} color={ACCENT.amber.color} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={{ width: 36, height: 36, borderRadius: RADIUS.sm, backgroundColor: ACCENT.red.tint, alignItems: 'center', justifyContent: 'center', opacity: isMarkingItem ? 0.5 : 1 }}
                    onPress={() => markStudent(student.id, 'ABSENT')}
                    disabled={isMarkingItem}
                  >
                    <Ionicons name="close" size={16} color={ACCENT.red.color} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          );
        }}
        contentContainerStyle={{ paddingTop: SPACING.sm, paddingBottom: BOTTOM_NAV_CLEARANCE }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.dark} />}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', paddingTop: 60 }}>
            <View style={{ width: 56, height: 56, borderRadius: RADIUS.xxl, backgroundColor: colors.bgInput, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.md }}>
              <Ionicons name="people-outline" size={28} color={colors.textMuted} />
            </View>
            <Text style={{ fontSize: FONT.sm, color: colors.textSecondary }}>No students in this class yet</Text>
          </View>
        }
      />
    </View>
  );
}
