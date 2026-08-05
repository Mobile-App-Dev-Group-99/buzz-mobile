import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { TabBarAwareFlatList } from '../../src/components/TabBarAwareFlatList';
import { attendanceApi } from '../../src/services/api';
import { useTheme, SPACING, FONT } from '../../src/context/ThemeContext';
import { ScreenHeader, EmptyState, Avatar, GlassCard, AuroraBackground } from '../../src/components/UIComponents';
import { OverflowMenu, UserDetailModal, type UserInfo } from '../../src/components/AdminUserMenu';
import { BOTTOM_NAV_CLEARANCE } from '../../src/context/ThemeContext';

interface Teacher {
  id: number;
  username: string;
  email: string;
  className: string | null;
}

export default function AdminTeachersScreen() {
  const { colors } = useTheme();
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [detail, setDetail] = useState<UserInfo | null>(null);

  const fetchTeachers = useCallback(async () => {
    try {
      const res = await attendanceApi.get('/api/admin/teachers');
      const list = Array.isArray(res.data) ? res.data : (res.data?.content || []);
      setTeachers(list);
    } catch (e) {
      console.warn('Failed to load teachers:', e);
    }
  }, []);

  useEffect(() => {
    (async () => {
      await fetchTeachers();
      setLoading(false);
    })();
  }, [fetchTeachers]);

  async function onRefresh() {
    setRefreshing(true);
    await fetchTeachers();
    setRefreshing(false);
  }

  function handleDelete(teacher: Teacher) {
    Alert.alert(
      'Delete Teacher',
      `Are you sure you want to permanently delete ${teacher.username}? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await attendanceApi.delete(`/api/admin/teacher/${teacher.id}`);
              setTeachers(prev => prev.filter(t => t.id !== teacher.id));
            } catch (e) {
              Alert.alert('Error', 'Failed to delete teacher');
            }
          },
        },
      ]
    );
  }

  function openDetail(teacher: Teacher) {
    setDetail({
      title: teacher.username,
      rows: [
        { label: 'Teacher ID', value: String(teacher.id) },
        { label: 'Email', value: teacher.email || '—' },
        { label: 'Class', value: teacher.className || 'No class assigned' },
      ],
    });
  }

  function renderItem({ item }: { item: Teacher }) {
    return (
      <GlassCard style={styles.card}>
        <View style={styles.cardInner}>
          <Avatar name={item.username} size={44} />
          <View style={styles.cardBody}>
            <Text style={[styles.name, { color: colors.textPrimary }]} numberOfLines={1}>
              {item.username}
            </Text>
            <Text style={[styles.meta, { color: colors.textSecondary }]} numberOfLines={1}>
              {item.className ? `Class: ${item.className}` : 'No class assigned'}
            </Text>
            <Text style={[styles.meta, { color: colors.textSecondary }]} numberOfLines={1}>{item.email}</Text>
          </View>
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
        title="Teachers"
        subtitle={`${teachers.length} registered`}
        rightIcon="notifications-outline"
        onRightPress={() => Alert.alert('Notifications', 'No new notifications')}
      />

      {loading ? (
        <ActivityIndicator size="large" color={colors.green} style={{ marginTop: 60 }} />
      ) : (
        <TabBarAwareFlatList
          data={teachers}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.body}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.green} />}
          ListEmptyComponent={
            <EmptyState
              icon="graduation-cap-outline"
              title="No Teachers Yet"
              subtitle="Register teachers from the Actions tab."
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