import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, ScrollView, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { attendanceApi } from '../../src/services/api';
import { useTheme } from '../../src/context/ThemeContext';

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
  const { colors } = useTheme();
  const s = styles(colors);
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
          const allList = Array.isArray(allRes.data) ? allRes.data : (allRes.data?.content || []);
          const classStudents = allList.filter((s: StudentInfo) => s.className === classRes.data.className);
          setStudents(classStudents);
        }
      } catch (e) { console.warn('Failed:', e); }
      setLoading(false);
    })();
  }, []);

  async function selectStudent(student: StudentInfo) {
    setSelectedStudent(student);
    setLoadingHistory(true);
    try {
      const res = await attendanceApi.get(`/api/attendance/student/${student.id}`);
      setHistory(res.data.slice(0, 10));
    } catch (e) { console.warn('Failed:', e); }
    setLoadingHistory(false);
  }

  const filtered = students.filter(s =>
    `${s.firstName} ${s.lastName}`.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <View style={[s.root, { alignItems: 'center', justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={colors.green} />
      </View>
    );
  }

  if (!myClass) {
    return (
      <View style={s.root}>
        <View style={s.header}>
          <Text style={s.headerTitle}>Student Lookup</Text>
        </View>
        <View style={[s.root, { alignItems: 'center', justifyContent: 'center', padding: 24 }]}>
          <Text style={s.emptyTitle}>No Class Assigned</Text>
          <Text style={s.emptySub}>Ask your admin to assign you to a class.</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={s.root}>
      <View style={s.header}>
        <Text style={s.headerTitle}>Student Lookup</Text>
        <Text style={s.headerSub}>{myClass} · {students.length} students</Text>
      </View>

      {!selectedStudent ? (
        <View style={{ flex: 1 }}>
          <View style={s.searchWrap}>
            <TextInput
              style={s.searchInput}
              placeholder="Search students..."
              placeholderTextColor={colors.textSecondary}
              value={search}
              onChangeText={setSearch}
            />
          </View>
          <ScrollView contentContainerStyle={s.listScroll} showsVerticalScrollIndicator={false}>
            {filtered.map((stu) => (
              <TouchableOpacity key={stu.id} style={s.studentRow} onPress={() => selectStudent(stu)}>
                <View style={s.avatar}>
                  <Text style={s.avatarText}>{stu.firstName.charAt(0)}{stu.lastName.charAt(0)}</Text>
                </View>
                <View style={s.studentBody}>
                  <Text style={s.studentName}>{stu.firstName} {stu.lastName}</Text>
                  <Text style={s.studentMeta}>{stu.className}</Text>
                </View>
                <Text style={s.arrow}>›</Text>
              </TouchableOpacity>
            ))}
            {filtered.length === 0 && (
              <View style={s.emptyCard}>
                <Text style={s.emptyText}>No students found</Text>
              </View>
            )}
          </ScrollView>
        </View>
      ) : (
        <ScrollView contentContainerStyle={s.detailScroll} showsVerticalScrollIndicator={false}>
          <TouchableOpacity onPress={() => setSelectedStudent(null)}>
            <Text style={s.backLink}>‹ Back to list</Text>
          </TouchableOpacity>
          <View style={s.detailCard}>
            <View style={s.detailAvatar}>
              <Text style={s.detailAvatarText}>{selectedStudent.firstName.charAt(0)}{selectedStudent.lastName.charAt(0)}</Text>
            </View>
            <Text style={s.detailName}>{selectedStudent.firstName} {selectedStudent.lastName}</Text>
            <Text style={s.detailMeta}>{selectedStudent.className}</Text>
          </View>

          <Text style={s.sectionLabel}>RECENT ATTENDANCE</Text>
          {loadingHistory ? (
            <ActivityIndicator size="small" color={colors.green} style={{ marginTop: 12 }} />
          ) : history.length === 0 ? (
            <View style={s.emptyCard}>
              <Text style={s.emptyText}>No attendance records yet</Text>
            </View>
          ) : (
            history.map((h, i) => (
              <View key={i} style={s.historyRow}>
                <View style={[s.statusDot, {
                  backgroundColor: h.status === 'ARRIVED' ? colors.green
                    : h.status === 'LATE' ? colors.amber
                    : h.status === 'DEPARTED' ? colors.blue : colors.red
                }]} />
                <View style={s.historyBody}>
                  <Text style={s.historyStatus}>{h.status}{h.late ? ' (Late)' : ''}</Text>
                  <Text style={s.historyTime}>{new Date(h.scannedAt).toLocaleDateString()} · {h.gate || '—'}</Text>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}
    </View>
  );
}

function styles(colors: any) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    header: { backgroundColor: colors.headerBg, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18 },
    headerTitle: { fontSize: 20, fontWeight: '700', color: colors.white },
    headerSub: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
    searchWrap: { padding: 14, paddingBottom: 0 },
    searchInput: { backgroundColor: colors.card, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, color: colors.textPrimary, borderWidth: 1, borderColor: colors.border },
    listScroll: { padding: 14 },
    studentRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, borderRadius: 10, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: colors.border, gap: 12 },
    avatar: { width: 40, height: 40, borderRadius: 8, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
    avatarText: { fontSize: 14, fontWeight: '700', color: colors.white },
    studentBody: { flex: 1 },
    studentName: { fontSize: 14, fontWeight: '600', color: colors.textPrimary },
    studentMeta: { fontSize: 11, color: colors.textSecondary, marginTop: 1 },
    arrow: { fontSize: 20, color: colors.textSecondary },
    emptyCard: { backgroundColor: colors.card, borderRadius: 10, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: colors.border },
    emptyText: { fontSize: 13, color: colors.textSecondary },
    emptyTitle: { fontSize: 16, fontWeight: '600', color: colors.textPrimary, marginBottom: 4 },
    emptySub: { fontSize: 13, color: colors.textSecondary, textAlign: 'center' },
    detailScroll: { padding: 14 },
    backLink: { fontSize: 14, color: colors.green, fontWeight: '600', marginBottom: 12 },
    detailCard: { backgroundColor: colors.card, borderRadius: 10, padding: 20, alignItems: 'center', marginBottom: 16, borderWidth: 1, borderColor: colors.border },
    detailAvatar: { width: 64, height: 64, borderRadius: 8, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
    detailAvatarText: { fontSize: 22, fontWeight: '700', color: colors.white },
    detailName: { fontSize: 18, fontWeight: '700', color: colors.textPrimary, marginBottom: 2 },
    detailMeta: { fontSize: 13, color: colors.textSecondary },
    sectionLabel: { fontSize: 10, fontWeight: '700', color: colors.textSecondary, letterSpacing: 0.6, marginBottom: 8, marginLeft: 4 },
    historyRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, borderRadius: 10, padding: 12, marginBottom: 6, borderWidth: 1, borderColor: colors.border, gap: 10 },
    statusDot: { width: 10, height: 10, borderRadius: 5 },
    historyBody: { flex: 1 },
    historyStatus: { fontSize: 13, fontWeight: '600', color: colors.textPrimary },
    historyTime: { fontSize: 11, color: colors.textSecondary, marginTop: 1 },
  });
}
