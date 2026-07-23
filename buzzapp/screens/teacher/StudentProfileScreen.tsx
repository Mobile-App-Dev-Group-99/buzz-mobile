import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, ScrollView, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { attendanceApi } from '../../src/services/api';

const COLORS = {
  green: '#1D9E75', greenLight: '#E1F5EE', greenDark: '#0F6E56',
  dark: '#1a1a18', amber: '#854F0B',
  red: '#791F1F', redLight: '#FCEBEB',
  gray: '#F7F6F2', white: '#ffffff',
  textPrimary: '#1a1a18', textSecondary: '#5F5E5A',
  border: '#D8D5CC',
};

interface StudentAttendance {
  scanType: string;
  status: string;
  late: boolean;
  scannedAt: string;
  gate: string;
}

interface StudentInfo {
  id: number;
  firstName: string;
  lastName: string;
  className: string;
}

export default function TeacherStudentProfileScreen() {
  const [myClass, setMyClass] = useState('');
  const [students, setStudents] = useState<StudentInfo[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<StudentInfo | null>(null);
  const [history, setHistory] = useState<StudentAttendance[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const classRes = await attendanceApi.get('/api/teacher/me/class');
        if (classRes.data.assigned && classRes.data.className) {
          setMyClass(classRes.data.className);
          const studentsRes = await attendanceApi.get(`/api/attendance/class/${encodeURIComponent(classRes.data.className)}/today`);
          const allRes = await attendanceApi.get('/api/admin/students');
          const classStudents = allRes.data.filter((s: StudentInfo) => s.className === classRes.data.className);
          setStudents(classStudents);
        }
      } catch (e) { }
      setLoading(false);
    })();
  }, []);

  async function selectStudent(student: StudentInfo) {
    setSelectedStudent(student);
    setLoadingHistory(true);
    try {
      const res = await attendanceApi.get(`/api/attendance/student/${student.id}`);
      setHistory(res.data.slice(0, 10));
    } catch (e) { }
    setLoadingHistory(false);
  }

  const filtered = students.filter(s =>
    `${s.firstName} ${s.lastName}`.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <View style={[styles.root, { alignItems: 'center', justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={COLORS.green} />
      </View>
    );
  }

  if (!myClass) {
    return (
      <View style={styles.root}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Student Lookup</Text>
        </View>
        <View style={[styles.root, { alignItems: 'center', justifyContent: 'center', padding: 24 }]}>
          <Text style={styles.emptyTitle}>No Class Assigned</Text>
          <Text style={styles.emptySub}>Ask your admin to assign you to a class.</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Student Lookup</Text>
        <Text style={styles.headerSub}>{myClass} · {students.length} students</Text>
      </View>

      {!selectedStudent ? (
        <View style={{ flex: 1 }}>
          <View style={styles.searchWrap}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search students..."
              placeholderTextColor="#999"
              value={search}
              onChangeText={setSearch}
            />
          </View>
          <ScrollView contentContainerStyle={styles.listScroll} showsVerticalScrollIndicator={false}>
            {filtered.map((s) => (
              <TouchableOpacity key={s.id} style={styles.studentRow} onPress={() => selectStudent(s)}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{s.firstName.charAt(0)}{s.lastName.charAt(0)}</Text>
                </View>
                <View style={styles.studentBody}>
                  <Text style={styles.studentName}>{s.firstName} {s.lastName}</Text>
                  <Text style={styles.studentMeta}>{s.className}</Text>
                </View>
                <Text style={styles.arrow}>›</Text>
              </TouchableOpacity>
            ))}
            {filtered.length === 0 && (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyText}>No students found</Text>
              </View>
            )}
          </ScrollView>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.detailScroll} showsVerticalScrollIndicator={false}>
          <TouchableOpacity onPress={() => setSelectedStudent(null)}>
            <Text style={styles.backLink}>‹ Back to list</Text>
          </TouchableOpacity>
          <View style={styles.detailCard}>
            <View style={styles.detailAvatar}>
              <Text style={styles.detailAvatarText}>{selectedStudent.firstName.charAt(0)}{selectedStudent.lastName.charAt(0)}</Text>
            </View>
            <Text style={styles.detailName}>{selectedStudent.firstName} {selectedStudent.lastName}</Text>
            <Text style={styles.detailMeta}>{selectedStudent.className}</Text>
          </View>

          <Text style={styles.sectionLabel}>RECENT ATTENDANCE</Text>
          {loadingHistory ? (
            <ActivityIndicator size="small" color={COLORS.green} style={{ marginTop: 12 }} />
          ) : history.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No attendance records yet</Text>
            </View>
          ) : (
            history.map((h, i) => (
              <View key={i} style={styles.historyRow}>
                <View style={[styles.statusDot, {
                  backgroundColor: h.status === 'ARRIVED' ? COLORS.green
                    : h.status === 'LATE' ? COLORS.amber
                    : h.status === 'DEPARTED' ? '#4A90D9' : COLORS.red
                }]} />
                <View style={styles.historyBody}>
                  <Text style={styles.historyStatus}>{h.status}{h.late ? ' (Late)' : ''}</Text>
                  <Text style={styles.historyTime}>{new Date(h.scannedAt).toLocaleDateString()} · {h.gate || '—'}</Text>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.gray },
  header: { backgroundColor: COLORS.dark, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18 },
  headerTitle: { fontSize: 20, fontWeight: '700', color: COLORS.white },
  headerSub: { fontSize: 12, color: '#888', marginTop: 2 },
  searchWrap: { padding: 14, paddingBottom: 0 },
  searchInput: { backgroundColor: COLORS.white, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, color: COLORS.textPrimary, borderWidth: 1, borderColor: COLORS.border },
  listScroll: { padding: 14 },
  studentRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 10, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: COLORS.border, gap: 12 },
  avatar: { width: 40, height: 40, borderRadius: 8, backgroundColor: COLORS.green, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 14, fontWeight: '700', color: COLORS.white },
  studentBody: { flex: 1 },
  studentName: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  studentMeta: { fontSize: 11, color: COLORS.textSecondary, marginTop: 1 },
  arrow: { fontSize: 20, color: '#ccc' },
  emptyCard: { backgroundColor: COLORS.white, borderRadius: 10, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: COLORS.border },
  emptyText: { fontSize: 13, color: COLORS.textSecondary },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 4 },
  emptySub: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center' },
  detailScroll: { padding: 14 },
  backLink: { fontSize: 14, color: COLORS.green, fontWeight: '600', marginBottom: 12 },
  detailCard: { backgroundColor: COLORS.white, borderRadius: 10, padding: 20, alignItems: 'center', marginBottom: 16, borderWidth: 1, borderColor: COLORS.border },
  detailAvatar: { width: 64, height: 64, borderRadius: 8, backgroundColor: COLORS.green, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  detailAvatarText: { fontSize: 22, fontWeight: '700', color: COLORS.white },
  detailName: { fontSize: 18, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 2 },
  detailMeta: { fontSize: 13, color: COLORS.textSecondary },
  sectionLabel: { fontSize: 10, fontWeight: '700', color: '#bbb', letterSpacing: 0.6, marginBottom: 8, marginLeft: 4 },
  historyRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 10, padding: 12, marginBottom: 6, borderWidth: 1, borderColor: COLORS.border, gap: 10 },
  statusDot: { width: 10, height: 10, borderRadius: 5 },
  historyBody: { flex: 1 },
  historyStatus: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
  historyTime: { fontSize: 11, color: COLORS.textSecondary, marginTop: 1 },
});
