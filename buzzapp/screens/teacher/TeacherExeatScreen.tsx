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
  gray: '#F7F6F2',
  white: '#ffffff',
  textPrimary: '#1a1a18',
  textSecondary: '#888888',
};

const MOCK_EXEATS = [
  {
    id: '1',
    studentName: 'Kofi Mensah',
    studentCode: 'BZ-2041',
    class: 'SHS 2B',
    reason: 'Medical appointment',
    requestedAt: 'Today 8:30 AM',
    expectedReturn: 'Today 2:00 PM',
    status: 'pending',
  },
  {
    id: '2',
    studentName: 'Akua Asante',
    studentCode: 'BZ-2099',
    class: 'SHS 2B',
    reason: 'Family emergency',
    requestedAt: 'Today 9:15 AM',
    expectedReturn: 'Tomorrow 8:00 AM',
    status: 'pending',
  },
  {
    id: '3',
    studentName: 'Fiifi Owusu',
    studentCode: 'BZ-2150',
    class: 'SHS 2B',
    reason: 'Dental appointment',
    requestedAt: 'Yesterday 3:00 PM',
    expectedReturn: 'Today 12:00 PM',
    status: 'approved',
  },
  {
    id: '4',
    studentName: 'Yaw Darko',
    studentCode: 'BZ-2201',
    class: 'SHS 2B',
    reason: 'Home weekend',
    requestedAt: 'Yesterday 2:00 PM',
    expectedReturn: 'Monday 8:00 AM',
    status: 'denied',
  },
];

type ExeatStatus = 'pending' | 'approved' | 'denied';

export default function TeacherExeatScreen() {
  const [exeats, setExeats] = useState(MOCK_EXEATS);
  const [activeTab, setActiveTab] = useState<'pending' | 'approved' | 'denied'>('pending');

  function approve(id: string) {
    setExeats(prev => prev.map(e => e.id === id ? { ...e, status: 'approved' } : e));
  }

  function deny(id: string) {
    setExeats(prev => prev.map(e => e.id === id ? { ...e, status: 'denied' } : e));
  }

  const pending = exeats.filter(e => e.status === 'pending').length;
  const filtered = exeats.filter(e => e.status === activeTab);

  function getStatusStyle(status: ExeatStatus) {
    if (status === 'approved') return { bg: COLORS.greenLight, text: COLORS.greenDark, label: 'Approved' };
    if (status === 'denied') return { bg: COLORS.redLight, text: COLORS.red, label: 'Denied' };
    return { bg: COLORS.amberLight, text: COLORS.amber, label: 'Pending' };
  }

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
          {pending > 0 && (
            <View style={styles.pendingBadge}>
              <Text style={styles.pendingBadgeText}>{pending} pending</Text>
            </View>
          )}
        </View>
        <Text style={styles.title}>Exeat Approvals</Text>
        <Text style={styles.subtitle}>SHS 2B · Mr. Boateng</Text>
      </View>

      {/* Coming soon banner */}
      <View style={{ backgroundColor: '#FFF8E1', padding: 10, alignItems: 'center' }}>
        <Text style={{ fontSize: 11, color: '#633806', fontWeight: '600' }}>
          ⚠️ Exeat approval is in demo mode — aggregate endpoint coming soon
        </Text>
      </View>

      {/* Tab bar */}
      <View style={styles.tabBar}>
        {[
          { key: 'pending', label: `Pending (${exeats.filter(e => e.status === 'pending').length})` },
          { key: 'approved', label: `Approved (${exeats.filter(e => e.status === 'approved').length})` },
          { key: 'denied', label: `Denied (${exeats.filter(e => e.status === 'denied').length})` },
        ].map(tab => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.tabActive]}
            onPress={() => setActiveTab(tab.key as 'pending' | 'approved' | 'denied')}
          >
            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* List */}
      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        {filtered.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyText}>No {activeTab} exeats</Text>
          </View>
        )}
        {filtered.map(exeat => {
          const style = getStatusStyle(exeat.status as ExeatStatus);
          return (
            <View key={exeat.id} style={styles.card}>
              {/* Student info */}
              <View style={styles.cardTop}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {exeat.studentName.split(' ').map(n => n[0]).join('')}
                  </Text>
                </View>
                <View style={styles.cardInfo}>
                  <Text style={styles.studentName}>{exeat.studentName}</Text>
                  <Text style={styles.studentCode}>{exeat.studentCode} · {exeat.class}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: style.bg }]}>
                  <Text style={[styles.statusText, { color: style.text }]}>{style.label}</Text>
                </View>
              </View>

              {/* Divider */}
              <View style={styles.divider} />

              {/* Details */}
              <View style={styles.detailRow}>
                <Text style={styles.detailIcon}>📝</Text>
                <Text style={styles.detailLabel}>Reason:</Text>
                <Text style={styles.detailVal}>{exeat.reason}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailIcon}>🕐</Text>
                <Text style={styles.detailLabel}>Requested:</Text>
                <Text style={styles.detailVal}>{exeat.requestedAt}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailIcon}>🔙</Text>
                <Text style={styles.detailLabel}>Return by:</Text>
                <Text style={styles.detailVal}>{exeat.expectedReturn}</Text>
              </View>

              {/* Action buttons for pending */}
              {exeat.status === 'pending' && (
                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.approveBtn]}
                    onPress={() => approve(exeat.id)}
                  >
                    <Text style={styles.approveBtnText}>✓ Approve</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.denyBtn]}
                    onPress={() => deny(exeat.id)}
                  >
                    <Text style={styles.denyBtnText}>✗ Deny</Text>
                  </TouchableOpacity>
                </View>
              )}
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
  header: { backgroundColor: COLORS.dark, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoMark: { width: 28, height: 28, borderRadius: 8, backgroundColor: COLORS.green, alignItems: 'center', justifyContent: 'center' },
  logoIcon: { fontSize: 14 },
  logoText: { fontSize: 16, fontWeight: '600', color: COLORS.white },
  pendingBadge: { backgroundColor: COLORS.amber, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  pendingBadgeText: { fontSize: 11, fontWeight: '700', color: COLORS.white },
  title: { fontSize: 20, fontWeight: '700', color: COLORS.white, marginBottom: 2 },
  subtitle: { fontSize: 12, color: '#666' },
  tabBar: { flexDirection: 'row', backgroundColor: COLORS.white, borderBottomWidth: 0.5, borderBottomColor: '#E0DDD5' },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: COLORS.green },
  tabText: { fontSize: 11, fontWeight: '500', color: COLORS.textSecondary },
  tabTextActive: { color: COLORS.green, fontWeight: '600' },
  body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyIcon: { fontSize: 40, marginBottom: 10 },
  emptyText: { fontSize: 14, color: COLORS.textSecondary },
  card: { backgroundColor: COLORS.white, borderRadius: 14, borderWidth: 0.5, borderColor: '#E0DDD5', padding: 14, marginBottom: 12 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.greenLight, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 13, fontWeight: '700', color: COLORS.greenDark },
  cardInfo: { flex: 1 },
  studentName: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  studentCode: { fontSize: 11, color: COLORS.textSecondary, marginTop: 1 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  statusText: { fontSize: 10, fontWeight: '600' },
  divider: { height: 0.5, backgroundColor: '#F0EDE5', marginBottom: 12 },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  detailIcon: { fontSize: 14 },
  detailLabel: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary, width: 70 },
  detailVal: { fontSize: 12, color: COLORS.textPrimary, flex: 1 },
  actionRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  actionBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  approveBtn: { backgroundColor: COLORS.green },
  approveBtnText: { fontSize: 13, fontWeight: '700', color: COLORS.white },
  denyBtn: { backgroundColor: COLORS.redLight },
  denyBtnText: { fontSize: 13, fontWeight: '700', color: COLORS.red },
});