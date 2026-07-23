import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { attendanceApi } from '../../src/services/api';

const COLORS = {
  green: '#1D9E75', greenLight: '#E1F5EE', greenDark: '#0F6E56',
  dark: '#1a1a18', amber: '#854F0B', amberLight: '#FAEEDA',
  red: '#791F1F', redLight: '#FCEBEB', gray: '#F7F6F2',
  white: '#ffffff', textPrimary: '#1a1a18', textSecondary: '#5F5E5A',
  border: '#D8D5CC',
};

const GRADES = ['JHS 1', 'JHS 2', 'JHS 3', 'SHS 1', 'SHS 2', 'SHS 3'];
const CLASSES = ['A', 'B', 'C'];

export default function AdminAssignTeacherScreen() {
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

  if (loading) {
    return (
      <View style={[styles.root, { alignItems: 'center', justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={COLORS.green} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Assign Teacher to Class</Text>
        <Text style={styles.headerSub}>Link teachers to their class assignments</Text>
      </View>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionLabel}>TEACHERS</Text>
        {teachers.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No teachers registered yet</Text>
          </View>
        ) : (
          <View style={styles.card}>
            {teachers.map((teacher, index) => {
              const assigned = assignments[teacher.id];
              const isSelected = selectedTeacher === teacher.id;
              return (
                <View key={teacher.id}>
                  <TouchableOpacity
                    style={[styles.teacherRow, isSelected && styles.teacherRowSelected]}
                    onPress={() => setSelectedTeacher(teacher.id)}
                  >
                    <View style={styles.teacherAvatar}>
                      <Text style={styles.teacherAvatarText}>
                        {(teacher.username?.[0] || 'T').toUpperCase()}
                      </Text>
                    </View>
                    <View style={styles.teacherBody}>
                      <Text style={styles.teacherName}>{teacher.username}</Text>
                      <Text style={styles.teacherEmail}>{teacher.email}</Text>
                    </View>
                    {assigned ? (
                      <View style={styles.assignedBadge}>
                        <Text style={styles.assignedBadgeText}>{assigned}</Text>
                      </View>
                    ) : (
                      <Text style={styles.selectIcon}>{isSelected ? '◉' : '○'}</Text>
                    )}
                  </TouchableOpacity>
                  {index < teachers.length - 1 && <View style={styles.cardDivider} />}
                </View>
              );
            })}
          </View>
        )}

        {selectedTeacher && (
          <>
            <Text style={styles.sectionLabel}>GRADE</Text>
            <View style={styles.optionGrid}>
              {GRADES.map((grade) => (
                <TouchableOpacity
                  key={grade}
                  style={[styles.optionBtn, selectedGrade === grade && styles.optionBtnActive]}
                  onPress={() => setSelectedGrade(grade)}
                >
                  <Text style={[styles.optionText, selectedGrade === grade && styles.optionTextActive]}>{grade}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.sectionLabel}>CLASS</Text>
            <View style={styles.optionGrid}>
              {CLASSES.map((cls) => (
                <TouchableOpacity
                  key={cls}
                  style={[styles.optionBtn, selectedClass === cls && styles.optionBtnActive]}
                  onPress={() => setSelectedClass(cls)}
                >
                  <Text style={[styles.optionText, selectedClass === cls && styles.optionTextActive]}>{cls}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={[styles.assignBtn, saving && { opacity: 0.6 }]}
              onPress={handleAssign}
              disabled={saving}
            >
              <Text style={styles.assignBtnText}>{saving ? 'Assigning...' : 'Assign to Class'}</Text>
            </TouchableOpacity>
          </>
        )}

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.gray },
  header: { backgroundColor: COLORS.dark, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: COLORS.white, marginBottom: 4 },
  headerSub: { fontSize: 12, color: '#888' },
  body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },
  sectionLabel: { fontSize: 10, fontWeight: '700', color: '#bbb', letterSpacing: 0.6, marginBottom: 8, marginLeft: 4, marginTop: 8 },
  card: { backgroundColor: COLORS.white, borderRadius: 10, borderWidth: 1, borderColor: COLORS.border, marginBottom: 16, overflow: 'hidden' },
  emptyCard: { backgroundColor: COLORS.white, borderRadius: 10, borderWidth: 1, borderColor: COLORS.border, padding: 20, alignItems: 'center', marginBottom: 16 },
  emptyText: { fontSize: 13, color: COLORS.textSecondary },
  teacherRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  teacherRowSelected: { backgroundColor: COLORS.greenLight },
  teacherAvatar: { width: 40, height: 40, borderRadius: 8, backgroundColor: COLORS.green, alignItems: 'center', justifyContent: 'center' },
  teacherAvatarText: { fontSize: 16, fontWeight: '700', color: COLORS.white },
  teacherBody: { flex: 1 },
  teacherName: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
  teacherEmail: { fontSize: 11, color: COLORS.textSecondary, marginTop: 1 },
  selectIcon: { fontSize: 16, color: '#ccc' },
  assignedBadge: { backgroundColor: COLORS.greenLight, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  assignedBadgeText: { fontSize: 11, fontWeight: '600', color: COLORS.greenDark },
  cardDivider: { height: 1, backgroundColor: COLORS.border, marginHorizontal: 14 },
  optionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  optionBtn: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 10, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border },
  optionBtnActive: { backgroundColor: COLORS.green, borderColor: COLORS.green },
  optionText: { fontSize: 13, fontWeight: '500', color: COLORS.textPrimary },
  optionTextActive: { color: COLORS.white },
  assignBtn: { backgroundColor: COLORS.green, borderRadius: 6, padding: 16, alignItems: 'center', marginBottom: 16 },
  assignBtnText: { fontSize: 14, fontWeight: '700', color: COLORS.white },
});
