import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, ActivityIndicator, RefreshControl, Alert, TouchableOpacity } from 'react-native';
import { TabBarAwareFlatList } from '../../src/components/TabBarAwareFlatList';
import { attendanceApi, adminApi } from '../../src/services/api';
import { useTheme, SPACING, FONT, CATEGORY } from '../../src/context/ThemeContext';
import { ScreenHeader, EmptyState, Avatar, GlassCard, AuroraBackground, CategoryBadge } from '../../src/components/UIComponents';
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
    const genderCategory = item.gender === 'MALE' ? 'info' as const : 'positive' as const;
    const genderLabel = item.gender === 'MALE' ? 'M' : item.gender === 'FEMALE' ? 'F' : null;

    return (
      <GlassCard
        style={styles.card}
        onPress={() => {
          Alert.alert(
            `${item.firstName} ${item.lastName}`,
            `Class: ${item.className}\nGender: ${item.gender || 'N/A'}\nType: ${item.studentType || 'N/A'}`,
            [{ text: 'OK' }]
          );
        }}
      >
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
          <TouchableOpacity
            onPress={() => handleDelete(item)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={styles.deleteBtn}
          >
            <View style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: CATEGORY.negative.tintBg, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 14, color: CATEGORY.negative.icon, fontWeight: '700' }}>×</Text>
            </View>
          </TouchableOpacity>
        </View>
      </GlassCard>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.bgApp }]}>
      <AuroraBackground />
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
  deleteBtn: { marginLeft: SPACING.sm },
});
