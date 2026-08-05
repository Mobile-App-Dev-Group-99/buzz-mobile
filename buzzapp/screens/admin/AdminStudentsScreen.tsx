import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { TabBarAwareFlatList } from '../../src/components/TabBarAwareFlatList';
import { attendanceApi, adminApi } from '../../src/services/api';
import { useTheme, SPACING, FONT, CATEGORY } from '../../src/context/ThemeContext';
import { ScreenHeader, EmptyState, Avatar, GlassCard, AuroraBackground, CategoryBadge } from '../../src/components/UIComponents';
import { OverflowMenu, UserDetailModal, type UserInfo } from '../../src/components/AdminUserMenu';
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
  const [detail, setDetail] = useState<UserInfo | null>(null);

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
      `Are you sure you want to permanently delete ${student.firstName} ${student.lastName}? This action cannot be undone.`,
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

  function openDetail(student: Student) {
    setDetail({
      title: `${student.firstName} ${student.lastName}`,
      rows: [
        { label: 'Student ID', value: String(student.id) },
        { label: 'Class', value: student.className || '—' },
        { label: 'Gender', value: student.gender || '—' },
        { label: 'Student Type', value: student.studentType || '—' },
      ],
    });
  }

  function renderItem({ item }: { item: Student }) {
    const genderCategory = item.gender === 'MALE' ? 'info' as const : 'positive' as const;
    const genderLabel = item.gender === 'MALE' ? 'M' : item.gender === 'FEMALE' ? 'F' : null;

    return (
      <GlassCard style={styles.card}>
        <View style={styles.cardInner}>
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
          {genderLabel && <CategoryBadge category={genderCategory} label={genderLabel} size="sm" showPulse={false} />}
          <OverflowMenu
            onView={() => openDetail(item)}
            onDelete={() => handleDelete(item)}
          />
        </View>
      </GlassCard>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.bgApp }]}>
      <AuroraBackground />
      <UserDetailModal visible={!!detail} user={detail} onClose={() => setDetail(null)} />
      <ScreenHeader
        title="Students"
        subtitle={`${students.length} registered`}
        rightIcon="notifications-outline"
        onRightPress={() => Alert.alert('Notifications', 'No new notifications')}
      />

      {loading ? (
        <ActivityIndicator size="large" color={colors.green} style={{ marginTop: 60 }} />
      ) : (
        <TabBarAwareFlatList
          data={students}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.body}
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
    marginBottom: SPACING.md,
  },
  cardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  cardBody: { flex: 1 },
  name: { fontSize: FONT.md, fontWeight: '600' },
  meta: { fontSize: FONT.sm, marginTop: 2 },
});
