import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, ActivityIndicator, Alert, RefreshControl } from 'react-native';
import { attendanceApi } from '../../src/services/api';
import { useTheme } from '../../src/context/ThemeContext';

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
  const s = styles(colors);
  const [className, setClassName] = useState('');
  const [roster, setRoster] = useState<RosterStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [marking, setMarking] = useState<number | null>(null);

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

  const getStatusColor = (status: string) => {
    if (status === 'ARRIVED' || status === 'PRESENT') return colors.green;
    if (status === 'LATE') return colors.amber;
    if (status === 'ABSENT') return colors.red;
    return colors.border;
  };

  const getStatusLabel = (status: string) => {
    if (status === 'ARRIVED' || status === 'PRESENT') return 'Present';
    if (status === 'LATE') return 'Late';
    if (status === 'ABSENT') return 'Absent';
    return 'Not Marked';
  };

  if (loading) {
    return (
      <View style={[s.root, { alignItems: 'center', justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={colors.green} />
      </View>
    );
  }

  if (!className) {
    return (
      <View style={s.root}>
        <View style={s.header}>
          <Text style={s.headerTitle}>Attendance</Text>
        </View>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 }}>
          <Text style={{ fontSize: 16, color: colors.textSecondary, textAlign: 'center' }}>
            No class assigned. Ask your admin to assign you to a class.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={s.root}>
      <View style={s.header}>
        <Text style={s.headerTitle}>{className}</Text>
        <Text style={s.headerSub}>Class Roster · {roster.length} students</Text>
        <View style={s.statsRow}>
          <View style={s.statItem}>
            <Text style={s.statVal}>{presentCount}</Text>
            <Text style={s.statLabel}>Present</Text>
          </View>
          <View style={s.statDivider} />
          <View style={s.statItem}>
            <Text style={[s.statVal, { color: colors.amber }]}>{lateCount}</Text>
            <Text style={s.statLabel}>Late</Text>
          </View>
          <View style={s.statDivider} />
          <View style={s.statItem}>
            <Text style={[s.statVal, { color: colors.red }]}>{absentCount}</Text>
            <Text style={s.statLabel}>Absent</Text>
          </View>
          <View style={s.statDivider} />
          <View style={s.statItem}>
            <Text style={s.statVal}>{roster.length}</Text>
            <Text style={s.statLabel}>Total</Text>
          </View>
        </View>
      </View>

      <FlatList
        data={roster}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item: student }) => {
          const statusColor = getStatusColor(student.todayStatus);
          const isMarkingItem = marking === student.id;
          return (
            <View style={s.studentCard}>
              <View style={s.studentInfo}>
                <View style={[s.studentAvatar, { backgroundColor: statusColor }]}>
                  <Text style={s.studentAvatarText}>
                    {(student.firstName?.[0] || '').toUpperCase()}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.studentName}>{student.firstName} {student.lastName}</Text>
                  <Text style={[s.studentStatus, { color: statusColor }]}>
                    {getStatusLabel(student.todayStatus)}
                  </Text>
                </View>
              </View>
              <View style={s.markButtons}>
                <TouchableOpacity
                  style={[s.markBtn, s.markBtnPresent, isMarkingItem && { opacity: 0.5 }]}
                  onPress={() => markStudent(student.id, 'PRESENT')}
                  disabled={isMarkingItem}
                >
                  <Text style={s.markBtnText}>✓</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.markBtn, s.markBtnLate, isMarkingItem && { opacity: 0.5 }]}
                  onPress={() => markStudent(student.id, 'LATE')}
                  disabled={isMarkingItem}
                >
                  <Text style={s.markBtnText}>L</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.markBtn, s.markBtnAbsent, isMarkingItem && { opacity: 0.5 }]}
                  onPress={() => markStudent(student.id, 'ABSENT')}
                  disabled={isMarkingItem}
                >
                  <Text style={s.markBtnText}>✕</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
        contentContainerStyle={s.body}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.green} />}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', paddingTop: 60 }}>
            <Text style={{ fontSize: 14, color: colors.textSecondary }}>No students in this class yet</Text>
          </View>
        }
        ListFooterComponent={<View style={{ height: 30 }} />}
      />
    </View>
  );
}

function styles(colors: any) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    header: { backgroundColor: colors.headerBg, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18 },
    headerTitle: { fontSize: 18, fontWeight: '700', color: colors.white, marginBottom: 2 },
    headerSub: { fontSize: 12, color: colors.textSecondary, marginBottom: 14 },
    statsRow: { flexDirection: 'row', backgroundColor: colors.inputBg, borderRadius: 12, padding: 12 },
    statItem: { flex: 1, alignItems: 'center' },
    statVal: { fontSize: 20, fontWeight: '700', color: colors.white },
    statLabel: { fontSize: 10, color: colors.textSecondary, marginTop: 2 },
    statDivider: { width: 0.5, backgroundColor: colors.border },
    body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },
    studentCard: {
      backgroundColor: colors.card, borderRadius: 10, padding: 14,
      borderWidth: 1, borderColor: colors.border, marginBottom: 10,
      flexDirection: 'row', alignItems: 'center', gap: 12,
    },
    studentInfo: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
    studentAvatar: { width: 38, height: 38, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
    studentAvatarText: { fontSize: 14, fontWeight: '700', color: colors.white },
    studentName: { fontSize: 13, fontWeight: '600', color: colors.textPrimary },
    studentStatus: { fontSize: 11, fontWeight: '500', marginTop: 1 },
    markButtons: { flexDirection: 'row', gap: 6 },
    markBtn: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
    markBtnPresent: { backgroundColor: colors.greenLight },
    markBtnLate: { backgroundColor: colors.amberLight },
    markBtnAbsent: { backgroundColor: colors.redLight },
    markBtnText: { fontSize: 13, fontWeight: '700', color: colors.textPrimary },
  });
}
