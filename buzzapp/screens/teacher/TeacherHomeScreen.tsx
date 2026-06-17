import { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';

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
  { id: '1', name: 'Kofi Mensah', code: 'BZ-2041', status: 'present', time: '7:24 AM' },
  { id: '2', name: 'Ama Boateng', code: 'BZ-1823', status: 'late', time: '9:45 AM' },
  { id: '3', name: 'Ekow Osei', code: 'BZ-2187', status: 'absent', time: '' },
  { id: '4', name: 'Akua Asante', code: 'BZ-2099', status: 'present', time: '7:18 AM' },
  { id: '5', name: 'Yaw Darko', code: 'BZ-2201', status: 'absent', time: '' },
  { id: '6', name: 'Fiifi Owusu', code: 'BZ-2150', status: 'present', time: '7:31 AM' },
  { id: '7', name: 'Abena Frimpong', code: 'BZ-1990', status: 'late', time: '8:52 AM' },
  { id: '8', name: 'Kwesi Agyeman', code: 'BZ-2033', status: 'present', time: '7:22 AM' },
];

type StudentStatus = 'present' | 'late' | 'absent';

function getStatusStyle(status: StudentStatus) {
  if (status === 'present') return { bg: COLORS.greenLight, text: COLORS.greenDark, label: 'Present' };
  if (status === 'late') return { bg: COLORS.amberLight, text: COLORS.amber, label: 'Late' };
  return { bg: COLORS.redLight, text: COLORS.red, label: 'Absent' };
}

export default function TeacherHomeScreen() {
  const [students, setStudents] = useState(MOCK_STUDENTS);
  const [activeTab, setActiveTab] = useState<'all' | 'absent' | 'late'>('all');

  const present = students.filter(s => s.status === 'present').length;
  const late = students.filter(s => s.status === 'late').length;
  const absent = students.filter(s => s.status === 'absent').length;

  function markPresent(id: string) {
    setStudents(prev => prev.map(s =>
      s.id === id ? { ...s, status: 'present', time: 'Manual override' } : s
    ));
  }

  const filtered = students.filter(s => {
    if (activeTab === 'absent') return s.status === 'absent';
    if (activeTab === 'late') return s.status === 'late';
    return true;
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
          <View style={styles.liveBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        </View>
        <Text style={styles.className}>SHS 2B — Mr. Boateng</Text>
        <Text style={styles.classDate}>Monday, 17 June 2026 · 9:00 AM</Text>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statVal}>{present}</Text>
            <Text style={styles.statLabel}>Present</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={[styles.statVal, { color: COLORS.amber }]}>{late}</Text>
            <Text style={styles.statLabel}>Late</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={[styles.statVal, { color: '#E24B4A' }]}>{absent}</Text>
            <Text style={styles.statLabel}>Absent</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statVal}>{students.length}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
        </View>
      </View>

      {/* Tab bar */}
      <View style={styles.tabBar}>
        {[
          { key: 'all', label: `All (${students.length})` },
          { key: 'absent', label: `Absent (${absent})` },
          { key: 'late', label: `Late (${late})` },
        ].map(tab => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.tabActive]}
            onPress={() => setActiveTab(tab.key as 'all' | 'absent' | 'late')}
          >
            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Student list */}
      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        {filtered.map((student, index) => {
          const style = getStatusStyle(student.status as StudentStatus);
          return (
            <View key={student.id} style={[styles.studentRow, index === 0 && { borderTopWidth: 0 }]}>
              {/* Avatar */}
              <View style={[styles.avatar, { backgroundColor: style.bg }]}>
                <Text style={[styles.avatarText, { color: style.text }]}>
                  {student.name.split(' ').map(n => n[0]).join('')}
                </Text>
              </View>

              {/* Info */}
              <View style={styles.studentInfo}>
                <Text style={styles.studentName}>{student.name}</Text>
                <Text style={styles.studentCode}>{student.code}</Text>
              </View>

              {/* Time */}
              {student.time !== '' && (
                <Text style={styles.studentTime}>{student.time}</Text>
              )}

              {/* Status + override */}
              <View style={styles.studentRight}>
                <View style={[styles.statusBadge, { backgroundColor: style.bg }]}>
                  <Text style={[styles.statusText, { color: style.text }]}>{style.label}</Text>
                </View>
                {student.status === 'absent' && (
                  <TouchableOpacity
                    style={styles.overrideBtn}
                    onPress={() => markPresent(student.id)}
                  >
                    <Text style={styles.overrideBtnText}>Mark Present</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          );
        })}
        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.gray },

  // Header
  header: { backgroundColor: COLORS.dark, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoMark: { width: 28, height: 28, borderRadius: 8, backgroundColor: COLORS.green, alignItems: 'center', justifyContent: 'center' },
  logoIcon: { fontSize: 14 },
  logoText: { fontSize: 16, fontWeight: '600', color: COLORS.white },
  liveBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(29,158,117,0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.green },
  liveText: { fontSize: 10, fontWeight: '700', color: COLORS.green, letterSpacing: 1 },
  className: { fontSize: 18, fontWeight: '700', color: COLORS.white, marginBottom: 2 },
  classDate: { fontSize: 12, color: '#666', marginBottom: 14 },

  // Stats
  statsRow: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: 12 },
  statItem: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: 20, fontWeight: '700', color: COLORS.white },
  statLabel: { fontSize: 10, color: '#666', marginTop: 2 },
  statDivider: { width: 0.5, backgroundColor: 'rgba(255,255,255,0.1)' },

  // Tab bar
  tabBar: { flexDirection: 'row', backgroundColor: COLORS.white, borderBottomWidth: 0.5, borderBottomColor: '#E0DDD5' },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: COLORS.green },
  tabText: { fontSize: 12, fontWeight: '500', color: COLORS.textSecondary },
  tabTextActive: { color: COLORS.green, fontWeight: '600' },

  // Body
  body: { flex: 1 },

  // Student row
  studentRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: COLORS.white, paddingHorizontal: 14, paddingVertical: 12, borderTopWidth: 0.5, borderTopColor: '#F0EDE5' },
  avatar: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  avatarText: { fontSize: 12, fontWeight: '700' },
  studentInfo: { flex: 1 },
  studentName: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
  studentCode: { fontSize: 10, color: '#bbb', marginTop: 1, fontFamily: 'monospace' },
  studentTime: { fontSize: 10, color: '#bbb', flexShrink: 0 },
  studentRight: { alignItems: 'flex-end', gap: 4 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 20 },
  statusText: { fontSize: 10, fontWeight: '600' },
  overrideBtn: { backgroundColor: COLORS.dark, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  overrideBtnText: { fontSize: 10, fontWeight: '600', color: COLORS.white },
});