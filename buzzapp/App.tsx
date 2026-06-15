import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';

// ── Colors ──────────────────────────────────────────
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

// ── Mock Data (replace with real API later) ──────────
const MOCK_CHILD = { name: 'Kofi', class: 'SHS 2B', school: 'Prempeh Academy' };
const MOCK_STATS = { attendance: '94%', streak: 12 };
const MOCK_LATEST = { status: 'ARRIVED', time: '7:24 AM', gate: 'Gate 1' };
const MOCK_WEEK = [
  { day: 'Mon', status: 'present' },
  { day: 'Tue', status: 'present' },
  { day: 'Wed', status: 'late' },
  { day: 'Thu', status: 'present' },
  { day: 'Fri', status: 'today' },
  { day: 'Sat', status: 'empty' },
];

// ── Dot color helper ─────────────────────────────────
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

// ── Main App ─────────────────────────────────────────
export default function App() {
  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      {/* ── Header ── */}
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

        <Text style={styles.greeting}>Good morning, Mrs. Mensah 👋</Text>
        <Text style={styles.greetingSub}>Sunday, 15 June 2026</Text>

        {/* Child switcher */}
        <View style={styles.childSwitcher}>
          <TouchableOpacity style={[styles.childTab, styles.childTabActive]}>
            <Text style={styles.childTabActiveText}>Kofi · SHS 2B</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.childTab}>
            <Text style={styles.childTabText}>Abena · JHS 3A</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Body ── */}
      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>

        {/* Latest notification card */}
        <View style={styles.notifCard}>
          <View style={[styles.notifIcon, { backgroundColor: COLORS.greenLight }]}>
            <Text style={styles.notifIconText}>🚶</Text>
          </View>
          <View style={styles.notifBody}>
            <Text style={styles.notifTitle}>Kofi arrived at school</Text>
            <Text style={styles.notifSub}>{MOCK_LATEST.gate} · {MOCK_LATEST.time} — On time</Text>
          </View>
          <Text style={styles.notifTime}>{MOCK_LATEST.time}</Text>
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>ATTENDANCE</Text>
            <Text style={styles.statVal}>{MOCK_STATS.attendance}</Text>
            <Text style={styles.statSub}>This term</Text>
            <View style={[styles.badge, { backgroundColor: COLORS.greenLight }]}>
              <Text style={[styles.badgeText, { color: COLORS.greenDark }]}>Excellent</Text>
            </View>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>STREAK</Text>
            <Text style={styles.statVal}>{MOCK_STATS.streak}</Text>
            <Text style={styles.statSub}>Days on time</Text>
            <View style={[styles.badge, { backgroundColor: COLORS.greenLight }]}>
              <Text style={[styles.badgeText, { color: COLORS.greenDark }]}>Personal best</Text>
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
            <Text style={styles.streakVal}>12-day streak!</Text>
            <Text style={styles.streakSub}>Kofi has been on time 12 days in a row</Text>
          </View>
          <View style={styles.streakBadge}>
            <Text style={styles.streakBadgeText}>🏅 Badge</Text>
          </View>
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>

      {/* ── Bottom Nav ── */}
      <View style={styles.bottomNav}>
        {[
          { icon: '🏠', label: 'Home', active: true },
          { icon: '🔔', label: 'Alerts', active: false },
          { icon: '📋', label: 'Results', active: false },
          { icon: '💬', label: 'Messages', active: false },
          { icon: '👤', label: 'Profile', active: false },
        ].map((item) => (
          <TouchableOpacity key={item.label} style={styles.navBtn}>
            <Text style={styles.navIcon}>{item.icon}</Text>
            <Text style={[styles.navLabel, item.active && { color: COLORS.green }]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.gray },

  // Header
  header: { backgroundColor: COLORS.dark, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoMark: { width: 28, height: 28, borderRadius: 8, backgroundColor: COLORS.green, alignItems: 'center', justifyContent: 'center' },
  logoIcon: { fontSize: 14 },
  logoText: { fontSize: 16, fontWeight: '600', color: COLORS.white },
  bellWrap: { position: 'relative' },
  bellIcon: { fontSize: 20 },
  bellDot: { position: 'absolute', top: 0, right: 0, width: 8, height: 8, borderRadius: 4, backgroundColor: '#E24B4A', borderWidth: 1.5, borderColor: COLORS.dark },
  greeting: { fontSize: 18, fontWeight: '600', color: COLORS.white, marginBottom: 2 },
  greetingSub: { fontSize: 12, color: '#888', marginBottom: 12 },
  childSwitcher: { flexDirection: 'row', gap: 8 },
  childTab: { paddingVertical: 5, paddingHorizontal: 14, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.08)' },
  childTabActive: { backgroundColor: COLORS.green },
  childTabText: { fontSize: 12, color: '#aaa', fontWeight: '500' },
  childTabActiveText: { fontSize: 12, color: COLORS.white, fontWeight: '600' },

  // Body
  body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },

  // Notif card
  notifCard: { backgroundColor: COLORS.white, borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12, borderWidth: 0.5, borderColor: '#E0DDD5' },
  notifIcon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  notifIconText: { fontSize: 18 },
  notifBody: { flex: 1 },
  notifTitle: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
  notifSub: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  notifTime: { fontSize: 11, color: '#ccc' },

  // Stats
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  statCard: { flex: 1, backgroundColor: COLORS.white, borderRadius: 12, padding: 14, borderWidth: 0.5, borderColor: '#E0DDD5' },
  statLabel: { fontSize: 10, color: COLORS.textSecondary, fontWeight: '600', letterSpacing: 0.5, marginBottom: 4 },
  statVal: { fontSize: 26, fontWeight: '700', color: COLORS.textPrimary, letterSpacing: -1 },
  statSub: { fontSize: 11, color: COLORS.textSecondary, marginBottom: 6 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 20 },
  badgeText: { fontSize: 10, fontWeight: '600' },

  // Calendar
  calCard: { backgroundColor: COLORS.white, borderRadius: 14, padding: 14, marginBottom: 12, borderWidth: 0.5, borderColor: '#E0DDD5' },
  calTitle: { fontSize: 10, fontWeight: '700', color: COLORS.textSecondary, letterSpacing: 0.6, marginBottom: 10 },
  calRow: { flexDirection: 'row', justifyContent: 'space-between' },
  calDay: { alignItems: 'center', gap: 4 },
  calDayLabel: { fontSize: 10, color: '#bbb' },
  calDot: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  calDotText: { fontSize: 11, fontWeight: '700', color: COLORS.white },

  // Streak
  streakCard: { backgroundColor: COLORS.dark, borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  streakIcon: { width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(29,158,117,0.2)', alignItems: 'center', justifyContent: 'center' },
  streakBody: { flex: 1 },
  streakVal: { fontSize: 16, fontWeight: '700', color: COLORS.white },
  streakSub: { fontSize: 11, color: '#777', marginTop: 2 },
  streakBadge: { backgroundColor: COLORS.green, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  streakBadgeText: { fontSize: 11, fontWeight: '700', color: COLORS.white },

  // Bottom nav
  bottomNav: { backgroundColor: COLORS.white, borderTopWidth: 0.5, borderTopColor: '#E0DDD5', flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 10, paddingBottom: 20 },
  navBtn: { alignItems: 'center', gap: 3 },
  navIcon: { fontSize: 22 },
  navLabel: { fontSize: 10, color: '#ccc', fontWeight: '600' },
});