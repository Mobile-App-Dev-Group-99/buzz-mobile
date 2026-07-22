import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { attendanceApi } from '../../src/services/api';

const COLORS = {
  green: '#1D9E75', greenLight: '#E1F5EE', greenDark: '#0F6E56',
  dark: '#1a1a18', amber: '#BA7517', amberLight: '#FAEEDA',
  red: '#A32D2D', redLight: '#FCEBEB', blue: '#185FA5', blueLight: '#E6F1FB',
  gray: '#F7F6F2', white: '#ffffff', textPrimary: '#1a1a18', textSecondary: '#888888',
};

export default function AdminDashboardScreen() {
  const [summary, setSummary] = useState<any>(null);
  const [liveFeed, setLiveFeed] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState('');

  useEffect(() => {
    (async () => {
      const name = await SecureStore.getItemAsync('user_username');
      setUsername(name || 'Admin');
      try {
        const [summaryRes, liveRes] = await Promise.all([
          attendanceApi.get('/api/attendance/summary/today'),
          attendanceApi.get('/api/attendance/live'),
        ]);
        setSummary(summaryRes.data);
          setLiveFeed(Array.isArray(liveRes.data) ? liveRes.data.slice(0, 5) : []);
      } catch (e) { }
      setLoading(false);
    })();
  }, []);

  const present = summary?.presentToday || 0;
  const late = summary?.lateArrivals || 0;
  const absent = summary?.absent || 0;
  const onExeat = summary?.onExeat || 0;

  const stats = [
    { label: 'On Campus', val: String(present), icon: '✓', bg: COLORS.greenLight, color: COLORS.greenDark },
    { label: 'Late Arrivals', val: String(late), icon: '-', bg: COLORS.amberLight, color: COLORS.amber },
    { label: 'Absent', val: String(absent), icon: '✗', bg: COLORS.redLight, color: COLORS.red },
    { label: 'On Exeat', val: String(onExeat), icon: '-', bg: COLORS.blueLight, color: COLORS.blue },
  ];

  function getFeedStyle(status: string) {
    if (status === 'ARRIVED') return { bg: COLORS.greenLight, text: COLORS.greenDark, label: 'Arrived' };
    if (status === 'LATE') return { bg: COLORS.amberLight, text: COLORS.amber, label: 'Late' };
    if (status === 'DEPARTED') return { bg: COLORS.blueLight, text: COLORS.blue, label: 'Departed' };
    return { bg: COLORS.redLight, text: COLORS.red, label: status };
  }

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.logoRow}>
            <View style={styles.logoMark}><Text style={styles.logoIcon}>B</Text></View>
            <Text style={styles.logoText}>BuzzApp</Text>
          </View>
          <View style={styles.liveBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        </View>
        <Text style={styles.title}>Admin Dashboard</Text>
        <Text style={styles.subtitle}>{username}</Text>
      </View>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        {loading ? (
          <ActivityIndicator size="large" color={COLORS.green} style={{ marginTop: 40 }} />
        ) : (
          <>
            <View style={styles.statsGrid}>
              {stats.map(stat => (
                <View key={stat.label} style={styles.statCard}>
                  <View style={[styles.statIconWrap, { backgroundColor: stat.bg }]}>
                    <Text style={styles.statIcon}>{stat.icon}</Text>
                  </View>
                  <Text style={styles.statVal}>{stat.val}</Text>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                </View>
              ))}
            </View>

            {liveFeed.length > 0 && (
              <>
                <Text style={styles.sectionLabel}>LIVE GATE ACTIVITY</Text>
                <View style={styles.card}>
                  {liveFeed.map((item: any, index: number) => {
                    const style = getFeedStyle(item.status);
                    return (
                      <View
                        key={item.id || index}
                        style={[styles.feedRow, index < liveFeed.length - 1 && styles.feedRowBorder]}
                      >
                        <View style={[styles.feedAvatar, { backgroundColor: style.bg }]}>
                          <Text style={[styles.feedAvatarText, { color: style.text }]}>
                            {item.studentName ? item.studentName.split(' ').map((n: string) => n[0]).join('') : '?'}
                          </Text>
                        </View>
                        <View style={styles.feedInfo}>
                          <Text style={styles.feedName}>{item.studentName || 'Unknown'}</Text>
                          <Text style={styles.feedMeta}>{item.gate || ''}</Text>
                        </View>
                        <View style={[styles.statusBadge, { backgroundColor: style.bg }]}>
                          <Text style={[styles.statusText, { color: style.text }]}>{style.label}</Text>
                        </View>
                        <Text style={styles.feedTime}>
                          {item.scannedAt ? new Date(item.scannedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </>
            )}
          </>
        )}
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
});
