import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { attendanceApi } from '../../src/services/api';
import { useTheme, ACCENT, SPACING, RADIUS, FONT, shadowStyle, BOTTOM_NAV_CLEARANCE } from '../../src/context/ThemeContext';
import { ScreenHeader, Card, PrimaryButton, Chip, EmptyState } from '../../src/components/UIComponents';

const GRADES = ['JHS 1', 'JHS 2', 'JHS 3', 'SHS 1', 'SHS 2', 'SHS 3'];
const CLASSES = ['A', 'B', 'C'];

export default function AdminAssignTeacherScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<any>();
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
      <View style={[styles.root, { backgroundColor: colors.bgApp, alignItems: 'center', justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={colors.green} />
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.bgApp }]}>
      <ScreenHeader
        title="Assign Class"
        subtitle="Link teachers to their class assignments"
        leftIcon="arrow-back"
        onLeftPress={() => navigation.goBack()}
      />

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Teachers</Text>
        {teachers.length === 0 ? (
          <EmptyState
            icon="school-outline"
            title="No Teachers Yet"
            subtitle="Register teachers from the Actions tab first."
          />
        ) : (
          <Card style={{ overflow: 'hidden' }}>
            {teachers.map((teacher, index) => {
              const assigned = assignments[teacher.id];
              const isSelected = selectedTeacher === teacher.id;
              return (
                <TouchableOpacity
                  key={teacher.id}
                  style={[
                    styles.teacherRow,
                    isSelected && { backgroundColor: ACCENT.green.tint },
                    index < teachers.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.borderCard },
                  ]}
                  onPress={() => setSelectedTeacher(teacher.id)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.teacherAvatar, { backgroundColor: isSelected ? ACCENT.green.color : colors.bgInput }]}>
                    <Ionicons
                      name="person-outline"
                      size={20}
                      color={isSelected ? '#FFFFFF' : colors.textSecondary}
                    />
                  </View>
                  <View style={styles.teacherBody}>
                    <Text style={[styles.teacherName, { color: colors.textPrimary }]}>{teacher.username}</Text>
                    <Text style={[styles.teacherEmail, { color: colors.textSecondary }]}>{teacher.email}</Text>
                  </View>
                  {assigned ? (
                    <View style={[styles.assignedBadge, { backgroundColor: ACCENT.green.tint }]}>
                      <Text style={[styles.assignedBadgeText, { color: ACCENT.green.color }]}>{assigned}</Text>
                    </View>
                  ) : (
                    <View style={[styles.radio, { borderColor: isSelected ? ACCENT.green.color : colors.borderInput, backgroundColor: isSelected ? ACCENT.green.tint : 'transparent' }]}>
                      {isSelected && <View style={[styles.radioDot, { backgroundColor: ACCENT.green.color }]} />}
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </Card>
        )}

        {selectedTeacher && (
          <>
            <Text style={[styles.sectionLabel, { color: colors.textMuted, marginTop: SPACING.xl }]}>Grade</Text>
            <View style={styles.optionGrid}>
              {GRADES.map((grade) => (
                <Chip
                  key={grade}
                  label={grade}
                  active={selectedGrade === grade}
                  onPress={() => setSelectedGrade(grade)}
                />
              ))}
            </View>

            <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Class</Text>
            <View style={styles.optionGrid}>
              {CLASSES.map((cls) => (
                <Chip
                  key={cls}
                  label={cls}
                  active={selectedClass === cls}
                  onPress={() => setSelectedClass(cls)}
                />
              ))}
            </View>

            <PrimaryButton
              title={saving ? 'Assigning...' : 'Assign to Class'}
              onPress={handleAssign}
              disabled={saving}
              loading={saving}
              icon="swap-horizontal-outline"
            />
          </>
        )}

        <View style={{ height: BOTTOM_NAV_CLEARANCE }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { flex: 1, paddingHorizontal: SPACING.lg, paddingTop: SPACING.sm },
  sectionLabel: {
    fontSize: FONT.xs,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: SPACING.md,
    marginLeft: SPACING.xs,
  },
  teacherRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  teacherAvatar: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  teacherBody: { flex: 1 },
  teacherName: { fontSize: FONT.sm, fontWeight: '600' },
  teacherEmail: { fontSize: FONT.xs, marginTop: 2 },
  assignedBadge: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.sm,
  },
  assignedBadgeText: { fontSize: FONT.xs, fontWeight: '600' },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  optionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.xl,
  },
});
