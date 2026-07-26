import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { attendanceApi } from '../../src/services/api';
import { useTheme } from '../../src/context/ThemeContext';

export default function AdminDashboardScreen() {
  const { colors } = useTheme();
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
      } catch (e) { console.warn('Failed:', e); }
      setLoading(false);
    })();
  }, []);

  const present = summary?.presentToday || 0;
  const late = summary?.lateArrivals || 0;
  const absent = summary?.absent || 0;
  const onExeat = summary?.onExeat || 0;

  const stats = [
    { label: 'On Campus', val: String(present), icon: '✓', bg: colors.greenLight, color: colors.greenDark },
    { label: 'Late Arrivals', val: String(late), icon: '-', bg: colors.amberLight, color: colors.amber },
    { label: 'Absent', val: String(absent), icon: '✗', bg: colors.redLight, color: colors.red },
    { label: 'On Exeat', val: String(onExeat), icon: '-', bg: colors.blueLight, color: colors.blue },
  ];

  function getFeedStyle(status: string) {
    if (status === 'ARRIVED') return { bg: colors.greenLight, text: colors.greenDark, label: 'Arrived' };
    if (status === 'LATE') return { bg: colors.amberLight, text: colors.amber, label: 'Late' };
    if (status === 'DEPARTED') return { bg: colors.blueLight, text: colors.blue, label: 'Departed' };
    return { bg: colors.redLight, text: colors.red, label: status };
  }

  const s = styles(colors);

  return (
    <View style={s.root}>
      <View style={s.header}>
        <View style={s.headerTop}>
          <View style={s.logoRow}>
            <View style={s.logoMark}><Text style={s.logoIcon}>B</Text></View>
            <Text style={s.logoText}>BuzzApp</Text>
          </View>
          <View style={s.liveBadge}>
            <View style={s.liveDot} />
            <Text style={s.liveText}>LIVE</Text>
          </View>
        </View>
        <Text style={s.title}>Admin Dashboard</Text>
        <Text style={s.subtitle}>{username}</Text>
      </View>

      <ScrollView style={s.body} showsVerticalScrollIndicator={false}>
        {loading ? (
          <ActivityIndicator size="large" color={colors.green} style={{ marginTop: 40 }} />
        ) : (
          <>
            <View style={s.statsGrid}>
              {stats.map(stat => (
                <View key={stat.label} style={s.statCard}>
                  <View style={[s.statIconWrap, { backgroundColor: stat.bg }]}>
                    <Text style={s.statIcon}>{stat.icon}</Text>
                  </View>
                  <Text style={s.statVal}>{stat.val}</Text>
                  <Text style={s.statLabel}>{stat.label}</Text>
                </View>
              ))}
            </View>

            {liveFeed.length > 0 && (
              <>
                <Text style={s.sectionLabel}>LIVE GATE ACTIVITY</Text>
                <View style={s.card}>
                  {liveFeed.map((item: any, index: number) => {
                    const style = getFeedStyle(item.status);
                    return (
                      <View
                        key={item.id || index}
                        style={[s.feedRow, index < liveFeed.length - 1 && s.feedRowBorder]}
                      >
                        <View style={[s.feedAvatar, { backgroundColor: style.bg }]}>
                          <Text style={[s.feedAvatarText, { color: style.text }]}>
                            {item.studentName ? item.studentName.split(' ').map((n: string) => n[0]).join('') : '?'}
                          </Text>
                        </View>
                        <View style={s.feedInfo}>
                          <Text style={s.feedName}>{item.studentName || 'Unknown'}</Text>
                          <Text style={s.feedMeta}>{item.gate || ''}</Text>
                        </View>
                        <View style={[s.statusBadge, { backgroundColor: style.bg }]}>
                          <Text style={[s.statusText, { color: style.text }]}>{style.label}</Text>
                        </View>
                        <Text style={s.feedTime}>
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

function styles(colors: any) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    header: { backgroundColor: colors.headerBg, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18 },
    headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    logoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    logoMark: { width: 28, height: 28, borderRadius: 8, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
    logoIcon: { fontSize: 14 },
    logoText: { fontSize: 16, fontWeight: '600', color: colors.white },
    liveBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(29,158,117,0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
    liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.green },
    liveText: { fontSize: 10, fontWeight: '700', color: colors.green, letterSpacing: 1 },
    title: { fontSize: 20, fontWeight: '700', color: colors.white, marginBottom: 2 },
    subtitle: { fontSize: 12, color: '#666' },
    body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },
    sectionLabel: { fontSize: 10, fontWeight: '700', color: '#bbb', letterSpacing: 0.6, marginBottom: 8, marginLeft: 4 },
    statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
    statCard: { width: '47%', backgroundColor: colors.card, borderRadius: 10, padding: 14, alignItems: 'flex-start' },
    statIconWrap: { width: 36, height: 36, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
    statIcon: { fontSize: 16 },
    statVal: { fontSize: 28, fontWeight: '700', color: colors.textPrimary, letterSpacing: -1 },
    statLabel: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
    card: { backgroundColor: colors.card, borderRadius: 10, borderWidth: 1, borderColor: colors.border, marginBottom: 16, overflow: 'hidden' },
    feedRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
    feedRowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
    feedAvatar: { width: 36, height: 36, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
    feedAvatarText: { fontSize: 11, fontWeight: '700' },
    feedInfo: { flex: 1 },
    feedName: { fontSize: 13, fontWeight: '600', color: colors.textPrimary },
    feedMeta: { fontSize: 11, color: colors.textSecondary, marginTop: 1 },
    statusBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 20 },
    statusText: { fontSize: 10, fontWeight: '600' },
    feedTime: { fontSize: 10, color: '#bbb' },
  });
}
