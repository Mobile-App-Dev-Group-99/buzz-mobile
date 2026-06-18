import { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput } from 'react-native';

const COLORS = {
  green: '#1D9E75',
  greenLight: '#E1F5EE',
  greenDark: '#0F6E56',
  dark: '#1a1a18',
  amber: '#BA7517',
  amberLight: '#FAEEDA',
  red: '#A32D2D',
  redLight: '#FCEBEB',
  blue: '#185FA5',
  blueLight: '#E6F1FB',
  gray: '#F7F6F2',
  white: '#ffffff',
  textPrimary: '#1a1a18',
  textSecondary: '#888888',
};

const MOCK_STUDENTS = [
  { id: '1', name: 'Kofi Mensah', code: 'BZ-2041', class: 'SHS 2B', level: 'SHS Boarding', biometric: true, status: 'Active' },
  { id: '2', name: 'Ama Boateng', code: 'BZ-1823', class: 'JHS 3A', level: 'JHS', biometric: true, status: 'Active' },
  { id: '3', name: 'Ekow Osei', code: 'BZ-2187', class: 'SHS 1A', level: 'SHS Day', biometric: false, status: 'Active' },
  { id: '4', name: 'Akua Asante', code: 'BZ-2099', class: 'SHS 3C', level: 'SHS Boarding', biometric: true, status: 'On Exeat' },
  { id: '5', name: 'Yaw Darko', code: 'BZ-2201', class: 'JHS 2B', level: 'JHS', biometric: true, status: 'Active' },
  { id: '6', name: 'Fiifi Owusu', code: 'BZ-2150', class: 'SHS 2A', level: 'SHS Day', biometric: true, status: 'Active' },
  { id: '7', name: 'Abena Frimpong', code: 'BZ-1990', class: 'JHS 2B', level: 'JHS', biometric: false, status: 'Active' },
  { id: '8', name: 'Kwesi Agyeman', code: 'BZ-2033', class: 'SHS 3A', level: 'SHS Boarding', biometric: true, status: 'Active' },
];

function getStatusStyle(status: string) {
  if (status === 'Active') return { bg: COLORS.greenLight, text: COLORS.greenDark };
  if (status === 'On Exeat') return { bg: COLORS.blueLight, text: COLORS.blue };
  return { bg: COLORS.redLight, text: COLORS.red };
}

export default function AdminStudentsScreen() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  const filters = ['All', 'JHS', 'SHS Day', 'SHS Boarding'];

  const filtered = MOCK_STUDENTS.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.code.toLowerCase().includes(search.toLowerCase()) ||
      s.class.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'All' || s.level === filter;
    return matchSearch && matchFilter;
  });

  return (
    <View style={styles.root}>

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.logoRow}>
            <View style={styles.logoMark}>
              <Text style={styles.logoIcon}>👆</Text>
            </View>
            <Text style={styles.logoText}>BuzzApp</Text>
          </View>
          <Text style={styles.countBadge}>{MOCK_STUDENTS.length} students</Text>
        </View>
        <Text style={styles.title}>Students</Text>
        <Text style={styles.subtitle}>Prempeh Academy</Text>

        {/* Search bar */}
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name, ID or class..."
            placeholderTextColor="#666"
            value={search}
            onChangeText={setSearch}
          />
          {search !== '' && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Text style={styles.clearBtn}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Filter tabs */}
      <View style={styles.filterRow}>
        {filters.map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.filterBtn, filter === f && styles.filterBtnActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Student list */}
      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        {filtered.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🔍</Text>
            <Text style={styles.emptyText}>No students found</Text>
          </View>
        )}
        {filtered.map((student, index) => {
          const style = getStatusStyle(student.status);
          return (
            <TouchableOpacity key={student.id} style={styles.studentCard}>
              <View style={styles.cardLeft}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {student.name.split(' ').map(n => n[0]).join('')}
                  </Text>
                </View>
              </View>
              <View style={styles.cardBody}>
                <View style={styles.cardTop}>
                  <Text style={styles.studentName}>{student.name}</Text>
                  <View style={[styles.statusBadge, { backgroundColor: style.bg }]}>
                    <Text style={[styles.statusText, { color: style.text }]}>{student.status}</Text>
                  </View>
                </View>
                <Text style={styles.studentCode}>{student.code} · {student.class}</Text>
                <View style={styles.cardBottom}>
                  <Text style={styles.studentLevel}>{student.level}</Text>
                  <Text style={student.biometric ? styles.biometricOn : styles.biometricOff}>
                    {student.biometric ? '👆 Enrolled' : '⚠️ Not enrolled'}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
        <View style={{ height: 30 }} />
      </ScrollView>

      {/* Add button */}
      <TouchableOpacity style={styles.addBtn}>
        <Text style={styles.addBtnText}>+ Add New Student</Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.gray },
  header: { backgroundColor: COLORS.dark, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoMark: { width: 28, height: 28, borderRadius: 8, backgroundColor: COLORS.green, alignItems: 'center', justifyContent: 'center' },
  logoIcon: { fontSize: 14 },
  logoText: { fontSize: 16, fontWeight: '600', color: COLORS.white },
  countBadge: { fontSize: 12, color: '#666' },
  title: { fontSize: 20, fontWeight: '700', color: COLORS.white, marginBottom: 2 },
  subtitle: { fontSize: 12, color: '#666', marginBottom: 12 },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, gap: 8 },
  searchIcon: { fontSize: 16 },
  searchInput: { flex: 1, fontSize: 13, color: COLORS.white },
  clearBtn: { fontSize: 14, color: '#666' },
  filterRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 14, paddingVertical: 10, backgroundColor: COLORS.white, borderBottomWidth: 0.5, borderBottomColor: '#E0DDD5' },
  filterBtn: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, backgroundColor: COLORS.gray, borderWidth: 0.5, borderColor: '#E0DDD5' },
  filterBtnActive: { backgroundColor: COLORS.green, borderColor: COLORS.green },
  filterText: { fontSize: 11, fontWeight: '500', color: COLORS.textSecondary },
  filterTextActive: { color: COLORS.white, fontWeight: '600' },
  body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyIcon: { fontSize: 40, marginBottom: 10 },
  emptyText: { fontSize: 14, color: COLORS.textSecondary },
  studentCard: { backgroundColor: COLORS.white, borderRadius: 14, borderWidth: 0.5, borderColor: '#E0DDD5', padding: 14, marginBottom: 10, flexDirection: 'row', gap: 12, alignItems: 'center' },
  cardLeft: {},
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.greenLight, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 14, fontWeight: '700', color: COLORS.greenDark },
  cardBody: { flex: 1 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 },
  studentName: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 20 },
  statusText: { fontSize: 10, fontWeight: '600' },
  studentCode: { fontSize: 11, color: COLORS.textSecondary, marginBottom: 4 },
  cardBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  studentLevel: { fontSize: 11, color: '#bbb' },
  biometricOn: { fontSize: 11, color: COLORS.green, fontWeight: '500' },
  biometricOff: { fontSize: 11, color: COLORS.amber, fontWeight: '500' },
  addBtn: { backgroundColor: COLORS.green, margin: 14, borderRadius: 14, padding: 16, alignItems: 'center' },
  addBtnText: { fontSize: 15, fontWeight: '700', color: COLORS.white },
});