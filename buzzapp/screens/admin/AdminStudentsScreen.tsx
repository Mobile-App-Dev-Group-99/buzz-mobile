import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, FlatList, ActivityIndicator, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import { attendanceApi, adminApi } from '../../src/services/api';
import { useTheme } from '../../src/context/ThemeContext';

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

  const s = styles(colors);

  function renderItem({ item }: { item: Student }) {
    return (
      <TouchableOpacity
        style={s.card}
        onLongPress={() => handleDelete(item)}
        activeOpacity={0.7}
      >
        <View style={s.cardLeft}>
          <View style={s.avatar}>
            <Text style={s.avatarText}>{item.firstName[0]}{item.lastName[0]}</Text>
          </View>
        </View>
        <View style={s.cardBody}>
          <Text style={s.name}>{item.firstName} {item.lastName}</Text>
          <Text style={s.meta}>{item.className}{item.gender ? ` · ${item.gender}` : ''}{item.studentType ? ` · ${item.studentType}` : ''}</Text>
        </View>
        <Text style={s.id}>#{item.id}</Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={s.root}>
      <View style={s.header}>
        <Text style={s.headerTitle}>Students</Text>
        <Text style={s.headerCount}>{students.length} registered</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={colors.green} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={students}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={s.body}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.green} />}
          ListEmptyComponent={
            <View style={s.empty}>
              <Text style={s.emptyTitle}>No Students Yet</Text>
              <Text style={s.emptySub}>Register students from the "Add Student" tab.</Text>
            </View>
          }
          ListFooterComponent={<View style={{ height: 30 }} />}
        />
      )}
    </View>
  );
}

function styles(colors: any) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    header: { backgroundColor: colors.headerBg, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18 },
    headerTitle: { fontSize: 20, fontWeight: '700', color: colors.white },
    headerCount: { fontSize: 12, color: '#888', marginTop: 2 },
    body: { paddingHorizontal: 14, paddingTop: 14 },
    empty: { alignItems: 'center', paddingTop: 60 },
    emptyTitle: { fontSize: 16, fontWeight: '600', color: colors.textPrimary, marginBottom: 6 },
    emptySub: { fontSize: 13, color: colors.textSecondary, textAlign: 'center' },
    card: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, borderRadius: 10, borderWidth: 1, borderColor: colors.border, padding: 14, marginBottom: 10 },
    cardLeft: { marginRight: 12 },
    avatar: { width: 40, height: 40, borderRadius: 8, backgroundColor: colors.greenLight, alignItems: 'center', justifyContent: 'center' },
    avatarText: { fontSize: 14, fontWeight: '700', color: colors.greenDark },
    cardBody: { flex: 1 },
    name: { fontSize: 14, fontWeight: '600', color: colors.textPrimary },
    meta: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
    id: { fontSize: 11, color: '#ccc' },
  });
}
