import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator, Alert, Modal, TextInput } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { attendanceApi, authApi } from '../../src/services/api';

const COLORS = {
  green: '#1D9E75', greenLight: '#E1F5EE', greenDark: '#0F6E56',
  dark: '#1a1a18', amber: '#854F0B', amberLight: '#FAEEDA',
  red: '#791F1F', redLight: '#FCEBEB', gray: '#F7F6F2',
  white: '#ffffff', textPrimary: '#1a1a18', textSecondary: '#5F5E5A',
  border: '#D8D5CC',
};

export default function AdminProfileScreen({ onLogout }: { onLogout?: () => void }) {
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
      } catch (e) { }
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

  if (loading) {
    return (
      <View style={[styles.root, { alignItems: 'center', justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={COLORS.green} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Admin Profile</Text>
        <View style={styles.avatarWrap}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials || '?'}</Text>
          </View>
          <View style={styles.avatarBadge}>
            <Text style={styles.avatarBadgeText}>✓</Text>
          </View>
        </View>
        <Text style={styles.adminName}>{name}</Text>
        <Text style={styles.adminRole}>Administrator · {email}</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statVal}>—</Text>
            <Text style={styles.statLabel}>Total Students</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statVal}>—</Text>
            <Text style={styles.statLabel}>Total Staff</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statVal}>2</Text>
            <Text style={styles.statLabel}>Active Gates</Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionLabel}>ACCOUNT</Text>
        <View style={styles.card}>
          <View style={styles.cardRow}>
            <Text style={styles.cardIcon}>✉</Text>
            <View style={styles.cardBody}>
              <Text style={styles.cardLabel}>Email</Text>
              <Text style={styles.cardVal}>{email || '—'}</Text>
            </View>
          </View>
          <View style={styles.cardDivider} />
          <View style={styles.cardRow}>
            <Text style={styles.cardIcon}>◉</Text>
            <View style={styles.cardBody}>
              <Text style={styles.cardLabel}>Username</Text>
              <Text style={styles.cardVal}>{username || '—'}</Text>
            </View>
          </View>
          <View style={styles.cardDivider} />
          <View style={styles.cardRow}>
            <Text style={styles.cardIcon}>#</Text>
            <View style={styles.cardBody}>
              <Text style={styles.cardLabel}>School ID</Text>
              <Text style={styles.cardVal}>{schoolId || '—'}</Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionLabel}>SETTINGS</Text>
        <View style={styles.card}>
          <TouchableOpacity style={styles.menuRow} onPress={() => Alert.alert('School Settings', 'School configuration will be available in a future update.')}>
            <Text style={styles.menuIcon}>⚙</Text>
            <View style={styles.menuBody}>
              <Text style={styles.menuTitle}>School Settings</Text>
              <Text style={styles.menuSub}>Configure school info and gates</Text>
            </View>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
          <View style={styles.cardDivider} />
          <TouchableOpacity style={styles.menuRow} onPress={() => Alert.alert('Alert Settings', 'Absence and late threshold settings will be available in a future update.')}>
            <Text style={styles.menuIcon}>!</Text>
            <View style={styles.menuBody}>
              <Text style={styles.menuTitle}>Alert Settings</Text>
              <Text style={styles.menuSub}>Set absence and late thresholds</Text>
            </View>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
          <View style={styles.cardDivider} />
          <TouchableOpacity style={styles.menuRow} onPress={() => Alert.alert('SMS Fallback', 'SMS alerts for parents without internet will be available in a future update.')}>
            <Text style={styles.menuIcon}>✉</Text>
            <View style={styles.menuBody}>
              <Text style={styles.menuTitle}>SMS Fallback</Text>
              <Text style={styles.menuSub}>Enable SMS for non-smartphone parents</Text>
            </View>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
          <View style={styles.cardDivider} />
          <TouchableOpacity style={styles.menuRow} onPress={() => { setShowPasswordModal(true); setNewPassword(''); }}>
            <Text style={styles.menuIcon}>✎</Text>
            <View style={styles.menuBody}>
              <Text style={styles.menuTitle}>Change Password</Text>
              <Text style={styles.menuSub}>Update admin password</Text>
            </View>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
          <View style={styles.cardDivider} />
          <TouchableOpacity style={styles.menuRow} onPress={() => Alert.alert('Export Reports', 'Attendance and exeat report exports will be available in a future update.')}>
            <Text style={styles.menuIcon}>≡</Text>
            <View style={styles.menuBody}>
              <Text style={styles.menuTitle}>Export Reports</Text>
              <Text style={styles.menuSub}>Download attendance and exeat reports</Text>
            </View>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
          <View style={styles.cardDivider} />
          <TouchableOpacity style={styles.menuRow} onPress={() => Alert.alert('Help & Support', 'BuzzApp v1.5\nGroup 99 · CodeQuest 2026\n\nFor support, contact your school administrator.')}>
            <Text style={styles.menuIcon}>?</Text>
            <View style={styles.menuBody}>
              <Text style={styles.menuTitle}>Help & Support</Text>
              <Text style={styles.menuSub}>Contact BuzzApp support</Text>
            </View>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
          <Text style={styles.logoutIcon}>✕</Text>
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

        <Text style={styles.version}>BuzzApp v1.5 · Group 99 · CodeQuest 2026</Text>
        <View style={{ height: 30 }} />
      </ScrollView>

      <Modal visible={showPasswordModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Change Password</Text>
            <Text style={styles.modalSub}>Enter your new password</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="New password (min 6 chars)"
              placeholderTextColor="#ccc"
              secureTextEntry
              value={newPassword}
              onChangeText={setNewPassword}
            />
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setShowPasswordModal(false)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalConfirm, changingPassword && { opacity: 0.6 }]}
                onPress={handleChangePassword}
                disabled={changingPassword}
              >
                <Text style={styles.modalConfirmText}>{changingPassword ? 'Saving...' : 'Save'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.gray },
  header: { backgroundColor: COLORS.dark, paddingTop: 50, paddingBottom: 20, paddingHorizontal: 18, alignItems: 'center' },
  headerTitle: { fontSize: 16, fontWeight: '600', color: '#666', alignSelf: 'flex-start', marginBottom: 16 },
  avatarWrap: { position: 'relative', marginBottom: 12 },
  avatar: { width: 72, height: 72, borderRadius: 8, backgroundColor: COLORS.green, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 24, fontWeight: '700', color: COLORS.white },
  avatarBadge: { position: 'absolute', bottom: 0, right: 0, width: 24, height: 24, borderRadius: 8, backgroundColor: COLORS.dark, borderWidth: 2, borderColor: COLORS.dark, alignItems: 'center', justifyContent: 'center' },
  avatarBadgeText: { fontSize: 12 },
  adminName: { fontSize: 20, fontWeight: '700', color: COLORS.white, marginBottom: 4 },
  adminRole: { fontSize: 12, color: '#666', marginBottom: 16 },
  statsRow: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: 14, width: '100%' },
  statItem: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: 18, fontWeight: '700', color: COLORS.white },
  statLabel: { fontSize: 10, color: '#666', marginTop: 2, textAlign: 'center' },
  statDivider: { width: 0.5, backgroundColor: 'rgba(255,255,255,0.1)', marginHorizontal: 4 },
  body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },
  sectionLabel: { fontSize: 10, fontWeight: '700', color: '#bbb', letterSpacing: 0.6, marginBottom: 8, marginLeft: 4 },
  card: { backgroundColor: COLORS.white, borderRadius: 10, borderWidth: 1, borderColor: COLORS.border, marginBottom: 20, overflow: 'hidden' },
  cardRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  cardIcon: { fontSize: 20 },
  cardBody: { flex: 1 },
  cardLabel: { fontSize: 10, color: COLORS.textSecondary, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.4 },
  cardVal: { fontSize: 13, fontWeight: '500', color: COLORS.textPrimary, marginTop: 2 },
  cardDivider: { height: 1, backgroundColor: COLORS.border, marginHorizontal: 14 },
  menuRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  menuIcon: { fontSize: 20 },
  menuBody: { flex: 1 },
  menuTitle: { fontSize: 13, fontWeight: '500', color: COLORS.textPrimary },
  menuSub: { fontSize: 11, color: COLORS.textSecondary, marginTop: 1 },
  menuArrow: { fontSize: 20, color: '#ccc' },
  logoutBtn: { backgroundColor: COLORS.redLight, borderRadius: 6, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 12 },
  logoutIcon: { fontSize: 18 },
  logoutText: { fontSize: 14, fontWeight: '600', color: COLORS.red },
  version: { fontSize: 11, color: '#ccc', textAlign: 'center', marginBottom: 8 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 30 },
  modalCard: { backgroundColor: COLORS.white, borderRadius: 10, padding: 24, width: '100%' },
  modalTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 4 },
  modalSub: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 16 },
  modalInput: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: COLORS.textPrimary, backgroundColor: COLORS.gray, marginBottom: 16 },
  modalBtns: { flexDirection: 'row', gap: 10 },
  modalCancel: { flex: 1, borderRadius: 6, padding: 14, alignItems: 'center', backgroundColor: COLORS.gray },
  modalCancelText: { fontSize: 14, fontWeight: '600', color: COLORS.textSecondary },
  modalConfirm: { flex: 1, borderRadius: 6, padding: 14, alignItems: 'center', backgroundColor: COLORS.green },
  modalConfirmText: { fontSize: 14, fontWeight: '600', color: COLORS.white },
});
