import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, ActivityIndicator, Alert, Modal, TextInput, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import { attendanceApi, authApi } from '../../src/services/api';
import { useTheme, ACCENT, SPACING, RADIUS, FONT, shadowStyle } from '../../src/context/ThemeContext';
import { ScreenHeader, Card, ListItem, PrimaryButton, Avatar, Badge } from '../../src/components/UIComponents';
import { BOTTOM_NAV_CLEARANCE } from '../../src/context/ThemeContext';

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
      <View style={[styles.root, { backgroundColor: colors.bgApp, alignItems: 'center', justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={colors.green} />
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.bgApp }]}>
      <View style={[styles.header, { backgroundColor: colors.bgHeader }]}>
        <View style={styles.avatarWrap}>
          <Avatar name={name} size={72} color={ACCENT.green.color} />
          <View style={[styles.verifiedBadge, { backgroundColor: ACCENT.green.color }]}>
            <Ionicons name="checkmark" size={12} color="#FFFFFF" />
          </View>
        </View>
        <Text style={[styles.adminName, { color: colors.textInverse }]}>{name}</Text>
        <Text style={[styles.adminRole, { color: colors.textSecondary }]}>Administrator</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={[styles.statVal, { color: colors.textInverse }]}>2</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Active Gates</Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Account</Text>
        <Card style={styles.cardPad}>
          <ListItem icon="mail-outline" iconTint={ACCENT.blue.color} title="Email" subtitle={email || '—'} last />
          <ListItem icon="person-outline" iconTint={ACCENT.green.color} title="Username" subtitle={username || '—'} last />
          <ListItem icon="finger-print-outline" iconTint={ACCENT.purple.color} title="School ID" subtitle={schoolId || '—'} last />
        </Card>

        <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Settings</Text>
        <Card style={styles.cardPad}>
          <ListItem
            icon="settings-outline"
            iconTint={ACCENT.blue.color}
            title="School Settings"
            subtitle="Configure school info and gates"
            onPress={() => Alert.alert('School Settings', 'School configuration will be available in a future update.')}
          />
          <ListItem
            icon="alert-circle-outline"
            iconTint={ACCENT.orange.color}
            title="Alert Settings"
            subtitle="Set absence and late thresholds"
            onPress={() => Alert.alert('Alert Settings', 'Absence and late threshold settings will be available in a future update.')}
          />
          <ListItem
            icon="chatbubble-ellipses-outline"
            iconTint={ACCENT.teal?.color || ACCENT.green.color}
            title="SMS Fallback"
            subtitle="Enable SMS for non-smartphone parents"
            onPress={() => Alert.alert('SMS Fallback', 'SMS alerts for parents without internet will be available in a future update.')}
          />
          <ListItem
            icon="key-outline"
            iconTint={ACCENT.orange.color}
            title="Change Password"
            subtitle="Update admin password"
            onPress={() => { setShowPasswordModal(true); setNewPassword(''); }}
          />
          <ListItem
            icon="document-text-outline"
            iconTint={ACCENT.green.color}
            title="Export Reports"
            subtitle="Download attendance and exeat reports"
            onPress={() => Alert.alert('Export Reports', 'Attendance and exeat report exports will be available in a future update.')}
          />
          <ListItem
            icon="help-circle-outline"
            iconTint={ACCENT.blue.color}
            title="Help & Support"
            subtitle="Contact BuzzApp support"
            onPress={() => Alert.alert('Help & Support', 'BuzzApp v1.5\nGroup 99 · CodeQuest 2026\n\nFor support, contact your school administrator.')}
            last
          />
        </Card>

        <PrimaryButton
          title="Log Out"
          onPress={onLogout || (() => {})}
          variant="danger"
          icon="log-out-outline"
        />

        <Text style={[styles.sectionLabel, { color: colors.textMuted, marginTop: SPACING.lg }]}>Theme</Text>
        <Card style={styles.cardPad}>
          <ListItem
            icon="sunny-outline"
            iconTint={ACCENT.orange.color}
            title="Light"
            onPress={() => setMode('light')}
            rightElement={mode === 'light' ? <Badge label="✓" color="#FFFFFF" bg={ACCENT.green.color} /> : null}
          />
          <ListItem
            icon="moon-outline"
            iconTint={ACCENT.purple.color}
            title="Dark"
            onPress={() => setMode('dark')}
            rightElement={mode === 'dark' ? <Badge label="✓" color="#FFFFFF" bg={ACCENT.green.color} /> : null}
          />
          <ListItem
            icon="phone-portrait-outline"
            iconTint={ACCENT.blue.color}
            title="System"
            onPress={() => setMode('system')}
            rightElement={mode === 'system' ? <Badge label="✓" color="#FFFFFF" bg={ACCENT.green.color} /> : null}
            last
          />
        </Card>

        <Text style={[styles.version, { color: colors.textMuted }]}>BuzzApp v1.5 · Group 99 · CodeQuest 2026</Text>
        <View style={{ height: BOTTOM_NAV_CLEARANCE }} />
      </ScrollView>

      <Modal visible={showPasswordModal} transparent animationType="fade">
        <View style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}>
          <View style={[styles.modalCard, { backgroundColor: colors.bgCard }]}>
            <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Change Password</Text>
            <Text style={[styles.modalSub, { color: colors.textSecondary }]}>Enter your new password</Text>
            <TextInput
              style={[styles.modalInput, { borderColor: colors.borderInput, backgroundColor: colors.bgInput, color: colors.textPrimary }]}
              placeholder="New password (min 6 chars)"
              placeholderTextColor={colors.textMuted}
              secureTextEntry
              value={newPassword}
              onChangeText={setNewPassword}
            />
            <View style={styles.modalBtns}>
              <TouchableOpacity style={[styles.modalCancel, { backgroundColor: colors.bgInput }]} onPress={() => setShowPasswordModal(false)}>
                <Text style={[styles.modalCancelText, { color: colors.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalConfirm, { backgroundColor: colors.dark, opacity: changingPassword ? 0.6 : 1 }]}
                onPress={handleChangePassword}
                disabled={changingPassword}
              >
                <Text style={[styles.modalConfirmText, { color: colors.textInverse }]}>{changingPassword ? 'Saving...' : 'Save'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    paddingTop: 56,
    paddingBottom: SPACING.xl,
    paddingHorizontal: SPACING.xl,
    alignItems: 'center',
  },
  avatarWrap: { position: 'relative', marginBottom: SPACING.md },
  verifiedBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  adminName: { fontSize: FONT.xxl, fontWeight: '700', letterSpacing: -0.5, marginBottom: SPACING.xs },
  adminRole: { fontSize: FONT.sm, marginBottom: SPACING.lg },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    width: '100%',
  },
  statItem: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: FONT.xxl, fontWeight: '700' },
  statLabel: { fontSize: FONT.xs, marginTop: SPACING.xs, textAlign: 'center' },
  body: { flex: 1, paddingHorizontal: SPACING.lg, paddingTop: SPACING.lg },
  sectionLabel: {
    fontSize: FONT.xs,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: SPACING.md,
    marginLeft: SPACING.xs,
  },
  cardPad: { paddingHorizontal: SPACING.xs, marginBottom: SPACING.xl },
  version: { fontSize: FONT.xs, textAlign: 'center', marginBottom: SPACING.md, marginTop: SPACING.lg },
  modalOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 30 },
  modalCard: { borderRadius: RADIUS.xxl, padding: SPACING.xxl, width: '100%' },
  modalTitle: { fontSize: FONT.lg, fontWeight: '700', marginBottom: SPACING.xs },
  modalSub: { fontSize: FONT.sm, marginBottom: SPACING.xl },
  modalInput: {
    borderWidth: 1.5,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.lg,
    height: 52,
    fontSize: FONT.md,
    marginBottom: SPACING.xl,
  },
  modalBtns: { flexDirection: 'row', gap: SPACING.md },
  modalCancel: { flex: 1, borderRadius: RADIUS.md, height: 52, alignItems: 'center', justifyContent: 'center' },
  modalCancelText: { fontSize: FONT.md, fontWeight: '600' },
  modalConfirm: { flex: 1, borderRadius: RADIUS.md, height: 52, alignItems: 'center', justifyContent: 'center' },
  modalConfirmText: { fontSize: FONT.md, fontWeight: '600' },
});
