import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, ScrollView, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { attendanceApi } from '../../src/services/api';
import { useTheme, ACCENT, SPACING, RADIUS, FONT, shadowStyle, BOTTOM_NAV_CLEARANCE } from '../../src/context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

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
          const studentsRes = await attendanceApi.get(`/api/attendance/class/${encodeURIComponent(classRes.data.className)}/roster`);
          const rosterList = Array.isArray(studentsRes.data) ? studentsRes.data : [];
          setStudents(rosterList.map((s: any) => ({
            id: s.id,
            firstName: s.firstName,
            lastName: s.lastName,
            className: s.className,
          })));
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

  const getInitials = (first: string, last: string) => {
    return `${(first?.[0] || '').toUpperCase()}${(last?.[0] || '').toUpperCase()}`;
  };

  const getAvatarColor = (first: string) => {
    const palette = [ACCENT.green, ACCENT.blue, ACCENT.purple, ACCENT.orange, ACCENT.teal];
    const charCode = (first?.[0] || 'A').charCodeAt(0);
    return palette[charCode % palette.length];
  };

  const getStatusConfig = (status: string, late: boolean) => {
    if (status === 'ARRIVED') return { bg: ACCENT.green.tint, color: ACCENT.green.color, label: 'Arrived', icon: 'checkmark-circle-outline' as const };
    if (status === 'LATE' || late) return { bg: ACCENT.amber.tint, color: ACCENT.amber.color, label: 'Late', icon: 'time-outline' as const };
    if (status === 'DEPARTED') return { bg: ACCENT.blue.tint, color: ACCENT.blue.color, label: 'Departed', icon: 'arrow-forward-outline' as const };
    return { bg: ACCENT.red.tint, color: ACCENT.red.color, label: 'Absent', icon: 'close-circle-outline' as const };
  };

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bgApp, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={colors.dark} />
      </View>
    );
  }

  if (!myClass) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bgApp }}>
        <View style={{ paddingHorizontal: SPACING.xl, paddingTop: SPACING.xl, paddingBottom: SPACING.lg }}>
          <Text style={{ fontSize: FONT.title, fontWeight: '700', color: colors.textPrimary, letterSpacing: -0.5 }}>Student Lookup</Text>
        </View>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <View style={{ width: 56, height: 56, borderRadius: RADIUS.xxl, backgroundColor: colors.bgInput, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.lg }}>
            <Ionicons name="search-outline" size={28} color={colors.textMuted} />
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
        <Text style={{ fontSize: FONT.title, fontWeight: '700', color: colors.textPrimary, letterSpacing: -0.5 }}>Student Lookup</Text>
        <Text style={{ fontSize: FONT.sm, color: colors.textSecondary, marginTop: SPACING.xs }}>{myClass} · {students.length} students</Text>
      </View>

      {!selectedStudent ? (
        <View style={{ flex: 1 }}>
          <View style={{ paddingHorizontal: SPACING.xl, marginBottom: SPACING.md }}>
            <View style={{ height: 52, flexDirection: 'row', alignItems: 'center', backgroundColor: colors.bgCard, borderRadius: RADIUS.md, borderWidth: 1.5, borderColor: colors.borderInput, paddingHorizontal: SPACING.lg, gap: SPACING.sm }}>
              <Ionicons name="search" size={18} color={colors.textMuted} />
              <TextInput
                style={{ flex: 1, fontSize: FONT.sm, color: colors.textPrimary, padding: 0 }}
                placeholder="Search students..."
                placeholderTextColor={colors.textMuted}
                value={search}
                onChangeText={setSearch}
              />
              {search.length > 0 && (
                <TouchableOpacity onPress={() => setSearch('')}>
                  <Ionicons name="close-circle" size={18} color={colors.textMuted} />
                </TouchableOpacity>
              )}
            </View>
          </View>

          <ScrollView contentContainerStyle={{ paddingHorizontal: SPACING.xl, paddingBottom: BOTTOM_NAV_CLEARANCE }} showsVerticalScrollIndicator={false}>
            {filtered.map((stu) => {
              const avatarColors = getAvatarColor(stu.firstName);
              return (
                <TouchableOpacity key={stu.id} style={{ backgroundColor: colors.bgCard, borderRadius: RADIUS.xxl, padding: SPACING.xl, borderWidth: 1, borderColor: colors.borderCard, marginBottom: SPACING.sm, flexDirection: 'row', alignItems: 'center', gap: SPACING.md, ...shadowStyle(colors, 'sm') }} onPress={() => selectStudent(stu)}>
                  <View style={{ width: 42, height: 42, borderRadius: RADIUS.sm, backgroundColor: avatarColors.tint, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontSize: FONT.sm, fontWeight: '700', color: avatarColors.color }}>{getInitials(stu.firstName, stu.lastName)}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: FONT.sm, fontWeight: '600', color: colors.textPrimary }}>{stu.firstName} {stu.lastName}</Text>
                    <Text style={{ fontSize: FONT.xs, color: colors.textSecondary, marginTop: 2 }}>{stu.className}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
                </TouchableOpacity>
              );
            })}
            {filtered.length === 0 && (
              <View style={{ backgroundColor: colors.bgCard, borderRadius: RADIUS.xxl, padding: SPACING.xxl, alignItems: 'center', borderWidth: 1, borderColor: colors.borderCard }}>
                <Ionicons name="search-outline" size={32} color={colors.textMuted} />
                <Text style={{ fontSize: FONT.sm, color: colors.textSecondary, marginTop: SPACING.md }}>No students found</Text>
              </View>
            )}
          </ScrollView>
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ paddingHorizontal: SPACING.xl, paddingBottom: BOTTOM_NAV_CLEARANCE }} showsVerticalScrollIndicator={false}>
          <TouchableOpacity onPress={() => setSelectedStudent(null)} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: SPACING.lg }}>
            <Ionicons name="chevron-back" size={18} color={colors.dark} />
            <Text style={{ fontSize: FONT.sm, color: colors.dark, fontWeight: '600' }}>Back to list</Text>
          </TouchableOpacity>

          <View style={{ backgroundColor: colors.bgCard, borderRadius: RADIUS.xxl, padding: SPACING.xxl, alignItems: 'center', marginBottom: SPACING.xl, borderWidth: 1, borderColor: colors.borderCard, ...shadowStyle(colors, 'md') }}>
            <View style={{ width: 64, height: 64, borderRadius: RADIUS.lg, backgroundColor: ACCENT.green.tint, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.md }}>
              <Text style={{ fontSize: FONT.xxl, fontWeight: '700', color: ACCENT.green.color }}>{getInitials(selectedStudent.firstName, selectedStudent.lastName)}</Text>
            </View>
            <Text style={{ fontSize: FONT.lg, fontWeight: '700', color: colors.textPrimary, marginBottom: 4 }}>{selectedStudent.firstName} {selectedStudent.lastName}</Text>
            <Text style={{ fontSize: FONT.sm, color: colors.textSecondary }}>{selectedStudent.className}</Text>
          </View>

          <Text style={{ fontSize: FONT.xs, fontWeight: '700', color: colors.textSecondary, letterSpacing: 0.6, marginBottom: SPACING.md, marginLeft: 4 }}>RECENT ATTENDANCE</Text>

          {loadingHistory ? (
            <ActivityIndicator size="small" color={colors.dark} style={{ marginTop: SPACING.xl }} />
          ) : history.length === 0 ? (
            <View style={{ backgroundColor: colors.bgCard, borderRadius: RADIUS.xxl, padding: SPACING.xxl, alignItems: 'center', borderWidth: 1, borderColor: colors.borderCard }}>
              <Ionicons name="document-text-outline" size={32} color={colors.textMuted} />
              <Text style={{ fontSize: FONT.sm, color: colors.textSecondary, marginTop: SPACING.md }}>No attendance records yet</Text>
            </View>
          ) : (
            history.map((h, i) => {
              const statusConfig = getStatusConfig(h.status, h.late);
              return (
                <View key={i} style={{ backgroundColor: colors.bgCard, borderRadius: RADIUS.xxl, padding: SPACING.xl, borderWidth: 1, borderColor: colors.borderCard, marginBottom: SPACING.sm, flexDirection: 'row', alignItems: 'center', gap: SPACING.md, ...shadowStyle(colors, 'sm') }}>
                  <View style={{ width: 36, height: 36, borderRadius: RADIUS.sm, backgroundColor: statusConfig.bg, alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name={statusConfig.icon} size={18} color={statusConfig.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: FONT.sm, fontWeight: '600', color: colors.textPrimary }}>{statusConfig.label}{h.late ? ' (Late)' : ''}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
                      <Ionicons name="calendar-outline" size={12} color={colors.textSecondary} />
                      <Text style={{ fontSize: FONT.xs, color: colors.textSecondary }}>{new Date(h.scannedAt).toLocaleDateString()}</Text>
                      <Ionicons name="location-outline" size={12} color={colors.textSecondary} />
                      <Text style={{ fontSize: FONT.xs, color: colors.textSecondary }}>{h.gate || '—'}</Text>
                    </View>
                  </View>
                  <Text style={{ fontSize: FONT.xs, color: colors.textMuted }}>{new Date(h.scannedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
                </View>
              );
            })
          )}
        </ScrollView>
      )}
    </View>
  );
}
