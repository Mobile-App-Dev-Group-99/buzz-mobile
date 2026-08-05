import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, ActivityIndicator, RefreshControl, Alert, TouchableOpacity } from 'react-native';
import { TabBarAwareFlatList } from '../../src/components/TabBarAwareFlatList';
import { attendanceApi } from '../../src/services/api';
import { useTheme, SPACING, FONT, CATEGORY } from '../../src/context/ThemeContext';
import { ScreenHeader, EmptyState, Avatar, GlassCard, AuroraBackground } from '../../src/components/UIComponents';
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
      `Are you sure you want to delete ${teacher.username}?`,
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
  deleteBtn: { marginLeft: SPACING.sm },
});