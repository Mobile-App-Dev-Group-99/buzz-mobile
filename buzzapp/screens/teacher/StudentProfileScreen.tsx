import { StyleSheet, Text, View, ScrollView } from 'react-native';

const COLORS = {
  green: '#1D9E75',
  greenLight: '#E1F5EE',
  greenDark: '#0F6E56',
  dark: '#1a1a18',
  amber: '#BA7517',
  amberLight: '#FAEEDA',
  red: '#A32D2D',
  redLight: '#FCEBEB',
  gray: '#F7F6F2',
  white: '#ffffff',
  textPrimary: '#1a1a18',
  textSecondary: '#888888',
};

const MOCK_STUDENT = {
  name: 'Kofi Mensah',
  code: 'BZ-2041',
  class: 'SHS 2B',
  level: 'SHS Boarding',
  attendanceRate: '94%',
  streak: 12,
  totalDays: 50,
  present: 47,
  late: 2,
  absent: 1,
};

const MOCK_HISTORY = [
  { date: 'Mon 17 Jun', status: 'present', time: '7:24 AM' },
  { date: 'Fri 14 Jun', status: 'present', time: '7:18 AM' },
  { date: 'Thu 13 Jun', status: 'late', time: '9:45 AM' },
  { date: 'Wed 12 Jun', status: 'present', time: '7:31 AM' },
  { date: 'Tue 11 Jun', status: 'present', time: '7:22 AM' },
  { date: 'Mon 10 Jun', status: 'absent', time: '' },
  { date: 'Fri 7 Jun', status: 'present', time: '7:19 AM' },
  { date: 'Thu 6 Jun', status: 'present', time: '7:25 AM' },
  { date: 'Wed 5 Jun', status: 'late', time: '8:52 AM' },
  { date: 'Tue 4 Jun', status: 'present', time: '7:28 AM' },
];

function getStatusStyle(status: string) {
  if (status === 'present') return { bg: COLORS.greenLight, text: COLORS.greenDark, label: 'Present', icon: '✓' };
  if (status === 'late') return { bg: COLORS.amberLight, text: COLORS.amber, label: 'Late', icon: '⏰' };
  return { bg: COLORS.redLight, text: COLORS.red, label: 'Absent', icon: '✗' };
}

export default function StudentProfileScreen() {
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
        </View>

        {/* Student avatar */}
        <View style={styles.avatarWrap}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>KM</Text>
          </View>
        </View>
        <Text style={styles.studentName}>{MOCK_STUDENT.name}</Text>
        <Text style={styles.studentMeta}>{MOCK_STUDENT.class} · {MOCK_STUDENT.code}</Text>
        <Text style={styles.studentLevel}>{MOCK_STUDENT.level}</Text>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statVal}>{MOCK_STUDENT.present}</Text>
            <Text style={styles.statLabel}>Present</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={[styles.statVal, { color: COLORS.amber }]}>{MOCK_STUDENT.late}</Text>
            <Text style={styles.statLabel}>Late</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={[styles.statVal, { color: '#E24B4A' }]}>{MOCK_STUDENT.absent}</Text>
            <Text style={styles.statLabel}>Absent</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statVal}>{MOCK_STUDENT.attendanceRate}</Text>
            <Text style={styles.statLabel}>Rate</Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>

        {/* Streak card */}
        <View style={styles.streakCard}>
          <Text style={{ fontSize: 22 }}>🔥</Text>
          <View style={styles.streakBody}>
            <Text style={styles.streakVal}>{MOCK_STUDENT.streak}-day streak!</Text>
            <Text style={styles.streakSub}>Consecutive on-time arrivals</Text>
          </View>
          <View style={styles.streakBadge}>
            <Text style={styles.streakBadgeText}>🏅 Badge</Text>
          </View>
        </View>

        {/* Attendance history */}
        <Text style={styles.sectionLabel}>ATTENDANCE HISTORY</Text>
        <View style={styles.historyCard}>
          {MOCK_HISTORY.map((item, index) => {
            const style = getStatusStyle(item.status);
            return (
              <View
                key={index}
                style={[
                  styles.historyRow,
                  index < MOCK_HISTORY.length - 1 && styles.historyRowBorder,
                ]}
              >
                {/* Status icon */}
                <View style={[styles.statusIcon, { backgroundColor: style.bg }]}>
                  <Text style={[styles.statusIconText, { color: style.text }]}>{style.icon}</Text>
                </View>

                {/* Date */}
                <View style={styles.historyInfo}>
                  <Text style={styles.historyDate}>{item.date}</Text>
                  {item.time !== '' && (
                    <Text style={styles.historyTime}>Arrived: {item.time}</Text>
                  )}
                </View>

                {/* Status badge */}
                <View style={[styles.statusBadge, { backgroundColor: style.bg }]}>
                  <Text style={[styles.statusBadgeText, { color: style.text }]}>{style.label}</Text>
                </View>
              </View>
            );
          })}
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.gray },

  // Header
  header: { backgroundColor: COLORS.dark, paddingTop: 50, paddingBottom: 20, paddingHorizontal: 18, alignItems: 'center' },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, width: '100%' },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoMark: { width: 28, height: 28, borderRadius: 8, backgroundColor: COLORS.green, alignItems: 'center', justifyContent: 'center' },
  logoIcon: { fontSize: 14 },
  logoText: { fontSize: 16, fontWeight: '600', color: COLORS.white },
  avatarWrap: { marginBottom: 12 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: COLORS.green, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 24, fontWeight: '700', color: COLORS.white },
  studentName: { fontSize: 20, fontWeight: '700', color: COLORS.white, marginBottom: 4 },
  studentMeta: { fontSize: 13, color: '#888', marginBottom: 2 },
  studentLevel: { fontSize: 11, color: '#666', marginBottom: 16 },

  // Stats
  statsRow: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: 14, width: '100%' },
  statItem: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: 18, fontWeight: '700', color: COLORS.white },
  statLabel: { fontSize: 10, color: '#666', marginTop: 2 },
  statDivider: { width: 0.5, backgroundColor: 'rgba(255,255,255,0.1)' },

  // Body
  body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },
  sectionLabel: { fontSize: 10, fontWeight: '700', color: '#bbb', letterSpacing: 0.6, marginBottom: 8, marginLeft: 4 },

  // Streak
  streakCard: { backgroundColor: COLORS.dark, borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  streakBody: { flex: 1 },
  streakVal: { fontSize: 15, fontWeight: '700', color: COLORS.white },
  streakSub: { fontSize: 11, color: '#777', marginTop: 2 },
  streakBadge: { backgroundColor: COLORS.green, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  streakBadgeText: { fontSize: 11, fontWeight: '700', color: COLORS.white },

  // History
  historyCard: { backgroundColor: COLORS.white, borderRadius: 14, borderWidth: 0.5, borderColor: '#E0DDD5', overflow: 'hidden', marginBottom: 14 },
  historyRow: { flexDirection: 'row', alignItems: 'center', padding: 12, gap: 10 },
  historyRowBorder: { borderBottomWidth: 0.5, borderBottomColor: '#F7F6F2' },
  statusIcon: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  statusIconText: { fontSize: 14, fontWeight: '700' },
  historyInfo: { flex: 1 },
  historyDate: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary },
  historyTime: { fontSize: 11, color: COLORS.textSecondary, marginTop: 1 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  statusBadgeText: { fontSize: 10, fontWeight: '600' },
});