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

const MOCK_ADMIN = {
  name: 'Headmaster Kweku',
  email: 'hm@prempeh.edu.gh',
  phone: '+233 244 999 888',
  school: 'Prempeh Academy',
  role: 'Administrator',
  memberSince: 'January 2020',
};

const MOCK_SCHOOL_STATS = [
  { label: 'Total Students', val: '948' },
  { label: 'Total Staff', val: '42' },
  { label: 'Active Gates', val: '2' },
];

const MENU_ITEMS = [
  { id: '1', icon: '🏫', title: 'School Settings', sub: 'Configure school info and gates' },
  { id: '2', icon: '🔔', title: 'Alert Settings', sub: 'Set absence and late thresholds' },
  { id: '3', icon: '📱', title: 'SMS Fallback', sub: 'Enable SMS for non-smartphone parents' },
  { id: '4', icon: '🔒', title: 'Change Password', sub: 'Update admin password' },
  { id: '5', icon: '📊', title: 'Export Reports', sub: 'Download attendance and exeat reports' },
  { id: '6', icon: '❓', title: 'Help & Support', sub: 'Contact BuzzApp support' },
];

export default function AdminProfileScreen() {
  return (
    <View style={styles.root}>

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Admin Profile</Text>

        {/* Avatar */}
        <View style={styles.avatarWrap}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>HK</Text>
          </View>
          <View style={styles.avatarBadge}>
            <Text style={styles.avatarBadgeText}>⚙️</Text>
          </View>
        </View>

        <Text style={styles.adminName}>{MOCK_ADMIN.name}</Text>
        <Text style={styles.adminRole}>{MOCK_ADMIN.role} · {MOCK_ADMIN.school}</Text>

        {/* School stats */}
        <View style={styles.statsRow}>
          {MOCK_SCHOOL_STATS.map((stat, index) => (
            <View key={stat.label} style={styles.statItem}>
              {index > 0 && <View style={styles.statDivider} />}
              <View style={styles.statContent}>
                <Text style={styles.statVal}>{stat.val}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>

        {/* Account info */}
        <Text style={styles.sectionLabel}>ACCOUNT</Text>
        <View style={styles.card}>
          <View style={styles.cardRow}>
            <Text style={styles.cardIcon}>📧</Text>
            <View style={styles.cardBody}>
              <Text style={styles.cardLabel}>Email</Text>
              <Text style={styles.cardVal}>{MOCK_ADMIN.email}</Text>
            </View>
          </View>
          <View style={styles.cardDivider} />
          <View style={styles.cardRow}>
            <Text style={styles.cardIcon}>📞</Text>
            <View style={styles.cardBody}>
              <Text style={styles.cardLabel}>Phone</Text>
              <Text style={styles.cardVal}>{MOCK_ADMIN.phone}</Text>
            </View>
          </View>
          <View style={styles.cardDivider} />
          <View style={styles.cardRow}>
            <Text style={styles.cardIcon}>🏫</Text>
            <View style={styles.cardBody}>
              <Text style={styles.cardLabel}>School</Text>
              <Text style={styles.cardVal}>{MOCK_ADMIN.school}</Text>
            </View>
          </View>
          <View style={styles.cardDivider} />
          <View style={styles.cardRow}>
            <Text style={styles.cardIcon}>📅</Text>
            <View style={styles.cardBody}>
              <Text style={styles.cardLabel}>Admin since</Text>
              <Text style={styles.cardVal}>{MOCK_ADMIN.memberSince}</Text>
            </View>
          </View>
        </View>

        {/* Settings */}
        <Text style={styles.sectionLabel}>SETTINGS</Text>
        <View style={styles.card}>
          {MENU_ITEMS.map((item, index) => (
            <View key={item.id}>
              <TouchableOpacity style={styles.menuRow}>
                <Text style={styles.menuIcon}>{item.icon}</Text>
                <View style={styles.menuBody}>
                  <Text style={styles.menuTitle}>{item.title}</Text>
                  <Text style={styles.menuSub}>{item.sub}</Text>
                </View>
                <Text style={styles.menuArrow}>›</Text>
              </TouchableOpacity>
              {index < MENU_ITEMS.length - 1 && <View style={styles.cardDivider} />}
            </View>
          ))}
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn}>
          <Text style={styles.logoutIcon}>🚪</Text>
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

        <Text style={styles.version}>BuzzApp v1.0.0 · Group 99 · CodeQuest 2026</Text>
        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.gray },
  header: { backgroundColor: COLORS.dark, paddingTop: 50, paddingBottom: 20, paddingHorizontal: 18, alignItems: 'center' },
  headerTitle: { fontSize: 16, fontWeight: '600', color: '#666', alignSelf: 'flex-start', marginBottom: 16 },
  avatarWrap: { position: 'relative', marginBottom: 12 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: COLORS.green, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 24, fontWeight: '700', color: COLORS.white },
  avatarBadge: { position: 'absolute', bottom: 0, right: 0, width: 24, height: 24, borderRadius: 12, backgroundColor: COLORS.dark, borderWidth: 2, borderColor: COLORS.dark, alignItems: 'center', justifyContent: 'center' },
  avatarBadgeText: { fontSize: 12 },
  adminName: { fontSize: 20, fontWeight: '700', color: COLORS.white, marginBottom: 4 },
  adminRole: { fontSize: 12, color: '#666', marginBottom: 16 },
  statsRow: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: 14, width: '100%' },
  statItem: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  statContent: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: 18, fontWeight: '700', color: COLORS.white },
  statLabel: { fontSize: 10, color: '#666', marginTop: 2, textAlign: 'center' },
  statDivider: { width: 0.5, height: '100%', backgroundColor: 'rgba(255,255,255,0.1)', marginHorizontal: 4 },
  body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },
  sectionLabel: { fontSize: 10, fontWeight: '700', color: '#bbb', letterSpacing: 0.6, marginBottom: 8, marginLeft: 4 },
  card: { backgroundColor: COLORS.white, borderRadius: 14, borderWidth: 0.5, borderColor: '#E0DDD5', marginBottom: 20, overflow: 'hidden' },
  cardRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  cardIcon: { fontSize: 20 },
  cardBody: { flex: 1 },
  cardLabel: { fontSize: 10, color: COLORS.textSecondary, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.4 },
  cardVal: { fontSize: 13, fontWeight: '500', color: COLORS.textPrimary, marginTop: 2 },
  cardDivider: { height: 0.5, backgroundColor: '#F7F6F2', marginHorizontal: 14 },
  menuRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  menuIcon: { fontSize: 20 },
  menuBody: { flex: 1 },
  menuTitle: { fontSize: 13, fontWeight: '500', color: COLORS.textPrimary },
  menuSub: { fontSize: 11, color: COLORS.textSecondary, marginTop: 1 },
  menuArrow: { fontSize: 20, color: '#ccc' },
  logoutBtn: { backgroundColor: COLORS.redLight, borderRadius: 14, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 12 },
  logoutIcon: { fontSize: 18 },
  logoutText: { fontSize: 14, fontWeight: '600', color: COLORS.red },
  version: { fontSize: 11, color: '#ccc', textAlign: 'center', marginBottom: 8 },
});