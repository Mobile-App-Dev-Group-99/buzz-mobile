import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator, Alert, Modal, TextInput } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { attendanceApi, authApi } from '../../src/services/api';
import { useTheme } from '../../src/context/ThemeContext';

export default function AdminProfileScreen({ onLogout }: { onLogout?: () => void }) {
  const { colors, mode, setMode } = useTheme();
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [schoolId, setSchoolId] = useState('');
  const [loading, setLoading] = useState(true);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const storedEmail = await SecureStore.getItemAsync('user_email');
        const storedUsername = await SecureStore.getItemAsync('user_username');
        const storedSchoolId = await SecureStore.getItemAsync('user_school_id');
        setEmail(storedEmail || '');
        setUsername(storedUsername || storedEmail?.split('@')[0] || '');
        setSchoolId(storedSchoolId || '');
      } catch (e) { console.warn('Failed:', e); }
      setLoading(false);
    })();
  }, []);

  const name = username || email.split('@')[0] || 'Admin';
  const initials = name.split(/[.\s]/).map((n: string) => n[0]).join('').slice(0, 2).toUpperCase();

  async function handleChangePassword() {
    if (!newPassword || newPassword.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }
    setChangingPassword(true);
    try {
      await authApi.post('/api/auth/admin/reset-password', {
        email: email,
        newPassword: newPassword,
      });
      setShowPasswordModal(false);
      setNewPassword('');
      Alert.alert('Success', 'Password updated successfully');
    } catch (e: any) {
      const msg = e?.response?.data?.message || 'Failed to change password';
      Alert.alert('Error', msg);
    } finally {
      setChangingPassword(false);
    }
  }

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
        <Text style={s.headerTitle}>Admin Profile</Text>
        <View style={s.avatarWrap}>
          <View style={s.avatar}>
            <Text style={s.avatarText}>{initials || '?'}</Text>
          </View>
          <View style={s.avatarBadge}>
            <Text style={s.avatarBadgeText}>✓</Text>
          </View>
        </View>
        <Text style={s.adminName}>{name}</Text>
        <Text style={s.adminRole}>Administrator · {email}</Text>
        <View style={s.statsRow}>
          <View style={s.statItem}>
            <Text style={s.statVal}>—</Text>
            <Text style={s.statLabel}>Total Students</Text>
          </View>
          <View style={s.statDivider} />
          <View style={s.statItem}>
            <Text style={s.statVal}>—</Text>
            <Text style={s.statLabel}>Total Staff</Text>
          </View>
          <View style={s.statDivider} />
          <View style={s.statItem}>
            <Text style={s.statVal}>2</Text>
            <Text style={s.statLabel}>Active Gates</Text>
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
            <Text style={s.cardIcon}>◉</Text>
            <View style={s.cardBody}>
              <Text style={s.cardLabel}>Username</Text>
              <Text style={s.cardVal}>{username || '—'}</Text>
            </View>
          </View>
          <View style={s.cardDivider} />
          <View style={s.cardRow}>
            <Text style={s.cardIcon}>#</Text>
            <View style={s.cardBody}>
              <Text style={s.cardLabel}>School ID</Text>
              <Text style={s.cardVal}>{schoolId || '—'}</Text>
            </View>
          </View>
        </View>

        <Text style={s.sectionLabel}>SETTINGS</Text>
        <View style={s.card}>
          <TouchableOpacity style={s.menuRow} onPress={() => Alert.alert('School Settings', 'School configuration will be available in a future update.')}>
            <Text style={s.menuIcon}>⚙</Text>
            <View style={s.menuBody}>
              <Text style={s.menuTitle}>School Settings</Text>
              <Text style={s.menuSub}>Configure school info and gates</Text>
            </View>
            <Text style={s.menuArrow}>›</Text>
          </TouchableOpacity>
          <View style={s.cardDivider} />
          <TouchableOpacity style={s.menuRow} onPress={() => Alert.alert('Alert Settings', 'Absence and late threshold settings will be available in a future update.')}>
            <Text style={s.menuIcon}>!</Text>
            <View style={s.menuBody}>
              <Text style={s.menuTitle}>Alert Settings</Text>
              <Text style={s.menuSub}>Set absence and late thresholds</Text>
            </View>
            <Text style={s.menuArrow}>›</Text>
          </TouchableOpacity>
          <View style={s.cardDivider} />
          <TouchableOpacity style={s.menuRow} onPress={() => Alert.alert('SMS Fallback', 'SMS alerts for parents without internet will be available in a future update.')}>
            <Text style={s.menuIcon}>✉</Text>
            <View style={s.menuBody}>
              <Text style={s.menuTitle}>SMS Fallback</Text>
              <Text style={s.menuSub}>Enable SMS for non-smartphone parents</Text>
            </View>
            <Text style={s.menuArrow}>›</Text>
          </TouchableOpacity>
          <View style={s.cardDivider} />
          <TouchableOpacity style={s.menuRow} onPress={() => { setShowPasswordModal(true); setNewPassword(''); }}>
            <Text style={s.menuIcon}>✎</Text>
            <View style={s.menuBody}>
              <Text style={s.menuTitle}>Change Password</Text>
              <Text style={s.menuSub}>Update admin password</Text>
            </View>
            <Text style={s.menuArrow}>›</Text>
          </TouchableOpacity>
          <View style={s.cardDivider} />
          <TouchableOpacity style={s.menuRow} onPress={() => Alert.alert('Export Reports', 'Attendance and exeat report exports will be available in a future update.')}>
            <Text style={s.menuIcon}>≡</Text>
            <View style={s.menuBody}>
              <Text style={s.menuTitle}>Export Reports</Text>
              <Text style={s.menuSub}>Download attendance and exeat reports</Text>
            </View>
            <Text style={s.menuArrow}>›</Text>
          </TouchableOpacity>
          <View style={s.cardDivider} />
          <TouchableOpacity style={s.menuRow} onPress={() => Alert.alert('Help & Support', 'BuzzApp v1.5\nGroup 99 · CodeQuest 2026\n\nFor support, contact your school administrator.')}>
            <Text style={s.menuIcon}>?</Text>
            <View style={s.menuBody}>
              <Text style={s.menuTitle}>Help & Support</Text>
              <Text style={s.menuSub}>Contact BuzzApp support</Text>
            </View>
            <Text style={s.menuArrow}>›</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={s.logoutBtn} onPress={onLogout}>
          <Text style={s.logoutIcon}>✕</Text>
          <Text style={s.logoutText}>Log Out</Text>
        </TouchableOpacity>

        <Text style={s.sectionLabel}>THEME</Text>
        <View style={s.card}>
          <TouchableOpacity style={s.menuRow} onPress={() => setMode('light')}>
            <Text style={s.menuIcon}>☀</Text>
            <View style={s.menuBody}>
              <Text style={s.menuTitle}>Light</Text>
            </View>
            {mode === 'light' && <Text style={s.themeCheck}>✓</Text>}
          </TouchableOpacity>
          <View style={s.cardDivider} />
          <TouchableOpacity style={s.menuRow} onPress={() => setMode('dark')}>
            <Text style={s.menuIcon}>☾</Text>
            <View style={s.menuBody}>
              <Text style={s.menuTitle}>Dark</Text>
            </View>
            {mode === 'dark' && <Text style={s.themeCheck}>✓</Text>}
          </TouchableOpacity>
          <View style={s.cardDivider} />
          <TouchableOpacity style={s.menuRow} onPress={() => setMode('system')}>
            <Text style={s.menuIcon}>◎</Text>
            <View style={s.menuBody}>
              <Text style={s.menuTitle}>System</Text>
            </View>
            {mode === 'system' && <Text style={s.themeCheck}>✓</Text>}
          </TouchableOpacity>
        </View>

        <Text style={s.version}>BuzzApp v1.5 · Group 99 · CodeQuest 2026</Text>
        <View style={{ height: 30 }} />
      </ScrollView>

      <Modal visible={showPasswordModal} transparent animationType="fade">
        <View style={s.modalOverlay}>
          <View style={s.modalCard}>
            <Text style={s.modalTitle}>Change Password</Text>
            <Text style={s.modalSub}>Enter your new password</Text>
            <TextInput
              style={s.modalInput}
              placeholder="New password (min 6 chars)"
              placeholderTextColor="#ccc"
              secureTextEntry
              value={newPassword}
              onChangeText={setNewPassword}
            />
            <View style={s.modalBtns}>
              <TouchableOpacity style={s.modalCancel} onPress={() => setShowPasswordModal(false)}>
                <Text style={s.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[s.modalConfirm, changingPassword && { opacity: 0.6 }]}
                onPress={handleChangePassword}
                disabled={changingPassword}
              >
                <Text style={s.modalConfirmText}>{changingPassword ? 'Saving...' : 'Save'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function styles(colors: any) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    header: { backgroundColor: colors.headerBg, paddingTop: 50, paddingBottom: 20, paddingHorizontal: 18, alignItems: 'center' },
    headerTitle: { fontSize: 16, fontWeight: '600', color: '#666', alignSelf: 'flex-start', marginBottom: 16 },
    avatarWrap: { position: 'relative', marginBottom: 12 },
    avatar: { width: 72, height: 72, borderRadius: 8, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
    avatarText: { fontSize: 24, fontWeight: '700', color: colors.white },
    avatarBadge: { position: 'absolute', bottom: 0, right: 0, width: 24, height: 24, borderRadius: 8, backgroundColor: colors.dark, borderWidth: 2, borderColor: colors.dark, alignItems: 'center', justifyContent: 'center' },
    avatarBadgeText: { fontSize: 12 },
    adminName: { fontSize: 20, fontWeight: '700', color: colors.white, marginBottom: 4 },
    adminRole: { fontSize: 12, color: '#666', marginBottom: 16 },
    statsRow: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: 14, width: '100%' },
    statItem: { flex: 1, alignItems: 'center' },
    statVal: { fontSize: 18, fontWeight: '700', color: colors.white },
    statLabel: { fontSize: 10, color: '#666', marginTop: 2, textAlign: 'center' },
    statDivider: { width: 0.5, backgroundColor: 'rgba(255,255,255,0.1)', marginHorizontal: 4 },
    body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },
    sectionLabel: { fontSize: 10, fontWeight: '700', color: '#bbb', letterSpacing: 0.6, marginBottom: 8, marginLeft: 4 },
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
    menuArrow: { fontSize: 20, color: '#ccc' },
    logoutBtn: { backgroundColor: colors.redLight, borderRadius: 6, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 12 },
    logoutIcon: { fontSize: 18 },
    logoutText: { fontSize: 14, fontWeight: '600', color: colors.red },
    themeCheck: { fontSize: 16, fontWeight: '700', color: colors.green },
    version: { fontSize: 11, color: '#ccc', textAlign: 'center', marginBottom: 8 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 30 },
    modalCard: { backgroundColor: colors.card, borderRadius: 10, padding: 24, width: '100%' },
    modalTitle: { fontSize: 17, fontWeight: '700', color: colors.textPrimary, marginBottom: 4 },
    modalSub: { fontSize: 12, color: colors.textSecondary, marginBottom: 16 },
    modalInput: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: colors.textPrimary, backgroundColor: colors.inputBg, marginBottom: 16 },
    modalBtns: { flexDirection: 'row', gap: 10 },
    modalCancel: { flex: 1, borderRadius: 6, padding: 14, alignItems: 'center', backgroundColor: colors.inputBg },
    modalCancelText: { fontSize: 14, fontWeight: '600', color: colors.textSecondary },
    modalConfirm: { flex: 1, borderRadius: 6, padding: 14, alignItems: 'center', backgroundColor: colors.green },
    modalConfirmText: { fontSize: 14, fontWeight: '600', color: colors.white },
  });
}
