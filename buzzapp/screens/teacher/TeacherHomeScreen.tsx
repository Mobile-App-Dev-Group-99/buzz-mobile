import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, ActivityIndicator, Alert, RefreshControl } from 'react-native';
import { attendanceApi } from '../../src/services/api';
import { COLORS } from '../../src/constants/tokens';

interface RosterStudent {
  id: number;
  firstName: string;
  lastName: string;
  className: string;
  todayStatus: string;
  todayLate: boolean;
}

export default function TeacherHomeScreen() {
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
    if (status === 'ARRIVED' || status === 'PRESENT') return COLORS.green;
    if (status === 'LATE') return COLORS.amber;
    if (status === 'ABSENT') return COLORS.red;
    return '#ccc';
  };

  const getStatusLabel = (status: string) => {
    if (status === 'ARRIVED' || status === 'PRESENT') return 'Present';
    if (status === 'LATE') return 'Late';
    if (status === 'ABSENT') return 'Absent';
    return 'Not Marked';
  };

  if (loading) {
    return (
      <View style={[styles.root, { alignItems: 'center', justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={COLORS.green} />
      </View>
    );
  }

  if (!className) {
    return (
      <View style={styles.root}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Attendance</Text>
        </View>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 }}>
          <Text style={{ fontSize: 16, color: COLORS.textSecondary, textAlign: 'center' }}>
            No class assigned. Ask your admin to assign you to a class.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{className}</Text>
        <Text style={styles.headerSub}>Class Roster · {roster.length} students</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statVal}>{presentCount}</Text>
            <Text style={styles.statLabel}>Present</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={[styles.statVal, { color: COLORS.amber }]}>{lateCount}</Text>
            <Text style={styles.statLabel}>Late</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={[styles.statVal, { color: '#E24B4A' }]}>{absentCount}</Text>
            <Text style={styles.statLabel}>Absent</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statVal}>{roster.length}</Text>
            <Text style={styles.statLabel}>Total</Text>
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
            <View style={styles.studentCard}>
              <View style={styles.studentInfo}>
                <View style={[styles.studentAvatar, { backgroundColor: statusColor }]}>
                  <Text style={styles.studentAvatarText}>
                    {(student.firstName?.[0] || '').toUpperCase()}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.studentName}>{student.firstName} {student.lastName}</Text>
                  <Text style={[styles.studentStatus, { color: statusColor }]}>
                    {getStatusLabel(student.todayStatus)}
                  </Text>
                </View>
              </View>
              <View style={styles.markButtons}>
                <TouchableOpacity
                  style={[styles.markBtn, styles.markBtnPresent, isMarkingItem && { opacity: 0.5 }]}
                  onPress={() => markStudent(student.id, 'PRESENT')}
                  disabled={isMarkingItem}
                >
                  <Text style={styles.markBtnText}>✓</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.markBtn, styles.markBtnLate, isMarkingItem && { opacity: 0.5 }]}
                  onPress={() => markStudent(student.id, 'LATE')}
                  disabled={isMarkingItem}
                >
                  <Text style={styles.markBtnText}>L</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.markBtn, styles.markBtnAbsent, isMarkingItem && { opacity: 0.5 }]}
                  onPress={() => markStudent(student.id, 'ABSENT')}
                  disabled={isMarkingItem}
                >
                  <Text style={styles.markBtnText}>✕</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.green} />}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', paddingTop: 60 }}>
            <Text style={{ fontSize: 14, color: COLORS.textSecondary }}>No students in this class yet</Text>
          </View>
        }
        ListFooterComponent={<View style={{ height: 30 }} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.gray },
  header: { backgroundColor: COLORS.dark, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: COLORS.white, marginBottom: 2 },
  headerSub: { fontSize: 12, color: '#888', marginBottom: 14 },
  statsRow: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: 12 },
  statItem: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: 20, fontWeight: '700', color: COLORS.white },
  statLabel: { fontSize: 10, color: '#666', marginTop: 2 },
  statDivider: { width: 0.5, backgroundColor: 'rgba(255,255,255,0.1)' },
  body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },
  studentCard: {
    backgroundColor: COLORS.white, borderRadius: 10, padding: 14,
    borderWidth: 1, borderColor: COLORS.border, marginBottom: 10,
    flexDirection: 'row', alignItems: 'center', gap: 12,
  },
  studentInfo: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  studentAvatar: { width: 38, height: 38, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  studentAvatarText: { fontSize: 14, fontWeight: '700', color: COLORS.white },
  studentName: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
  studentStatus: { fontSize: 11, fontWeight: '500', marginTop: 1 },
  markButtons: { flexDirection: 'row', gap: 6 },
  markBtn: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  markBtnPresent: { backgroundColor: COLORS.greenLight },
  markBtnLate: { backgroundColor: COLORS.amberLight },
  markBtnAbsent: { backgroundColor: COLORS.redLight },
  markBtnText: { fontSize: 13, fontWeight: '700', color: COLORS.dark },
});
