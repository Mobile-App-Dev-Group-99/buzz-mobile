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
  gray: '#F7F6F2',
  white: '#ffffff',
  textPrimary: '#1a1a18',
  textSecondary: '#888888',
};

const MOCK_STUDENT = {
  name: 'Kofi Mensah',
  class: 'SHS 2B',
  code: 'BZ-2041',
  level: 'SHS Boarding',
  attendanceRate: '94%',
  streak: 12,
};

const MOCK_WEEK = [
  { day: 'Mon', status: 'present' },
  { day: 'Tue', status: 'present' },
  { day: 'Wed', status: 'late' },
  { day: 'Thu', status: 'present' },
  { day: 'Fri', status: 'today' },
  { day: 'Sat', status: 'empty' },
];

const MOCK_RECENT = [
  { date: 'Today', event: 'Arrived at school', time: '7:24 AM', status: 'present' },
  { date: 'Yesterday', event: 'Arrived at school', time: '7:18 AM', status: 'present' },
  { date: 'Thu 13 Jun', event: 'Arrived late', time: '9:45 AM', status: 'late' },
  { date: 'Wed 12 Jun', event: 'Arrived at school', time: '7:31 AM', status: 'present' },
];

function getDotColor(status: string) {
  if (status === 'present') return COLORS.green;
  if (status === 'late') return COLORS.amber;
  if (status === 'absent') return COLORS.red;
  if (status === 'today') return COLORS.dark;
  return '#E0DDD5';
}

function getDotLabel(status: string) {
  if (status === 'present') return '✓';
  if (status === 'late') return 'L';
  if (status === 'absent') return 'A';
  if (status === 'today') return '•';
  return '–';
}

function getEventStyle(status: string) {
  if (status === 'present') return { bg: COLORS.greenLight, color: COLORS.greenDark, icon: '🚶' };
  if (status === 'late') return { bg: COLORS.amberLight, color: COLORS.amber, icon: '⏰' };
  return { bg: COLORS.redLight, color: COLORS.red, icon: '❌' };
}

export default function StudentDashboardScreen() {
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
          <View style={styles.bellWrap}>
            <Text style={styles.bellIcon}>🔔</Text>
            <View style={styles.bellDot} />
          </View>
        </View>
        <Text style={styles.greeting}>Good morning, Kofi 👋</Text>
        <Text style={styles.greetingSub}>{MOCK_STUDENT.class} · {MOCK_STUDENT.code} · Monday, 17 June 2026</Text>
      </View>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>

        {/* Latest scan card */}
        <View style={styles.scanCard}>
          <View style={[styles.scanIcon, { backgroundColor: COLORS.greenLight }]}>
            <Text style={{ fontSize: 20 }}>🚶</Text>
          </View>
          <View style={styles.scanBody}>
            <Text style={styles.scanTitle}>You arrived at school</Text>
            <Text style={styles.scanSub}>Gate 1 · 7:24 AM — On time ✓</Text>
          </View>
          <Text style={styles.scanTime}>07:24</Text>
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>ATTENDANCE</Text>
            <Text style={styles.statVal}>{MOCK_STUDENT.attendanceRate}</Text>
            <Text style={styles.statSub}>This term</Text>
            <View style={[styles.badge, { backgroundColor: COLORS.greenLight }]}>
              <Text style={[styles.badgeText, { color: COLORS.greenDark }]}>Excellent</Text>
            </View>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>STREAK</Text>
            <Text style={styles.statVal}>{MOCK_STUDENT.streak}</Text>
            <Text style={styles.statSub}>Days on time</Text>
            <View style={[styles.badge, { backgroundColor: COLORS.greenLight }]}>
              <Text style={[styles.badgeText, { color: COLORS.greenDark }]}>Personal best 🏅</Text>
            </View>
          </View>
        </View>

        {/* Weekly calendar */}
        <View style={styles.calCard}>
          <Text style={styles.calTitle}>THIS WEEK</Text>
          <View style={styles.calRow}>
            {MOCK_WEEK.map((item) => (
              <View key={item.day} style={styles.calDay}>
                <Text style={styles.calDayLabel}>{item.day}</Text>
                <View style={[styles.calDot, { backgroundColor: getDotColor(item.status) }]}>
                  <Text style={styles.calDotText}>{getDotLabel(item.status)}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Streak card */}
        <View style={styles.streakCard}>
          <View style={styles.streakIcon}>
            <Text style={{ fontSize: 22 }}>🔥</Text>
          </View>
          <View style={styles.streakBody}>
            <Text style={styles.streakVal}>{MOCK_STUDENT.streak}-day streak!</Text>
            <Text style={styles.streakSub}>You have been on time {MOCK_STUDENT.streak} days in a row</Text>
          </View>
          <View style={styles.streakBadge}>
            <Text style={styles.streakBadgeText}>🏅 Badge</Text>
          </View>
        </View>

        {/* Recent scans */}
        <Text style={styles.sectionLabel}>RECENT ACTIVITY</Text>
        <View style={styles.recentCard}>
          {MOCK_RECENT.map((item, index) => {
            const style = getEventStyle(item.status);
            return (
              <View
                key={index}
                style={[
                  styles.recentRow,
                  index < MOCK_RECENT.length - 1 && styles.recentRowBorder,
                ]}
              >
                <View style={[styles.recentIcon, { backgroundColor: style.bg }]}>
                  <Text style={{ fontSize: 16 }}>{style.icon}</Text>
                </View>
                <View style={styles.recentBody}>
                  <Text style={styles.recentEvent}>{item.event}</Text>
                  <Text style={styles.recentDate}>{item.date}</Text>
                </View>
                <Text style={styles.recentTime}>{item.time}</Text>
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
  header: { backgroundColor: COLORS.dark, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoMark: { width: 28, height: 28, borderRadius: 8, backgroundColor: COLORS.green, alignItems: 'center', justifyContent: 'center' },
  logoIcon: { fontSize: 14 },
  logoText: { fontSize: 16, fontWeight: '600', color: COLORS.white },
  bellWrap: { position: 'relative' },
  bellIcon: { fontSize: 20 },
  bellDot: { position: 'absolute', top: 0, right: 0, width: 8, height: 8, borderRadius: 4, backgroundColor: '#E24B4A', borderWidth: 1.5, borderColor: COLORS.dark },
  greeting: { fontSize: 20, fontWeight: '700', color: COLORS.white, marginBottom: 4 },
  greetingSub: { fontSize: 11, color: '#666' },
  body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },
  sectionLabel: { fontSize: 10, fontWeight: '700', color: '#bbb', letterSpacing: 0.6, marginBottom: 8, marginLeft: 4 },
  scanCard: { backgroundColor: COLORS.white, borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12, borderWidth: 0.5, borderColor: '#E0DDD5' },
  scanIcon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  scanBody: { flex: 1 },
  scanTitle: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
  scanSub: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  scanTime: { fontSize: 11, color: '#ccc' },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  statCard: { flex: 1, backgroundColor: COLORS.white, borderRadius: 12, padding: 14, borderWidth: 0.5, borderColor: '#E0DDD5' },
  statLabel: { fontSize: 10, color: COLORS.textSecondary, fontWeight: '600', letterSpacing: 0.5, marginBottom: 4 },
  statVal: { fontSize: 26, fontWeight: '700', color: COLORS.textPrimary, letterSpacing: -1 },
  statSub: { fontSize: 11, color: COLORS.textSecondary, marginBottom: 6 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 20 },
  badgeText: { fontSize: 10, fontWeight: '600' },
  calCard: { backgroundColor: COLORS.white, borderRadius: 14, padding: 14, marginBottom: 12, borderWidth: 0.5, borderColor: '#E0DDD5' },
  calTitle: { fontSize: 10, fontWeight: '700', color: COLORS.textSecondary, letterSpacing: 0.6, marginBottom: 10 },
  calRow: { flexDirection: 'row', justifyContent: 'space-between' },
  calDay: { alignItems: 'center', gap: 4 },
  calDayLabel: { fontSize: 10, color: '#bbb' },
  calDot: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  calDotText: { fontSize: 11, fontWeight: '700', color: COLORS.white },
  streakCard: { backgroundColor: COLORS.dark, borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  streakIcon: { width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(29,158,117,0.2)', alignItems: 'center', justifyContent: 'center' },
  streakBody: { flex: 1 },
  streakVal: { fontSize: 16, fontWeight: '700', color: COLORS.white },
  streakSub: { fontSize: 11, color: '#777', marginTop: 2 },
  streakBadge: { backgroundColor: COLORS.green, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  streakBadgeText: { fontSize: 11, fontWeight: '700', color: COLORS.white },
  recentCard: { backgroundColor: COLORS.white, borderRadius: 14, borderWidth: 0.5, borderColor: '#E0DDD5', overflow: 'hidden', marginBottom: 14 },
  recentRow: { flexDirection: 'row', alignItems: 'center', padding: 12, gap: 10 },
  recentRowBorder: { borderBottomWidth: 0.5, borderBottomColor: '#F7F6F2' },
  recentIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  recentBody: { flex: 1 },
  recentEvent: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary },
  recentDate: { fontSize: 11, color: COLORS.textSecondary, marginTop: 1 },
  recentTime: { fontSize: 11, color: '#bbb' },
});