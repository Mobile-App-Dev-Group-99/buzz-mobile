import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { safetyApi } from '../../src/services/api';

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

type ExeatStatus = 'PENDING' | 'APPROVED' | 'DENIED' | 'RETURNED';
type TabFilter = 'PENDING' | 'APPROVED' | 'DENIED';

interface Exeat {
  id: number;
  studentId: number;
  schoolId: number;
  reason: string;
  approvedBy: number | null;
  expectedReturn: string | null;
  actualReturn: string | null;
  status: ExeatStatus;
  createdAt: string;
}

function getStatusStyle(status: ExeatStatus) {
  if (status === 'APPROVED' || status === 'RETURNED') return { bg: COLORS.greenLight, text: COLORS.greenDark, label: status === 'RETURNED' ? 'Returned' : 'Approved' };
  if (status === 'DENIED') return { bg: COLORS.redLight, text: COLORS.red, label: 'Denied' };
  return { bg: COLORS.amberLight, text: COLORS.amber, label: 'Pending' };
}

function formatDate(iso: string | null) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ' ' +
    d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

export default function TeacherExeatScreen() {
  const [exeats, setExeats] = useState<Exeat[]>([]);
  const [activeTab, setActiveTab] = useState<TabFilter>('PENDING');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [acting, setActing] = useState<number | null>(null);
  const [userId, setUserId] = useState<number | null>(null);

  async function fetchExeats() {
    try {
      const res = await safetyApi.get('/api/exeat/school');
      setExeats(res.data || []);
    } catch (e) {}
  }

  useEffect(() => {
    (async () => {
      const uid = await SecureStore.getItemAsync('user_id');
      if (uid) setUserId(Number(uid));
      await fetchExeats();
      setLoading(false);
    })();
  }, []);

  async function onRefresh() {
    setRefreshing(true);
    await fetchExeats();
    setRefreshing(false);
  }

  async function approve(id: number) {
    if (!userId || acting !== null) return;
    setActing(id);
    try {
      await safetyApi.put(`/api/exeat/${id}/approve`, { approvedBy: userId });
      await fetchExeats();
    } catch (e) {}
    setActing(null);
  }

  async function deny(id: number) {
    if (!userId || acting !== null) return;
    setActing(id);
    try {
      await safetyApi.put(`/api/exeat/${id}/deny`, { approvedBy: userId });
      await fetchExeats();
    } catch (e) {}
    setActing(null);
  }

  const pendingCount = exeats.filter(e => e.status === 'PENDING').length;
  const filtered = exeats.filter(e => e.status === activeTab);

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.logoRow}>
            <View style={styles.logoMark}>
              <Text style={styles.logoIcon}>B</Text>
            </View>
            <Text style={styles.logoText}>BuzzApp</Text>
          </View>
          {pendingCount > 0 && (
            <View style={styles.pendingBadge}>
              <Text style={styles.pendingBadgeText}>{pendingCount} pending</Text>
            </View>
          )}
        </View>
        <Text style={styles.title}>Exeat Approvals</Text>
      </View>

      <View style={styles.tabBar}>
        {([
          { key: 'PENDING' as TabFilter, label: `Pending (${exeats.filter(e => e.status === 'PENDING').length})` },
          { key: 'APPROVED' as TabFilter, label: `Approved (${exeats.filter(e => e.status === 'APPROVED' || e.status === 'RETURNED').length})` },
          { key: 'DENIED' as TabFilter, label: `Denied (${exeats.filter(e => e.status === 'DENIED').length})` },
        ]).map(tab => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.tabActive]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={COLORS.green} style={{ marginTop: 40 }} />
      ) : (
        <ScrollView
          style={styles.body}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.green} />}
        >
          {filtered.length === 0 && (
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>-</Text>
              <Text style={styles.emptyText}>No {activeTab.toLowerCase()} exeats</Text>
            </View>
          )}
          {filtered.map(exeat => {
            const style = getStatusStyle(exeat.status);
            const isActing = acting === exeat.id;
            return (
              <View key={exeat.id} style={styles.card}>
                <View style={styles.cardTop}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>#{exeat.studentId}</Text>
                  </View>
                  <View style={styles.cardInfo}>
                    <Text style={styles.studentName}>Student #{exeat.studentId}</Text>
                    <Text style={styles.studentCode}>Requested {formatDate(exeat.createdAt)}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: style.bg }]}>
                    <Text style={[styles.statusText, { color: style.text }]}>{style.label}</Text>
                  </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.detailRow}>
                  <Text style={styles.detailIcon}>-</Text>
                  <Text style={styles.detailLabel}>Reason:</Text>
                  <Text style={styles.detailVal}>{exeat.reason || '—'}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailIcon}>-</Text>
                  <Text style={styles.detailLabel}>Return by:</Text>
                  <Text style={styles.detailVal}>{formatDate(exeat.expectedReturn)}</Text>
                </View>
                {exeat.actualReturn && (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailIcon}>-</Text>
                    <Text style={styles.detailLabel}>Returned:</Text>
                    <Text style={styles.detailVal}>{formatDate(exeat.actualReturn)}</Text>
                  </View>
                )}

                {exeat.status === 'PENDING' && (
                  <View style={styles.actionRow}>
                    <TouchableOpacity
                      style={[styles.actionBtn, styles.approveBtn, isActing && { opacity: 0.5 }]}
                      onPress={() => approve(exeat.id)}
                      disabled={isActing}
                    >
                      <Text style={styles.approveBtnText}>{isActing ? '...' : '✓ Approve'}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionBtn, styles.denyBtn, isActing && { opacity: 0.5 }]}
                      onPress={() => deny(exeat.id)}
                      disabled={isActing}
                    >
                      <Text style={styles.denyBtnText}>{isActing ? '...' : '✗ Deny'}</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          })}
          <View style={{ height: 30 }} />
        </ScrollView>
      )}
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
  avatarText: { fontSize: 11, fontWeight: '700', color: COLORS.greenDark },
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
