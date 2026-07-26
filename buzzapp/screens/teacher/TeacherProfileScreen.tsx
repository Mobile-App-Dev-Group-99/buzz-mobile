import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { attendanceApi } from '../../src/services/api';
import { useTheme } from '../../src/context/ThemeContext';

export default function TeacherProfileScreen({ onLogout }: { onLogout?: () => void }) {
  const { colors, mode, setMode } = useTheme();
  const s = styles(colors);
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [className, setClassName] = useState('');
  const [studentCount, setStudentCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const storedEmail = await SecureStore.getItemAsync('user_email');
        const storedUsername = await SecureStore.getItemAsync('user_username');
        setEmail(storedEmail || '');
        setUsername(storedUsername || storedEmail?.split('@')[0] || '');

        const classRes = await attendanceApi.get('/api/teacher/me/class');
        const data = classRes.data;
        setClassName(data.className || '');
        if (data.className) {
          const stuRes = await attendanceApi.get(`/api/admin/students/class/${data.className}`);
          setStudentCount((stuRes.data || []).length);
        }
      } catch (e) { console.warn('Failed:', e); }
      setLoading(false);
    })();
  }, []);

  const name = username || email.split('@')[0] || 'Teacher';
  const initials = name.split(/[.\s]/).map((n: string) => n[0]).join('').slice(0, 2).toUpperCase();

  const cycleTheme = () => {
    const next = mode === 'system' ? 'light' : mode === 'light' ? 'dark' : 'system';
    setMode(next);
  };

  const themeLabel = mode === 'system' ? 'System' : mode === 'light' ? 'Light' : 'Dark';

  if (loading) {
    return (
      <View style={[s.root, { alignItems: 'center', justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={colors.green} />
      </View>
    );
  }

  return (
    <View style={s.root}>
      <View style={s.header}>
        <Text style={s.headerTitle}>Profile</Text>
        <View style={s.avatarWrap}>
          <View style={s.avatar}>
            <Text style={s.avatarText}>{initials || '?'}</Text>
          </View>
          <View style={s.avatarBadge}>
            <Text style={s.avatarBadgeText}>✓</Text>
          </View>
        </View>
        <Text style={s.teacherName}>{name}</Text>
        <Text style={s.teacherRole}>Teacher · {email}</Text>
        <View style={s.statsRow}>
          <View style={s.statItem}>
            <Text style={s.statVal}>{studentCount || '—'}</Text>
            <Text style={s.statLabel}>Students</Text>
          </View>
          <View style={s.statDivider} />
          <View style={s.statItem}>
            <Text style={s.statVal}>{className || '—'}</Text>
            <Text style={s.statLabel}>My Class</Text>
          </View>
          <View style={s.statDivider} />
          <View style={s.statItem}>
            <Text style={s.statVal}>{studentCount > 0 ? '✓' : '—'}</Text>
            <Text style={s.statLabel}>Avg Attend.</Text>
          </View>
        </View>
      </View>

      <ScrollView style={s.body} showsVerticalScrollIndicator={false}>
        <Text style={s.sectionLabel}>ACCOUNT</Text>
        <View style={s.card}>
          <View style={s.cardRow}>
<Text style={s.cardIcon}>✉</Text>
              <View style={s.cardBody}>
                <Text style={s.cardLabel}>Email</Text>
              <Text style={s.cardVal}>{email || '—'}</Text>
            </View>
          </View>
          <View style={s.cardDivider} />
          <View style={s.cardRow}>
<Text style={s.cardIcon}>◎</Text>
              <View style={s.cardBody}>
                <Text style={s.cardLabel}>Username</Text>
              <Text style={s.cardVal}>{username || '—'}</Text>
            </View>
          </View>
        </View>

        <Text style={s.sectionLabel}>SETTINGS</Text>
        <View style={s.card}>
          <TouchableOpacity style={s.menuRow} onPress={cycleTheme}>
            <Text style={s.menuIcon}>◐</Text>
            <View style={s.menuBody}>
              <Text style={s.menuTitle}>Theme</Text>
              <Text style={s.menuSub}>Currently: {themeLabel}</Text>
            </View>
            <Text style={s.menuArrow}>›</Text>
          </TouchableOpacity>
          <View style={s.cardDivider} />
          <TouchableOpacity style={s.menuRow}>
            <Text style={s.menuIcon}>!</Text>
            <View style={s.menuBody}>
              <Text style={s.menuTitle}>Notification Settings</Text>
              <Text style={s.menuSub}>Manage alert preferences</Text>
            </View>
            <Text style={s.menuArrow}>›</Text>
          </TouchableOpacity>
          <View style={s.cardDivider} />
          <TouchableOpacity style={s.menuRow}>
            <Text style={s.menuIcon}>#</Text>
            <View style={s.menuBody}>
              <Text style={s.menuTitle}>Change Password</Text>
              <Text style={s.menuSub}>Update your password</Text>
            </View>
            <Text style={s.menuArrow}>›</Text>
          </TouchableOpacity>
          <View style={s.cardDivider} />
          <TouchableOpacity style={s.menuRow}>
            <Text style={s.menuIcon}>?</Text>
            <View style={s.menuBody}>
              <Text style={s.menuTitle}>Help & Support</Text>
              <Text style={s.menuSub}>Contact school admin</Text>
            </View>
            <Text style={s.menuArrow}>›</Text>
          </TouchableOpacity>
          <View style={s.cardDivider} />
          <TouchableOpacity style={s.menuRow}>
            <Text style={s.menuIcon}>≡</Text>
            <View style={s.menuBody}>
              <Text style={s.menuTitle}>Terms & Privacy Policy</Text>
              <Text style={s.menuSub}>Read our policies</Text>
            </View>
            <Text style={s.menuArrow}>›</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={s.logoutBtn} onPress={onLogout}>
          <Text style={s.logoutIcon}>✕</Text>
          <Text style={s.logoutText}>Log Out</Text>
        </TouchableOpacity>

        <Text style={s.version}>BuzzApp v1.5 · Group 99 · CodeQuest 2026</Text>
        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

function styles(colors: any) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    header: { backgroundColor: colors.headerBg, paddingTop: 50, paddingBottom: 20, paddingHorizontal: 18, alignItems: 'center' },
    headerTitle: { fontSize: 16, fontWeight: '600', color: colors.textSecondary, alignSelf: 'flex-start', marginBottom: 16 },
    avatarWrap: { position: 'relative', marginBottom: 12 },
    avatar: { width: 72, height: 72, borderRadius: 8, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
    avatarText: { fontSize: 24, fontWeight: '700', color: colors.white },
    avatarBadge: { position: 'absolute', bottom: 0, right: 0, width: 22, height: 22, borderRadius: 8, backgroundColor: colors.green, borderWidth: 2, borderColor: colors.headerBg, alignItems: 'center', justifyContent: 'center' },
    avatarBadgeText: { fontSize: 10, color: colors.white, fontWeight: '700' },
    teacherName: { fontSize: 18, fontWeight: '700', color: colors.white, marginBottom: 4 },
    teacherRole: { fontSize: 12, color: colors.textSecondary, marginBottom: 16 },
    statsRow: { flexDirection: 'row', backgroundColor: colors.inputBg, borderRadius: 12, padding: 14, width: '100%' },
    statItem: { flex: 1, alignItems: 'center' },
    statVal: { fontSize: 16, fontWeight: '700', color: colors.white },
    statLabel: { fontSize: 10, color: colors.textSecondary, marginTop: 2 },
    statDivider: { width: 0.5, backgroundColor: colors.border, marginHorizontal: 8 },
    body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },
    sectionLabel: { fontSize: 10, fontWeight: '700', color: colors.textSecondary, letterSpacing: 0.6, marginBottom: 8, marginLeft: 4 },
    card: { backgroundColor: colors.card, borderRadius: 10, borderWidth: 1, borderColor: colors.border, marginBottom: 20, overflow: 'hidden' },
    cardRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
    cardIcon: { fontSize: 20 },
    cardBody: { flex: 1 },
    cardLabel: { fontSize: 10, color: colors.textSecondary, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.4 },
    cardVal: { fontSize: 13, fontWeight: '500', color: colors.textPrimary, marginTop: 2 },
    cardDivider: { height: 1, backgroundColor: colors.border, marginHorizontal: 14 },
    menuRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
    menuIcon: { fontSize: 20 },
    menuBody: { flex: 1 },
    menuTitle: { fontSize: 13, fontWeight: '500', color: colors.textPrimary },
    menuSub: { fontSize: 11, color: colors.textSecondary, marginTop: 1 },
    menuArrow: { fontSize: 20, color: colors.textSecondary },
    logoutBtn: { backgroundColor: colors.redLight, borderRadius: 6, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 12 },
    logoutIcon: { fontSize: 18 },
    logoutText: { fontSize: 14, fontWeight: '600', color: colors.red },
    version: { fontSize: 11, color: colors.textSecondary, textAlign: 'center', marginBottom: 8 },
  });
}
