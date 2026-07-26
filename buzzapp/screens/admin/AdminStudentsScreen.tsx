import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, FlatList, ActivityIndicator, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { attendanceApi, adminApi } from '../../src/services/api';
import { useTheme, ACCENT, SPACING, RADIUS, FONT, shadowStyle } from '../../src/context/ThemeContext';
import { ScreenHeader, EmptyState, Avatar, Badge } from '../../src/components/UIComponents';
import { BOTTOM_NAV_CLEARANCE } from '../../src/context/ThemeContext';

interface Student {
  id: number;
  firstName: string;
  lastName: string;
  className: string;
  gender: string | null;
  studentType: string | null;
}

export default function AdminStudentsScreen() {
  const { colors } = useTheme();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStudents = useCallback(async () => {
    try {
      const res = await attendanceApi.get('/api/admin/students');
      const list = Array.isArray(res.data) ? res.data : (res.data?.content || []);
      setStudents(list);
    } catch (e) {
      console.warn('Failed to load students:', e);
    }
  }, []);

  useEffect(() => {
    (async () => {
      await fetchStudents();
      setLoading(false);
    })();
  }, [fetchStudents]);

  async function onRefresh() {
    setRefreshing(true);
    await fetchStudents();
    setRefreshing(false);
  }

  function handleDelete(student: Student) {
    Alert.alert(
      'Delete Student',
      `Are you sure you want to delete ${student.firstName} ${student.lastName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await adminApi.deleteStudent(student.id);
              setStudents(prev => prev.filter(s => s.id !== student.id));
            } catch (e) {
              Alert.alert('Error', 'Failed to delete student');
            }
          },
        },
      ]
    );
  }

  function renderItem({ item }: { item: Student }) {
    const genderBadge = item.gender
      ? {
          label: item.gender === 'MALE' ? 'M' : 'F',
          color: item.gender === 'MALE' ? ACCENT.blue.color : ACCENT.purple.color,
          bg: item.gender === 'MALE' ? ACCENT.blue.tint : ACCENT.purple.tint,
        }
      : null;

    return (
      <TouchableOpacity
        style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.borderCard }, shadowStyle(colors, 'sm')]}
        onLongPress={() => handleDelete(item)}
        activeOpacity={0.7}
      >
        <Avatar name={`${item.firstName} ${item.lastName}`} size={44} />
        <View style={styles.cardBody}>
          <Text style={[styles.name, { color: colors.textPrimary }]} numberOfLines={1}>
            {item.firstName} {item.lastName}
          </Text>
          <Text style={[styles.meta, { color: colors.textSecondary }]} numberOfLines={1}>
            {item.className}
            {item.studentType ? `  ·  ${item.studentType}` : ''}
          </Text>
        </View>
        {genderBadge && <Badge label={genderBadge.label} color={genderBadge.color} bg={genderBadge.bg} />}
      </TouchableOpacity>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.bgApp }]}>
      <ScreenHeader
        title="Students"
        subtitle={`${students.length} registered`}
        rightIcon="notifications-outline"
        onRightPress={() => {}}
      />

      {loading ? (
        <ActivityIndicator size="large" color={colors.green} style={{ marginTop: 60 }} />
      ) : (
        <FlatList
          data={students}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.body}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.green} />}
          ListEmptyComponent={
            <EmptyState
              icon="people-outline"
              title="No Students Yet"
              subtitle="Register students from the Actions tab."
            />
          }
          ListFooterComponent={<View style={{ height: BOTTOM_NAV_CLEARANCE }} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { paddingHorizontal: SPACING.lg, paddingTop: SPACING.sm },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.xxl,
    borderWidth: 1,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    gap: SPACING.md,
  },
  cardBody: { flex: 1 },
  name: { fontSize: FONT.md, fontWeight: '600' },
  meta: { fontSize: FONT.sm, marginTop: 2 },
});
