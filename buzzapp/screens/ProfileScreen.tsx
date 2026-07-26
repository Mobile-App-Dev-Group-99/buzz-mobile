import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { attendanceApi } from '../src/services/api';
import { useTheme } from '../src/context/ThemeContext';

export default function ProfileScreen({ onLogout }: { onLogout?: () => void }) {
  const { colors, mode, setMode } = useTheme();
  const [parent, setParent] = useState<any>(null);
  const [children, setChildren] = useState<any[]>([]);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const storedEmail = await SecureStore.getItemAsync('user_email');
        setEmail(storedEmail || '');
        const res = await attendanceApi.get('/api/parent/me/children');
        const data = res.data;
        setParent(data.parent || null);
        setChildren(data.children || []);
      } catch (e) { console.warn('Failed:', e); }
      setLoading(false);
    })();
  }, []);

  const parentName = parent ? `${parent.firstName || ''} ${parent.lastName || ''}`.trim() : 'Parent';
  const initials = parentName.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase();

  const s = styles(colors);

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
        <Text style={s.parentName}>{parentName}</Text>
        <Text style={s.parentSchool}>{email}</Text>
        <View style={s.infoRow}>
          <View style={s.infoItem}>
            <Text style={s.infoVal}>{children.length}</Text>
            <Text style={s.infoLabel}>Children</Text>
          </View>
          <View style={s.infoDivider} />
          <View style={s.infoItem}>
            <Text style={s.infoVal}>{children.length > 0 ? '—' : '—'}</Text>
            <Text style={s.infoLabel}>Avg Attendance</Text>
          </View>
          <View style={s.infoDivider} />
          <View style={s.infoItem}>
            <Text style={s.infoVal}>—</Text>
            <Text style={s.infoLabel}>Day Streak</Text>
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
              <Text style={s.cardLabel}>Name</Text>
              <Text style={s.cardVal}>{parentName}</Text>
            </View>
          </View>
        </View>

        <Text style={s.sectionLabel}>MY CHILDREN</Text>
        <View style={s.card}>
          {children.length === 0 ? (
            <View style={s.cardRow}>
              <Text style={s.cardVal}>No children linked</Text>
            </View>
          ) : children.map((child: any, index: number) => (
            <View key={child.id || index}>
              <View style={s.childRow}>
                <View style={s.childAvatar}>
                  <Text style={s.childAvatarText}>
                    {((child.firstName || 'S')[0] + (child.lastName || '')[0]).toUpperCase()}
                  </Text>
                </View>
                <View style={s.childBody}>
                  <Text style={s.childName}>{child.firstName} {child.lastName}</Text>
                  <Text style={s.childClass}>{child.className || '—'}</Text>
                </View>
              </View>
              {index < children.length - 1 && <View style={s.cardDivider} />}
            </View>
          ))}
        </View>

        <Text style={s.sectionLabel}>SETTINGS</Text>
        <View style={s.card}>
          <View style={s.themeRow}>
            <Text style={s.themeIcon}>◐</Text>
            <View style={s.themeBody}>
              <Text style={s.themeTitle}>Appearance</Text>
              <Text style={s.themeSub}>Current: {mode === 'system' ? 'System' : mode === 'dark' ? 'Dark' : 'Light'}</Text>
            </View>
          </View>
          <View style={s.themeOptions}>
            {(['light', 'system', 'dark'] as const).map((m) => (
              <TouchableOpacity
                key={m}
                style={[s.themeOption, mode === m && s.themeOptionActive]}
                onPress={() => setMode(m)}
              >
                <Text style={[s.themeOptionText, mode === m && s.themeOptionTextActive]}>
                  {m === 'light' ? 'Light' : m === 'dark' ? 'Dark' : 'System'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={s.cardDivider} />
          <TouchableOpacity style={s.menuRow} onPress={() => Alert.alert('Notification Settings', 'Manage which alerts you receive for your children\u2019s attendance, exeats, and absences.')}>
            <Text style={s.menuIcon}>!</Text>
            <View style={s.menuBody}>
              <Text style={s.menuTitle}>Notification Settings</Text>
              <Text style={s.menuSub}>Manage your alert preferences</Text>
            </View>
            <Text style={s.menuArrow}>›</Text>
          </TouchableOpacity>
          <View style={s.cardDivider} />
          <TouchableOpacity style={s.menuRow} onPress={() => Alert.alert('Change Password', 'Please contact your school administrator to change your password.')}>
            <Text style={s.menuIcon}>#</Text>
            <View style={s.menuBody}>
              <Text style={s.menuTitle}>Change Password</Text>
              <Text style={s.menuSub}>Update your account password</Text>
            </View>
            <Text style={s.menuArrow}>›</Text>
          </TouchableOpacity>
          <View style={s.cardDivider} />
          <TouchableOpacity style={s.menuRow} onPress={() => Alert.alert('SMS Fallback', 'SMS alerts for parents without internet will be available in a future update.')}>
            <Text style={s.menuIcon}>→</Text>
            <View style={s.menuBody}>
              <Text style={s.menuTitle}>SMS Fallback</Text>
              <Text style={s.menuSub}>Enable SMS alerts for no internet</Text>
            </View>
            <Text style={s.menuArrow}>›</Text>
          </TouchableOpacity>
          <View style={s.cardDivider} />
          <TouchableOpacity style={s.menuRow} onPress={() => Alert.alert('Language', 'English\n\nAdditional languages will be supported in a future update.')}>
            <Text style={s.menuIcon}>≡</Text>
            <View style={s.menuBody}>
              <Text style={s.menuTitle}>Language</Text>
              <Text style={s.menuSub}>English</Text>
            </View>
            <Text style={s.menuArrow}>›</Text>
          </TouchableOpacity>
          <View style={s.cardDivider} />
          <TouchableOpacity style={s.menuRow} onPress={() => Alert.alert('Help & Support', 'BuzzApp v1.5\nGroup 99 · CodeQuest 2026\n\nFor support, contact your school administrator.')}>
            <Text style={s.menuIcon}>?</Text>
            <View style={s.menuBody}>
              <Text style={s.menuTitle}>Help & Support</Text>
              <Text style={s.menuSub}>Contact your school admin</Text>
            </View>
            <Text style={s.menuArrow}>›</Text>
          </TouchableOpacity>
          <View style={s.cardDivider} />
          <TouchableOpacity style={s.menuRow} onPress={() => Alert.alert('Terms & Privacy Policy', 'By using BuzzApp, your data is handled in accordance with FERPA and local data protection regulations.\n\nFull policy coming soon.')}>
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
    parentName: { fontSize: 18, fontWeight: '700', color: colors.white, marginBottom: 4 },
    parentSchool: { fontSize: 12, color: colors.textSecondary, marginBottom: 16 },
    infoRow: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: 14, width: '100%' },
    infoItem: { flex: 1, alignItems: 'center' },
    infoVal: { fontSize: 18, fontWeight: '700', color: colors.white },
    infoLabel: { fontSize: 10, color: colors.textSecondary, marginTop: 2 },
    infoDivider: { width: 0.5, backgroundColor: 'rgba(255,255,255,0.1)', marginHorizontal: 8 },
    body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },
    sectionLabel: { fontSize: 10, fontWeight: '700', color: colors.textSecondary, letterSpacing: 0.6, marginBottom: 8, marginLeft: 4 },
    card: { backgroundColor: colors.card, borderRadius: 10, borderWidth: 1, borderColor: colors.border, marginBottom: 20, overflow: 'hidden' },
    cardRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
    cardIcon: { fontSize: 20 },
    cardBody: { flex: 1 },
    cardLabel: { fontSize: 10, color: colors.textSecondary, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.4 },
    cardVal: { fontSize: 13, fontWeight: '500', color: colors.textPrimary, marginTop: 2 },
    cardDivider: { height: 1, backgroundColor: colors.border, marginHorizontal: 14 },
    childRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
    childAvatar: { width: 40, height: 40, borderRadius: 8, backgroundColor: colors.greenLight, alignItems: 'center', justifyContent: 'center' },
    childAvatarText: { fontSize: 14, fontWeight: '700', color: colors.greenDark },
    childBody: { flex: 1 },
    childName: { fontSize: 13, fontWeight: '600', color: colors.textPrimary },
    childClass: { fontSize: 11, color: colors.textSecondary, marginTop: 1 },
    themeRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
    themeIcon: { fontSize: 20 },
    themeBody: { flex: 1 },
    themeTitle: { fontSize: 13, fontWeight: '500', color: colors.textPrimary },
    themeSub: { fontSize: 11, color: colors.textSecondary, marginTop: 1 },
    themeOptions: { flexDirection: 'row', paddingHorizontal: 14, paddingBottom: 14, gap: 8 },
    themeOption: { flex: 1, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: colors.border, alignItems: 'center', backgroundColor: colors.inputBg },
    themeOptionActive: { borderColor: colors.green, backgroundColor: colors.greenLight },
    themeOptionText: { fontSize: 12, fontWeight: '500', color: colors.textSecondary },
    themeOptionTextActive: { color: colors.greenDark, fontWeight: '600' },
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
