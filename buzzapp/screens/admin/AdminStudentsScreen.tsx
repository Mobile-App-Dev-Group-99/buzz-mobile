import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, FlatList, ActivityIndicator, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import { attendanceApi, adminApi } from '../../src/services/api';
import { COLORS } from '../../src/constants/tokens';

interface Student {
  id: number;
  firstName: string;
  lastName: string;
  className: string;
  gender: string | null;
  studentType: string | null;
}

export default function AdminStudentsScreen() {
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
    return (
      <TouchableOpacity
        style={styles.card}
        onLongPress={() => handleDelete(item)}
        activeOpacity={0.7}
      >
        <View style={styles.cardLeft}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{item.firstName[0]}{item.lastName[0]}</Text>
          </View>
        </View>
        <View style={styles.cardBody}>
          <Text style={styles.name}>{item.firstName} {item.lastName}</Text>
          <Text style={styles.meta}>{item.className}{item.gender ? ` · ${item.gender}` : ''}{item.studentType ? ` · ${item.studentType}` : ''}</Text>
        </View>
        <Text style={styles.id}>#{item.id}</Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Students</Text>
        <Text style={styles.headerCount}>{students.length} registered</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={COLORS.green} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={students}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.body}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.green} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>No Students Yet</Text>
              <Text style={styles.emptySub}>Register students from the "Add Student" tab.</Text>
            </View>
          }
          ListFooterComponent={<View style={{ height: 30 }} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.gray },
  header: { backgroundColor: COLORS.dark, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18 },
  headerTitle: { fontSize: 20, fontWeight: '700', color: COLORS.white },
  headerCount: { fontSize: 12, color: '#888', marginTop: 2 },
  body: { paddingHorizontal: 14, paddingTop: 14 },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 6 },
  emptySub: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center' },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 10, borderWidth: 1, borderColor: COLORS.border, padding: 14, marginBottom: 10 },
  cardLeft: { marginRight: 12 },
  avatar: { width: 40, height: 40, borderRadius: 8, backgroundColor: COLORS.greenLight, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 14, fontWeight: '700', color: COLORS.greenDark },
  cardBody: { flex: 1 },
  name: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  meta: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  id: { fontSize: 11, color: '#ccc' },
});
