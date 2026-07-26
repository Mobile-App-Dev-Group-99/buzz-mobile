import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { attendanceApi } from '../../src/services/api';
import { useTheme } from '../../src/context/ThemeContext';

const GRADES = ['JHS 1', 'JHS 2', 'JHS 3', 'SHS 1', 'SHS 2', 'SHS 3'];
const CLASSES = ['A', 'B', 'C'];

export default function AdminAssignTeacherScreen() {
  const { colors } = useTheme();
  const [teachers, setTeachers] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<Record<number, string>>({});
  const [selectedTeacher, setSelectedTeacher] = useState<number | null>(null);
  const [selectedGrade, setSelectedGrade] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    try {
      const [teachersRes, classesRes] = await Promise.all([
        attendanceApi.get('/api/admin/teachers'),
        attendanceApi.get('/api/admin/teacher-classes'),
      ]);
      const teacherList = teachersRes.data || [];
      setTeachers(teacherList);

      const classList = classesRes.data || [];
      const map: Record<number, string> = {};
      classList.forEach((tc: any) => {
        map[tc.teacherUserId] = tc.className;
      });
      setAssignments(map);
    } catch (e) {
      console.log('Load error:', e);
    }
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const handleAssign = async () => {
    if (!selectedTeacher || !selectedGrade || !selectedClass) {
      Alert.alert('Error', 'Select a teacher, grade, and class');
      return;
    }
    const className = `${selectedGrade} ${selectedClass}`;
    setSaving(true);
    try {
      await attendanceApi.post('/api/admin/teacher-class', {
        teacherUserId: selectedTeacher,
        className,
      });
      Alert.alert('Success', `Assigned to ${className}`);
      setSelectedTeacher(null);
      setSelectedGrade('');
      setSelectedClass('');
      loadData();
    } catch (e: any) {
      Alert.alert('Error', e?.response?.data?.message || 'Failed to assign');
    }
    setSaving(false);
  };

  const s = styles(colors);

  if (loading) {
    return (
      <View style={[s.root, { alignItems: 'center', justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={colors.green} />
      </View>
    );
  }

  return (
    <View style={s.root}>
      <View style={s.header}>
        <Text style={s.headerTitle}>Assign Teacher to Class</Text>
        <Text style={s.headerSub}>Link teachers to their class assignments</Text>
      </View>

      <ScrollView style={s.body} showsVerticalScrollIndicator={false}>
        <Text style={s.sectionLabel}>TEACHERS</Text>
        {teachers.length === 0 ? (
          <View style={s.emptyCard}>
            <Text style={s.emptyText}>No teachers registered yet</Text>
          </View>
        ) : (
          <View style={s.card}>
            {teachers.map((teacher, index) => {
              const assigned = assignments[teacher.id];
              const isSelected = selectedTeacher === teacher.id;
              return (
                <View key={teacher.id}>
                  <TouchableOpacity
                    style={[s.teacherRow, isSelected && s.teacherRowSelected]}
                    onPress={() => setSelectedTeacher(teacher.id)}
                  >
                    <View style={s.teacherAvatar}>
                      <Text style={s.teacherAvatarText}>
                        {(teacher.username?.[0] || 'T').toUpperCase()}
                      </Text>
                    </View>
                    <View style={s.teacherBody}>
                      <Text style={s.teacherName}>{teacher.username}</Text>
                      <Text style={s.teacherEmail}>{teacher.email}</Text>
                    </View>
                    {assigned ? (
                      <View style={s.assignedBadge}>
                        <Text style={s.assignedBadgeText}>{assigned}</Text>
                      </View>
                    ) : (
                      <Text style={s.selectIcon}>{isSelected ? '◉' : '○'}</Text>
                    )}
                  </TouchableOpacity>
                  {index < teachers.length - 1 && <View style={s.cardDivider} />}
                </View>
              );
            })}
          </View>
        )}

        {selectedTeacher && (
          <>
            <Text style={s.sectionLabel}>GRADE</Text>
            <View style={s.optionGrid}>
              {GRADES.map((grade) => (
                <TouchableOpacity
                  key={grade}
                  style={[s.optionBtn, selectedGrade === grade && s.optionBtnActive]}
                  onPress={() => setSelectedGrade(grade)}
                >
                  <Text style={[s.optionText, selectedGrade === grade && s.optionTextActive]}>{grade}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={s.sectionLabel}>CLASS</Text>
            <View style={s.optionGrid}>
              {CLASSES.map((cls) => (
                <TouchableOpacity
                  key={cls}
                  style={[s.optionBtn, selectedClass === cls && s.optionBtnActive]}
                  onPress={() => setSelectedClass(cls)}
                >
                  <Text style={[s.optionText, selectedClass === cls && s.optionTextActive]}>{cls}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={[s.assignBtn, saving && { opacity: 0.6 }]}
              onPress={handleAssign}
              disabled={saving}
            >
              <Text style={s.assignBtnText}>{saving ? 'Assigning...' : 'Assign to Class'}</Text>
            </TouchableOpacity>
          </>
        )}

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

function styles(colors: any) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    header: { backgroundColor: colors.headerBg, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18 },
    headerTitle: { fontSize: 18, fontWeight: '700', color: colors.white, marginBottom: 4 },
    headerSub: { fontSize: 12, color: '#888' },
    body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },
    sectionLabel: { fontSize: 10, fontWeight: '700', color: '#bbb', letterSpacing: 0.6, marginBottom: 8, marginLeft: 4, marginTop: 8 },
    card: { backgroundColor: colors.card, borderRadius: 10, borderWidth: 1, borderColor: colors.border, marginBottom: 16, overflow: 'hidden' },
    emptyCard: { backgroundColor: colors.card, borderRadius: 10, borderWidth: 1, borderColor: colors.border, padding: 20, alignItems: 'center', marginBottom: 16 },
    emptyText: { fontSize: 13, color: colors.textSecondary },
    teacherRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
    teacherRowSelected: { backgroundColor: colors.greenLight },
    teacherAvatar: { width: 40, height: 40, borderRadius: 8, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
    teacherAvatarText: { fontSize: 16, fontWeight: '700', color: colors.white },
    teacherBody: { flex: 1 },
    teacherName: { fontSize: 13, fontWeight: '600', color: colors.textPrimary },
    teacherEmail: { fontSize: 11, color: colors.textSecondary, marginTop: 1 },
    selectIcon: { fontSize: 16, color: '#ccc' },
    assignedBadge: { backgroundColor: colors.greenLight, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
    assignedBadgeText: { fontSize: 11, fontWeight: '600', color: colors.greenDark },
    cardDivider: { height: 1, backgroundColor: colors.border, marginHorizontal: 14 },
    optionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
    optionBtn: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 10, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
    optionBtnActive: { backgroundColor: colors.green, borderColor: colors.green },
    optionText: { fontSize: 13, fontWeight: '500', color: colors.textPrimary },
    optionTextActive: { color: colors.white },
    assignBtn: { backgroundColor: colors.green, borderRadius: 6, padding: 16, alignItems: 'center', marginBottom: 16 },
    assignBtnText: { fontSize: 14, fontWeight: '700', color: colors.white },
  });
}
