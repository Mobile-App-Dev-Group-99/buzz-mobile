import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, ActivityIndicator, RefreshControl, Alert, TouchableOpacity } from 'react-native';
import { TabBarAwareFlatList } from '../../src/components/TabBarAwareFlatList';
import { attendanceApi } from '../../src/services/api';
import { useTheme, SPACING, FONT, CATEGORY } from '../../src/context/ThemeContext';
import { ScreenHeader, EmptyState, Avatar, GlassCard, AuroraBackground } from '../../src/components/UIComponents';
import { BOTTOM_NAV_CLEARANCE } from '../../src/context/ThemeContext';

interface Parent {
  id: number;
  firstName: string;
  lastName: string;
  phone: string | null;
}

export default function AdminParentsScreen() {
  const { colors } = useTheme();
  const [parents, setParents] = useState<Parent[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchParents = useCallback(async () => {
    try {
      const res = await attendanceApi.get('/api/admin/parents');
      const list = Array.isArray(res.data) ? res.data : (res.data?.content || []);
      setParents(list);
    } catch (e) {
      console.warn('Failed to load parents:', e);
    }
  }, []);

  useEffect(() => {
    (async () => {
      await fetchParents();
      setLoading(false);
    })();
  }, [fetchParents]);

  async function onRefresh() {
    setRefreshing(true);
    await fetchParents();
    setRefreshing(false);
  }

  function handleDelete(parent: Parent) {
    Alert.alert(
      'Delete Parent',
      `Are you sure you want to delete ${parent.firstName} ${parent.lastName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await attendanceApi.delete(`/api/admin/parent/${parent.id}`);
              setParents(prev => prev.filter(p => p.id !== parent.id));
            } catch (e) {
              Alert.alert('Error', 'Failed to delete parent');
            }
          },
        },
      ]
    );
  }

  function renderItem({ item }: { item: Parent }) {
    const name = `${item.firstName} ${item.lastName}`.trim() || 'Unnamed Parent';
    return (
      <GlassCard style={styles.card}>
        <View style={styles.cardInner}>
          <Avatar name={name} size={44} />
          <View style={styles.cardBody}>
            <Text style={[styles.name, { color: colors.textPrimary }]} numberOfLines={1}>{name}</Text>
            <Text style={[styles.meta, { color: colors.textSecondary }]} numberOfLines={1}>
              {item.phone ? `Phone: ${item.phone}` : 'No phone on file'}
            </Text>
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
        title="Parents"
        subtitle={`${parents.length} registered`}
        rightIcon="notifications-outline"
        onRightPress={() => Alert.alert('Notifications', 'No new notifications')}
      />

      {loading ? (
        <ActivityIndicator size="large" color={colors.green} style={{ marginTop: 60 }} />
      ) : (
        <TabBarAwareFlatList
          data={parents}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.body}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.green} />}
          ListEmptyComponent={
            <EmptyState
              icon="people-outline"
              title="No Parents Yet"
              subtitle="Register parents from the Actions tab."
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