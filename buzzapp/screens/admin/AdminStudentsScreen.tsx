import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, ActivityIndicator, RefreshControl } from 'react-native';
import { attendanceApi } from '../../src/services/api';

const COLORS = {
  green: '#1D9E75', greenLight: '#E1F5EE', greenDark: '#0F6E56',
  dark: '#1a1a18',
  red: '#791F1F', redLight: '#FCEBEB',
  gray: '#F7F6F2', white: '#ffffff',
  textPrimary: '#1a1a18', textSecondary: '#5F5E5A',
  border: '#D8D5CC',
};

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

  async function fetchStudents() {
    try {
      const res = await attendanceApi.get('/api/admin/students');
      setStudents(res.data || []);
    } catch (e) {}
  }

  useEffect(() => {
    (async () => {
      await fetchStudents();
      setLoading(false);
    })();
  }, []);

  async function onRefresh() {
    setRefreshing(true);
    await fetchStudents();
    setRefreshing(false);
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
        <ScrollView
          style={styles.body}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.green} />}
        >
          {students.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>No Students Yet</Text>
              <Text style={styles.emptySub}>Register students from the "Add Student" tab.</Text>
            </View>
          ) : (
            students.map(s => (
              <View key={s.id} style={styles.card}>
                <View style={styles.cardLeft}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{s.firstName[0]}{s.lastName[0]}</Text>
                  </View>
                </View>
                <View style={styles.cardBody}>
                  <Text style={styles.name}>{s.firstName} {s.lastName}</Text>
                  <Text style={styles.meta}>{s.className}{s.gender ? ` · ${s.gender}` : ''}{s.studentType ? ` · ${s.studentType}` : ''}</Text>
                </View>
                <Text style={styles.id}>#{s.id}</Text>
              </View>
            ))
          )}
          <View style={{ height: 30 }} />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.gray },
  header: { backgroundColor: COLORS.dark, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18 },
  headerTitle: { fontSize: 20, fontWeight: '700', color: COLORS.white },
  headerCount: { fontSize: 12, color: '#888', marginTop: 2 },
  body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },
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
