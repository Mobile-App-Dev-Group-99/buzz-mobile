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

const MOCK_STATS = [
  { label: 'On Campus', val: '847', icon: '✓', bg: COLORS.greenLight, color: COLORS.greenDark },
  { label: 'Late Arrivals', val: '34', icon: '⏰', bg: COLORS.amberLight, color: COLORS.amber },
  { label: 'Absent', val: '67', icon: '✗', bg: COLORS.redLight, color: COLORS.red },
  { label: 'On Exeat', val: '18', icon: '🚪', bg: COLORS.blueLight, color: COLORS.blue },
];

const MOCK_LIVE_FEED = [
  { id: '1', name: 'Kofi Mensah', class: 'SHS 2B', gate: 'Gate 1', status: 'arrived', time: '11:47' },
  { id: '2', name: 'Ama Boateng', class: 'JHS 3A', gate: 'Gate 1', status: 'late', time: '11:43' },
  { id: '3', name: 'Ekow Osei', class: 'SHS 1A', gate: 'Gate 2', status: 'arrived', time: '11:41' },
  { id: '4', name: 'Akua Asante', class: 'SHS 3C', gate: 'Gate 1', status: 'departed', time: '11:35' },
  { id: '5', name: 'Yaw Darko', class: 'JHS 2B', gate: 'Gate 2', status: 'late', time: '11:28' },
];

const MOCK_ALERTS = [
  { id: '1', type: 'red', text: 'Kwame Asare overdue return from exeat.', time: 'Today 08:12' },
  { id: '2', type: 'amber', text: 'Abena Frimpong: 4 absences in past 2 weeks.', time: 'Today 09:00' },
  { id: '3', type: 'red', text: 'Unknown fingerprint at Gate 2 — 10:33 AM.', time: 'Today 10:33' },
];

function getStatusStyle(status: string) {
  if (status === 'arrived') return { bg: COLORS.greenLight, text: COLORS.greenDark, label: 'Arrived' };
  if (status === 'late') return { bg: COLORS.amberLight, text: COLORS.amber, label: 'Late' };
  if (status === 'departed') return { bg: COLORS.blueLight, text: COLORS.blue, label: 'Departed' };
  return { bg: COLORS.redLight, text: COLORS.red, label: 'Absent' };
}

function getAlertColor(type: string) {
  if (type === 'red') return '#E24B4A';
  if (type === 'amber') return COLORS.amber;
  return COLORS.green;
}

export default function AdminDashboardScreen() {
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
        <Text style={styles.title}>Admin Dashboard</Text>
        <Text style={styles.subtitle}>Prempeh Academy · Monday, 17 June 2026</Text>
      </View>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>

        {/* Stats grid */}
        <View style={styles.statsGrid}>
          {MOCK_STATS.map(stat => (
            <View key={stat.label} style={styles.statCard}>
              <View style={[styles.statIconWrap, { backgroundColor: stat.bg }]}>
                <Text style={styles.statIcon}>{stat.icon}</Text>
              </View>
              <Text style={styles.statVal}>{stat.val}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Live gate feed */}
        <Text style={styles.sectionLabel}>⚡ LIVE GATE ACTIVITY</Text>
        <View style={styles.card}>
          {MOCK_LIVE_FEED.map((item, index) => {
            const style = getStatusStyle(item.status);
            return (
              <View
                key={item.id}
                style={[styles.feedRow, index < MOCK_LIVE_FEED.length - 1 && styles.feedRowBorder]}
              >
                <View style={[styles.feedAvatar, { backgroundColor: style.bg }]}>
                  <Text style={[styles.feedAvatarText, { color: style.text }]}>
                    {item.name.split(' ').map(n => n[0]).join('')}
                  </Text>
                </View>
                <View style={styles.feedInfo}>
                  <Text style={styles.feedName}>{item.name}</Text>
                  <Text style={styles.feedMeta}>{item.class} · {item.gate}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: style.bg }]}>
                  <Text style={[styles.statusText, { color: style.text }]}>{style.label}</Text>
                </View>
                <Text style={styles.feedTime}>{item.time}</Text>
              </View>
            );
          })}
        </View>

        {/* Alerts */}
        <Text style={styles.sectionLabel}>🔔 SYSTEM ALERTS</Text>
        <View style={styles.card}>
          {MOCK_ALERTS.map((alert, index) => (
            <View
              key={alert.id}
              style={[styles.alertRow, index < MOCK_ALERTS.length - 1 && styles.feedRowBorder]}
            >
              <View style={[styles.alertDot, { backgroundColor: getAlertColor(alert.type) }]} />
              <View style={styles.alertBody}>
                <Text style={styles.alertText}>{alert.text}</Text>
                <Text style={styles.alertTime}>{alert.time}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Quick actions */}
        <Text style={styles.sectionLabel}>QUICK ACTIONS</Text>
        <View style={styles.actionsGrid}>
          {[
            { icon: '👤', label: 'Add Student' },
            { icon: '👨‍👩‍👧', label: 'Add Parent' },
            { icon: '📋', label: 'View Students' },
            { icon: '📊', label: 'Reports' },
          ].map(action => (
            <TouchableOpacity key={action.label} style={styles.actionCard}>
              <Text style={styles.actionIcon}>{action.icon}</Text>
              <Text style={styles.actionLabel}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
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
  liveBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(29,158,117,0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.green },
  liveText: { fontSize: 10, fontWeight: '700', color: COLORS.green, letterSpacing: 1 },
  title: { fontSize: 20, fontWeight: '700', color: COLORS.white, marginBottom: 2 },
  subtitle: { fontSize: 12, color: '#666' },
  body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },
  sectionLabel: { fontSize: 10, fontWeight: '700', color: '#bbb', letterSpacing: 0.6, marginBottom: 8, marginLeft: 4 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  statCard: { width: '47%', backgroundColor: COLORS.white, borderRadius: 14, padding: 14, borderWidth: 0.5, borderColor: '#E0DDD5', alignItems: 'flex-start' },
  statIconWrap: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  statIcon: { fontSize: 16 },
  statVal: { fontSize: 28, fontWeight: '700', color: COLORS.textPrimary, letterSpacing: -1 },
  statLabel: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  card: { backgroundColor: COLORS.white, borderRadius: 14, borderWidth: 0.5, borderColor: '#E0DDD5', marginBottom: 16, overflow: 'hidden' },
  feedRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  feedRowBorder: { borderBottomWidth: 0.5, borderBottomColor: '#F7F6F2' },
  feedAvatar: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  feedAvatarText: { fontSize: 11, fontWeight: '700' },
  feedInfo: { flex: 1 },
  feedName: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
  feedMeta: { fontSize: 11, color: COLORS.textSecondary, marginTop: 1 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 20 },
  statusText: { fontSize: 10, fontWeight: '600' },
  feedTime: { fontSize: 10, color: '#bbb' },
  alertRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 12 },
  alertDot: { width: 8, height: 8, borderRadius: 4, marginTop: 4, flexShrink: 0 },
  alertBody: { flex: 1 },
  alertText: { fontSize: 12, color: COLORS.textPrimary, lineHeight: 18 },
  alertTime: { fontSize: 10, color: '#bbb', marginTop: 2 },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  actionCard: { width: '47%', backgroundColor: COLORS.white, borderRadius: 14, padding: 16, alignItems: 'center', borderWidth: 0.5, borderColor: '#E0DDD5' },
  actionIcon: { fontSize: 28, marginBottom: 8 },
  actionLabel: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary },
});