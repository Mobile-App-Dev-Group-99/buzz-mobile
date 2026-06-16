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

// Mock data — replace with real API later
const MOCK_PARENT = {
  name: 'Mrs. Abena Mensah',
  email: 'abena.mensah@gmail.com',
  phone: '+233 244 123 456',
  school: 'Prempeh Academy',
  memberSince: 'January 2026',
};

const MOCK_CHILDREN = [
  { id: '1', name: 'Kofi Mensah', class: 'SHS 2B', type: 'SHS Boarding', code: 'BZ-2041' },
  { id: '2', name: 'Abena Mensah', class: 'JHS 3A', type: 'JHS', code: 'BZ-1823' },
];

const MENU_ITEMS = [
  { id: '1', icon: '🔔', title: 'Notification Settings', sub: 'Manage your alert preferences' },
  { id: '2', icon: '🔒', title: 'Change Password', sub: 'Update your account password' },
  { id: '3', icon: '📱', title: 'SMS Fallback', sub: 'Enable SMS alerts for no internet' },
  { id: '4', icon: '🌐', title: 'Language', sub: 'English' },
  { id: '5', icon: '❓', title: 'Help & Support', sub: 'Contact Prempeh Academy' },
  { id: '6', icon: '📄', title: 'Terms & Privacy Policy', sub: 'Read our policies' },
];

export default function ProfileScreen() {
  return (
    <View style={styles.root}>

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>

        {/* Avatar */}
        <View style={styles.avatarWrap}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>AM</Text>
          </View>
          <View style={styles.avatarBadge}>
            <Text style={styles.avatarBadgeText}>✓</Text>
          </View>
        </View>

        <Text style={styles.parentName}>{MOCK_PARENT.name}</Text>
        <Text style={styles.parentSchool}>{MOCK_PARENT.school}</Text>

        {/* Info row */}
        <View style={styles.infoRow}>
          <View style={styles.infoItem}>
            <Text style={styles.infoVal}>{MOCK_CHILDREN.length}</Text>
            <Text style={styles.infoLabel}>Children</Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoItem}>
            <Text style={styles.infoVal}>94%</Text>
            <Text style={styles.infoLabel}>Avg Attendance</Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoItem}>
            <Text style={styles.infoVal}>12</Text>
            <Text style={styles.infoLabel}>Day Streak</Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>

        {/* Contact info */}
        <Text style={styles.sectionLabel}>ACCOUNT</Text>
        <View style={styles.card}>
          <View style={styles.cardRow}>
            <Text style={styles.cardIcon}>📧</Text>
            <View style={styles.cardBody}>
              <Text style={styles.cardLabel}>Email</Text>
              <Text style={styles.cardVal}>{MOCK_PARENT.email}</Text>
            </View>
          </View>
          <View style={styles.cardDivider} />
          <View style={styles.cardRow}>
            <Text style={styles.cardIcon}>📞</Text>
            <View style={styles.cardBody}>
              <Text style={styles.cardLabel}>Phone</Text>
              <Text style={styles.cardVal}>{MOCK_PARENT.phone}</Text>
            </View>
          </View>
          <View style={styles.cardDivider} />
          <View style={styles.cardRow}>
            <Text style={styles.cardIcon}>🏫</Text>
            <View style={styles.cardBody}>
              <Text style={styles.cardLabel}>School</Text>
              <Text style={styles.cardVal}>{MOCK_PARENT.school}</Text>
            </View>
          </View>
          <View style={styles.cardDivider} />
          <View style={styles.cardRow}>
            <Text style={styles.cardIcon}>📅</Text>
            <View style={styles.cardBody}>
              <Text style={styles.cardLabel}>Member since</Text>
              <Text style={styles.cardVal}>{MOCK_PARENT.memberSince}</Text>
            </View>
          </View>
        </View>

        {/* Children */}
        <Text style={styles.sectionLabel}>MY CHILDREN</Text>
        <View style={styles.card}>
          {MOCK_CHILDREN.map((child, index) => (
            <View key={child.id}>
              <View style={styles.childRow}>
                <View style={styles.childAvatar}>
                  <Text style={styles.childAvatarText}>
                    {child.name.split(' ')[0][0]}
                  </Text>
                </View>
                <View style={styles.childBody}>
                  <Text style={styles.childName}>{child.name}</Text>
                  <Text style={styles.childClass}>{child.class} · {child.type}</Text>
                  <Text style={styles.childCode}>{child.code}</Text>
                </View>
                <View style={[styles.childBadge, { backgroundColor: COLORS.greenLight }]}>
                  <Text style={[styles.childBadgeText, { color: COLORS.greenDark }]}>Active</Text>
                </View>
              </View>
              {index < MOCK_CHILDREN.length - 1 && <View style={styles.cardDivider} />}
            </View>
          ))}
        </View>

        {/* Settings menu */}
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

        {/* Logout button */}
        <TouchableOpacity style={styles.logoutBtn}>
          <Text style={styles.logoutIcon}>🚪</Text>
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

        {/* Version */}
        <Text style={styles.version}>BuzzApp v1.0.0 · Group 99 · CodeQuest 2026</Text>

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.gray },

  // Header
  header: { backgroundColor: COLORS.dark, paddingTop: 50, paddingBottom: 20, paddingHorizontal: 18, alignItems: 'center' },
  headerTitle: { fontSize: 16, fontWeight: '600', color: '#666', alignSelf: 'flex-start', marginBottom: 16 },
  avatarWrap: { position: 'relative', marginBottom: 12 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: COLORS.green, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 24, fontWeight: '700', color: COLORS.white },
  avatarBadge: { position: 'absolute', bottom: 0, right: 0, width: 22, height: 22, borderRadius: 11, backgroundColor: COLORS.green, borderWidth: 2, borderColor: COLORS.dark, alignItems: 'center', justifyContent: 'center' },
  avatarBadgeText: { fontSize: 10, color: COLORS.white, fontWeight: '700' },
  parentName: { fontSize: 18, fontWeight: '700', color: COLORS.white, marginBottom: 4 },
  parentSchool: { fontSize: 12, color: '#666', marginBottom: 16 },

  // Info row
  infoRow: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: 14, width: '100%' },
  infoItem: { flex: 1, alignItems: 'center' },
  infoVal: { fontSize: 18, fontWeight: '700', color: COLORS.white },
  infoLabel: { fontSize: 10, color: '#666', marginTop: 2 },
  infoDivider: { width: 0.5, backgroundColor: 'rgba(255,255,255,0.1)', marginHorizontal: 8 },

  // Body
  body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },
  sectionLabel: { fontSize: 10, fontWeight: '700', color: '#bbb', letterSpacing: 0.6, marginBottom: 8, marginLeft: 4 },

  // Card
  card: { backgroundColor: COLORS.white, borderRadius: 14, borderWidth: 0.5, borderColor: '#E0DDD5', marginBottom: 20, overflow: 'hidden' },
  cardRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  cardIcon: { fontSize: 20 },
  cardBody: { flex: 1 },
  cardLabel: { fontSize: 10, color: COLORS.textSecondary, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.4 },
  cardVal: { fontSize: 13, fontWeight: '500', color: COLORS.textPrimary, marginTop: 2 },
  cardDivider: { height: 0.5, backgroundColor: '#F7F6F2', marginHorizontal: 14 },

  // Children
  childRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  childAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.greenLight, alignItems: 'center', justifyContent: 'center' },
  childAvatarText: { fontSize: 16, fontWeight: '700', color: COLORS.greenDark },
  childBody: { flex: 1 },
  childName: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
  childClass: { fontSize: 11, color: COLORS.textSecondary, marginTop: 1 },
  childCode: { fontSize: 10, color: '#bbb', marginTop: 1, fontFamily: 'monospace' },
  childBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  childBadgeText: { fontSize: 10, fontWeight: '600' },

  // Menu
  menuRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  menuIcon: { fontSize: 20 },
  menuBody: { flex: 1 },
  menuTitle: { fontSize: 13, fontWeight: '500', color: COLORS.textPrimary },
  menuSub: { fontSize: 11, color: COLORS.textSecondary, marginTop: 1 },
  menuArrow: { fontSize: 20, color: '#ccc' },

  // Logout
  logoutBtn: { backgroundColor: COLORS.redLight, borderRadius: 14, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 12 },
  logoutIcon: { fontSize: 18 },
  logoutText: { fontSize: 14, fontWeight: '600', color: COLORS.red },

  // Version
  version: { fontSize: 11, color: '#ccc', textAlign: 'center', marginBottom: 8 },
});