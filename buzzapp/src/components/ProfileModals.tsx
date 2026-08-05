import { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Modal,
  Switch,
  ScrollView,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { notificationApi, changePassword, settingsApi } from '../services/api';
import { resolveRecipient } from '../services/notifications';
import { useTheme, SPACING, RADIUS, FONT, CATEGORY } from '../context/ThemeContext';
import { GlassCard, PasswordInput, FormInput } from './UIComponents';

const CATEGORY_LABELS: Record<string, string> = {
  ATTENDANCE: 'Attendance updates',
  LATE: 'Late arrivals',
  ABSENT: 'Absences',
  EXEAT: 'Exeat requests',
};

const CATEGORY_ORDER = ['ATTENDANCE', 'LATE', 'ABSENT', 'EXEAT'];

export function ChangePasswordModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { colors } = useTheme();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (visible) {
      setCurrent('');
      setNext('');
      setConfirm('');
      setSaving(false);
    }
  }, [visible]);

  async function handleSave() {
    if (!current) return Alert.alert('Error', 'Enter your current password');
    if (next.length < 6) return Alert.alert('Error', 'New password must be at least 6 characters');
    if (next !== confirm) return Alert.alert('Error', 'New passwords do not match');

    setSaving(true);
    try {
      await changePassword(current, next);
      Alert.alert('Success', 'Password updated successfully');
      onClose();
    } catch (e: any) {
      const msg = e?.response?.data?.message || 'Failed to change password';
      Alert.alert('Error', msg);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
        <GlassCard style={styles.card}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Change Password</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Verify your current password to set a new one
          </Text>
          <PasswordInput label="Current Password" value={current} onChangeText={setCurrent} placeholder="Current password" />
          <PasswordInput label="New Password" value={next} onChangeText={setNext} placeholder="Min 6 characters" />
          <PasswordInput label="Confirm New Password" value={confirm} onChangeText={setConfirm} placeholder="Repeat new password" />
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.cancelBtn, { backgroundColor: colors.bgInput }]}
              onPress={onClose}
              disabled={saving}
            >
              <Text style={[styles.cancelText, { color: colors.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.confirmBtn, { backgroundColor: colors.dark, opacity: saving ? 0.6 : 1 }]}
              onPress={handleSave}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator size="small" color={colors.textInverse} />
              ) : (
                <Text style={[styles.confirmText, { color: colors.textInverse }]}>Save</Text>
              )}
            </TouchableOpacity>
          </View>
        </GlassCard>
      </View>
    </Modal>
  );
}

export function NotificationSettingsModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { colors } = useTheme();
  const [prefs, setPrefs] = useState<Record<string, { push: boolean; email: boolean; sms: boolean }>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [recipient, setRecipient] = useState<{ role: string; recipientId: string } | null>(null);

  useEffect(() => {
    if (!visible) return;
    (async () => {
      const resolved = await resolveRecipient();
      if (!resolved) {
        Alert.alert('Error', 'Could not resolve your account. Log out and try again.');
        onClose();
        return;
      }
      setRecipient(resolved);
      setLoading(true);
      try {
        const res = await notificationApi.getPreferences(resolved.role, resolved.recipientId);
        const next: Record<string, { push: boolean; email: boolean; sms: boolean }> = {};
        for (const item of res.data || []) {
          next[item.category] = {
            push: !!item.pushEnabled,
            email: !!item.emailEnabled,
            sms: !!item.smsEnabled,
          };
        }
        setPrefs(next);
      } catch (e) {
        console.warn('Failed to load preferences:', e);
        Alert.alert('Error', 'Could not load your notification preferences');
        onClose();
      } finally {
        setLoading(false);
      }
    })();
  }, [visible, onClose]);

  function toggle(category: string, channel: 'push' | 'email' | 'sms', value: boolean) {
    setPrefs((prev) => ({
      ...prev,
      [category]: { ...(prev[category] || { push: true, email: true, sms: false }), [channel]: value },
    }));
  }

  async function handleSave() {
    if (!recipient) return;
    setSaving(true);
    try {
      const preferences = CATEGORY_ORDER.map((category) => {
        const p = prefs[category] || { push: true, email: true, sms: false };
        return {
          category,
          pushEnabled: p.push,
          emailEnabled: p.email,
          smsEnabled: p.sms,
        };
      });
      await notificationApi.updatePreferences({
        role: recipient.role,
        recipientId: recipient.recipientId,
        preferences,
      });
      Alert.alert('Success', 'Notification preferences saved');
      onClose();
    } catch (e) {
      console.warn('Failed to save preferences:', e);
      Alert.alert('Error', 'Could not save your notification preferences');
    } finally {
      setSaving(false);
    }
  }

  function renderToggle(label: string, category: string, channel: 'push' | 'email' | 'sms') {
    const p = prefs[category] || { push: true, email: true, sms: false };
    return (
      <View style={styles.toggleRow}>
        <Text style={[styles.toggleLabel, { color: colors.textSecondary }]}>{label}</Text>
        <Switch
          value={p[channel]}
          onValueChange={(v) => toggle(category, channel, v)}
          trackColor={{ false: colors.borderInput, true: colors.green }}
          thumbColor="#FFFFFF"
        />
      </View>
    );
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
        <GlassCard style={styles.cardNotification}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Notification Settings</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Choose which alerts reach you, and on which channels
          </Text>

          {loading ? (
            <ActivityIndicator size="large" color={colors.green} style={{ marginVertical: SPACING.xxl }} />
          ) : (
            <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
              {CATEGORY_ORDER.map((category) => (
                <View key={category} style={[styles.categoryBlock, { borderColor: colors.divider }]}>
                  <Text style={[styles.categoryTitle, { color: colors.textPrimary }]}>
                    {CATEGORY_LABELS[category] || category}
                  </Text>
                  {renderToggle('Push notification', category, 'push')}
                  {renderToggle('Email', category, 'email')}
                  {renderToggle('SMS', category, 'sms')}
                </View>
              ))}
            </ScrollView>
          )}

          <View style={styles.buttonRow}>
            <TouchableOpacity style={[styles.cancelBtn, { backgroundColor: colors.bgInput }]} onPress={onClose} disabled={saving}>
              <Text style={[styles.cancelText, { color: colors.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.confirmBtn, { backgroundColor: colors.dark, opacity: saving || loading ? 0.6 : 1 }]}
              onPress={handleSave}
              disabled={saving || loading}
            >
              {saving ? (
                <ActivityIndicator size="small" color={colors.textInverse} />
              ) : (
                <Text style={[styles.confirmText, { color: colors.textInverse }]}>Save</Text>
              )}
            </TouchableOpacity>
          </View>
        </GlassCard>
      </View>
    </Modal>
  );
}

export function SchoolSettingsModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { colors } = useTheme();
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [level, setLevel] = useState('BOTH');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!visible) return;
    (async () => {
      setLoading(true);
      try {
        const res = await settingsApi.getSchoolInfo();
        setName(res.data?.name || '');
        setLocation(res.data?.location || '');
        setLevel(res.data?.level || 'BOTH');
      } catch (e) {
        console.warn('Failed to load school:', e);
        Alert.alert('Error', 'Could not load school information');
        onClose();
      } finally {
        setLoading(false);
      }
    })();
  }, [visible, onClose]);

  async function handleSave() {
    if (!name.trim()) return Alert.alert('Error', 'School name is required');
    setSaving(true);
    try {
      await settingsApi.updateSchoolInfo({ name: name.trim(), location: location.trim(), level });
      Alert.alert('Success', 'School information updated');
      onClose();
    } catch (e) {
      console.warn('Failed to save school:', e);
      Alert.alert('Error', 'Could not save school information');
    } finally {
      setSaving(false);
    }
  }

  const levels = [
    { id: 'JHS', label: 'JHS' },
    { id: 'SHS', label: 'SHS' },
    { id: 'BOTH', label: 'JHS + SHS' },
  ];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
        <GlassCard style={styles.card}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>School Settings</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Update your school's basic information</Text>

          {loading ? (
            <ActivityIndicator size="large" color={colors.green} style={{ marginVertical: SPACING.xxl }} />
          ) : (
            <>
              <FormInput label="School Name" value={name} onChangeText={setName} placeholder="e.g. Ghana National College" autoCapitalize="words" />
              <FormInput label="Location" value={location} onChangeText={setLocation} placeholder="e.g. Cape Coast" autoCapitalize="words" />
              <Text style={[styles.fieldLabel, { color: colors.labelMuted }]}>LEVELS OFFERED</Text>
              <View style={styles.chipRow}>
                {levels.map((l) => {
                  const isActive = level === l.id;
                  return (
                    <TouchableOpacity
                      key={l.id}
                      style={[styles.chip, { borderColor: isActive ? CATEGORY.positive.ring : colors.borderInput, backgroundColor: isActive ? CATEGORY.positive.tintBg : colors.bgInput }]}
                      onPress={() => setLevel(l.id)}
                    >
                      <Text style={{ fontSize: FONT.sm, fontWeight: '600', color: isActive ? CATEGORY.positive.icon : colors.textSecondary }}>{l.label}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </>
          )}

          <View style={styles.buttonRow}>
            <TouchableOpacity style={[styles.cancelBtn, { backgroundColor: colors.bgInput }]} onPress={onClose} disabled={saving}>
              <Text style={[styles.cancelText, { color: colors.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.confirmBtn, { backgroundColor: colors.dark, opacity: saving || loading ? 0.6 : 1 }]}
              onPress={handleSave}
              disabled={saving || loading}
            >
              {saving ? (
                <ActivityIndicator size="small" color={colors.textInverse} />
              ) : (
                <Text style={[styles.confirmText, { color: colors.textInverse }]}>Save</Text>
              )}
            </TouchableOpacity>
          </View>
        </GlassCard>
      </View>
    </Modal>
  );
}

export function AlertSettingsModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { colors } = useTheme();
  const [arrivalCutoff, setArrivalCutoff] = useState('08:00');
  const [alertsAbsent, setAlertsAbsent] = useState(true);
  const [alertsLate, setAlertsLate] = useState(true);
  const [alertsExeat, setAlertsExeat] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!visible) return;
    (async () => {
      setLoading(true);
      try {
        const res = await settingsApi.getSchoolSettings();
        setArrivalCutoff(res.data?.arrivalCutoff || '08:00');
        setAlertsAbsent(res.data?.alertsAbsent ?? true);
        setAlertsLate(res.data?.alertsLate ?? true);
        setAlertsExeat(res.data?.alertsExeat ?? true);
      } catch (e) {
        console.warn('Failed to load settings:', e);
        Alert.alert('Error', 'Could not load alert settings');
        onClose();
      } finally {
        setLoading(false);
      }
    })();
  }, [visible, onClose]);

  async function handleSave() {
    const match = /^([01]\d|2[0-3]):([0-5]\d)$/.test(arrivalCutoff.trim());
    if (!match) return Alert.alert('Error', 'Arrival cutoff must be in HH:MM (24-hour) format');
    setSaving(true);
    try {
      await settingsApi.updateSchoolSettings({
        arrivalCutoff: arrivalCutoff.trim(),
        alertsAbsent,
        alertsLate,
        alertsExeat,
      });
      Alert.alert('Success', 'Alert settings saved');
      onClose();
    } catch (e) {
      console.warn('Failed to save settings:', e);
      Alert.alert('Error', 'Could not save alert settings');
    } finally {
      setSaving(false);
    }
  }

  function renderSwitchRow(label: string, sub: string, value: boolean, onChange: (v: boolean) => void) {
    return (
      <View style={styles.toggleRow}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.toggleLabel, { color: colors.textPrimary }]}>{label}</Text>
          <Text style={[styles.toggleSub, { color: colors.textSecondary }]}>{sub}</Text>
        </View>
        <Switch
          value={value}
          onValueChange={onChange}
          trackColor={{ false: colors.borderInput, true: colors.green }}
          thumbColor="#FFFFFF"
        />
      </View>
    );
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
        <GlassCard style={styles.card}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Alert Settings</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Arrival cutoff and which alerts fire school-wide
          </Text>

          {loading ? (
            <ActivityIndicator size="large" color={colors.green} style={{ marginVertical: SPACING.xxl }} />
          ) : (
            <>
              <FormInput
                label="Arrival Cutoff (24h)"
                value={arrivalCutoff}
                onChangeText={setArrivalCutoff}
                placeholder="e.g. 08:00"
                autoCapitalize="none"
              />
              {renderSwitchRow('Absence alerts', 'Notify when a student is marked absent', alertsAbsent, setAlertsAbsent)}
              {renderSwitchRow('Late arrival alerts', 'Notify when a student arrives late', alertsLate, setAlertsLate)}
              {renderSwitchRow('Exeat alerts', 'Notify on exeat requests and updates', alertsExeat, setAlertsExeat)}
            </>
          )}

          <View style={styles.buttonRow}>
            <TouchableOpacity style={[styles.cancelBtn, { backgroundColor: colors.bgInput }]} onPress={onClose} disabled={saving}>
              <Text style={[styles.cancelText, { color: colors.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.confirmBtn, { backgroundColor: colors.dark, opacity: saving || loading ? 0.6 : 1 }]}
              onPress={handleSave}
              disabled={saving || loading}
            >
              {saving ? (
                <ActivityIndicator size="small" color={colors.textInverse} />
              ) : (
                <Text style={[styles.confirmText, { color: colors.textInverse }]}>Save</Text>
              )}
            </TouchableOpacity>
          </View>
        </GlassCard>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 },
  card: { width: '100%', padding: SPACING.xxl },
  cardNotification: { width: '100%', padding: SPACING.xxl, maxHeight: '85%' },
  title: { fontSize: FONT.lg, fontWeight: '700', marginBottom: SPACING.xs },
  subtitle: { fontSize: FONT.sm, marginBottom: SPACING.xl },
  scroll: { flexGrow: 0 },
  scrollContent: { paddingBottom: SPACING.sm },
  categoryBlock: { borderWidth: 1, borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.md },
  categoryTitle: { fontSize: FONT.sm, fontWeight: '700', marginBottom: SPACING.sm },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  toggleLabel: { fontSize: FONT.sm },
  toggleSub: { fontSize: FONT.xs, marginTop: 2 },
  fieldLabel: {
    fontSize: FONT.cardLabel,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: SPACING.sm,
  },
  chipRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.xl },
  chip: {
    flex: 1,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.sm,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  buttonRow: { flexDirection: 'row', gap: SPACING.md, marginTop: SPACING.md },
  cancelBtn: { flex: 1, borderRadius: RADIUS.md, height: 52, alignItems: 'center', justifyContent: 'center' },
  cancelText: { fontSize: FONT.md, fontWeight: '600' },
  confirmBtn: { flex: 1, borderRadius: RADIUS.md, height: 52, alignItems: 'center', justifyContent: 'center' },
  confirmText: { fontSize: FONT.md, fontWeight: '600' },
});
