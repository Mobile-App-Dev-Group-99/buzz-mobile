import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ActivityIndicator, Alert, Modal, TouchableOpacity } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { authApi } from '../../src/services/api';
import { useTheme, SPACING, RADIUS, FONT, CATEGORY } from '../../src/context/ThemeContext';
import { TabBarAwareScrollView } from '../../src/components/TabBarAwareScrollView';
import { ScreenHeader, GlassCard, ListItem, PrimaryButton, Avatar, AuroraBackground, CategoryBadge, PasswordInput } from '../../src/components/UIComponents';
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
      <AuroraBackground />
      <View style={[styles.header, { backgroundColor: colors.bgScreenSurface }]}>
        <View style={styles.avatarWrap}>
          <Avatar name={name} size={72} color={CATEGORY.positive.tintBg} />
          <View style={[styles.verifiedBadge, { backgroundColor: CATEGORY.positive.icon }]}>
            <Text style={styles.checkmark}>✓</Text>
          </View>
        </View>
        <Text style={[styles.adminName, { color: colors.textPrimary }]}>{name}</Text>
        <Text style={[styles.adminRole, { color: colors.textSecondary }]}>Administrator</Text>

      </View>

      <TabBarAwareScrollView style={styles.body}>
        <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Account</Text>
        <GlassCard style={styles.cardPad}>
          <ListItem icon="mail-outline" iconCategory="info" title="Email" subtitle={email || '—'} last />
          <ListItem icon="person-outline" iconCategory="positive" title="Username" subtitle={username || '—'} last />
          <ListItem icon="finger-print-outline" iconCategory="warning" title="School ID" subtitle={schoolId || '—'} last />
        </GlassCard>

        <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Settings</Text>
        <GlassCard style={styles.cardPad}>
          <ListItem
            icon="settings-outline"
            iconCategory="info"
            title="School Settings"
            subtitle="Configure school info and gates"
            onPress={() => Alert.alert('School Settings', 'School configuration will be available in a future update.')}
          />
          <ListItem
            icon="alert-circle-outline"
            iconCategory="warning"
            title="Alert Settings"
            subtitle="Set absence and late thresholds"
            onPress={() => Alert.alert('Alert Settings', 'Absence and late threshold settings will be available in a future update.')}
          />
          <ListItem
            icon="chatbubbles-outline"
            iconCategory="positive"
            title="SMS Fallback"
            subtitle="Enable SMS for non-smartphone parents"
            onPress={() => Alert.alert('SMS Fallback', 'SMS alerts for parents without internet will be available in a future update.')}
          />
          <ListItem
            icon="finger-print-outline"
            iconCategory="warning"
            title="Change Password"
            subtitle="Update admin password"
            onPress={() => { setShowPasswordModal(true); setNewPassword(''); }}
          />
          <ListItem
            icon="document-text-outline"
            iconCategory="positive"
            title="Export Reports"
            subtitle="Download attendance and exeat reports"
            onPress={() => Alert.alert('Export Reports', 'Attendance and exeat report exports will be available in a future update.')}
          />
          <ListItem
            icon="help-circle-outline"
            iconCategory="info"
            title="Help & Support"
            subtitle="Contact BuzzApp support"
            onPress={() => Alert.alert('Help & Support', 'BuzzApp v1.5\nGroup 99 · CodeQuest 2026\n\nFor support, contact your school administrator.')}
            last
          />
        </GlassCard>

        <PrimaryButton
          title="Log Out"
          onPress={onLogout || (() => {})}
          variant="danger"
          icon="log-out-outline"
        />

        <Text style={[styles.sectionLabel, { color: colors.textMuted, marginTop: SPACING.lg }]}>Theme</Text>
        <GlassCard style={styles.cardPad}>
          <ListItem
            icon="sunny-outline"
            iconCategory="warning"
            title="Light"
            onPress={() => setMode('light')}
            rightElement={mode === 'light' ? <CategoryBadge category="positive" label="✓" size="sm" showPulse={false} /> : null}
          />
          <ListItem
            icon="moon-outline"
            iconCategory="info"
            title="Dark"
            onPress={() => setMode('dark')}
            rightElement={mode === 'dark' ? <CategoryBadge category="positive" label="✓" size="sm" showPulse={false} /> : null}
          />
          <ListItem
            icon="phone-portrait-outline"
            iconCategory="info"
            title="System"
            onPress={() => setMode('system')}
            rightElement={mode === 'system' ? <CategoryBadge category="positive" label="✓" size="sm" showPulse={false} /> : null}
            last
          />
        </GlassCard>

        <Text style={[styles.version, { color: colors.textMuted }]}>BuzzApp v1.5 · Group 99 · CodeQuest 2026</Text>
        <View style={{ height: BOTTOM_NAV_CLEARANCE }} />
      </TabBarAwareScrollView>

      <Modal visible={showPasswordModal} transparent animationType="fade">
        <View style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}>
          <GlassCard style={styles.modalCard}>
            <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Change Password</Text>
            <Text style={[styles.modalSub, { color: colors.textSecondary }]}>Enter your new password</Text>
            <PasswordInput
              label="New Password"
              value={newPassword}
              onChangeText={setNewPassword}
              placeholder="Min 6 characters"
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
          </GlassCard>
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
    borderBottomLeftRadius: RADIUS.xl,
    borderBottomRightRadius: RADIUS.xl,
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
  checkmark: { fontSize: 12, color: '#FFFFFF', fontWeight: '700' },
  adminName: { fontSize: FONT.xxl, fontWeight: '700', letterSpacing: -0.5, marginBottom: SPACING.xs },
  adminRole: { fontSize: FONT.sm, marginBottom: SPACING.lg },
  statsCard: { width: '100%' },
  statsRow: {
    flexDirection: 'row',
    padding: SPACING.sm,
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
  modalCard: { width: '100%', padding: SPACING.xxl },
  modalTitle: { fontSize: FONT.lg, fontWeight: '700', marginBottom: SPACING.xs },
  modalSub: { fontSize: FONT.sm, marginBottom: SPACING.xl },
  modalBtns: { flexDirection: 'row', gap: SPACING.md, marginTop: SPACING.md },
  modalCancel: { flex: 1, borderRadius: RADIUS.md, height: 52, alignItems: 'center', justifyContent: 'center' },
  modalCancelText: { fontSize: FONT.md, fontWeight: '600' },
  modalConfirm: { flex: 1, borderRadius: RADIUS.md, height: 52, alignItems: 'center', justifyContent: 'center' },
  modalConfirmText: { fontSize: FONT.md, fontWeight: '600' },
});
