import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Alert } from 'react-native';
import { TabBarAwareScrollView } from '../src/components/TabBarAwareScrollView';
import * as SecureStore from 'expo-secure-store';
import { attendanceApi } from '../src/services/api';
import { useTheme, SPACING, RADIUS, FONT, CATEGORY, BOTTOM_NAV_CLEARANCE } from '../src/context/ThemeContext';
import { GlassCard, AnimatedIcon, AuroraBackground, ScreenHeader, Avatar, SectionHeader, ListItem, PrimaryButton } from '../src/components/UIComponents';
import { ChangePasswordModal, NotificationSettingsModal } from '../src/components/ProfileModals';

export default function ProfileScreen({ onLogout }: { onLogout?: () => void }) {
  const { colors, mode, setMode } = useTheme();
  const [parent, setParent] = useState<any>(null);
  const [children, setChildren] = useState<any[]>([]);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showNotificationSettings, setShowNotificationSettings] = useState(false);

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

  const accountItems = [
    { icon: 'mail-outline', category: 'info' as const, title: 'Email', value: email || '—' },
    { icon: 'person-outline', category: 'positive' as const, title: 'Name', value: parentName },
  ];

  const settingsItems = [
    { icon: 'notifications-outline', category: 'warning' as const, title: 'Notification Settings', sub: 'Push, email & SMS alerts', onPress: () => setShowNotificationSettings(true) },
    { icon: 'shield-outline', category: 'info' as const, title: 'Change Password', sub: 'Update your account password', onPress: () => setShowChangePassword(true) },
    { icon: 'chatbubbles-outline', category: 'info' as const, title: 'SMS Fallback', sub: 'Enable SMS alerts for no internet', onPress: () => setShowNotificationSettings(true) },
    { icon: 'menu-outline', category: 'positive' as const, title: 'Language', sub: 'English', onPress: () => Alert.alert('Language', 'English\n\nAdditional languages will be supported in a future update.') },
    { icon: 'alert-circle-outline', category: 'warning' as const, title: 'Help & Support', sub: 'Contact your school admin', onPress: () => Alert.alert('Help & Support', 'BuzzApp v1.5\nGroup 99 · CodeQuest 2026\n\nFor support, contact your school administrator.') },
    { icon: 'document-text-outline', category: 'info' as const, title: 'Terms & Privacy Policy', sub: 'Read our policies', onPress: () => Alert.alert('Terms & Privacy Policy', 'By using BuzzApp, your data is handled in accordance with FERPA and local data protection regulations.\n\nFull policy coming soon.') },
  ];

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bgApp, alignItems: 'center', justifyContent: 'center' }}>
        <AuroraBackground />
        <AnimatedIcon iconName="person" category="info" containerSize={48} containerRadius={14} size={24} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgApp }}>
      <AuroraBackground />
      <TabBarAwareScrollView contentContainerStyle={{ paddingBottom: BOTTOM_NAV_CLEARANCE }}>
        <ScreenHeader title="Profile" />

        <View style={{ paddingHorizontal: SPACING.xl, marginBottom: SPACING.xl }}>
          <GlassCard style={s.profileCard}>
            <Avatar name={parentName} size={80} />
            <Text style={[s.profileName, { color: colors.textPrimary }]}>{parentName}</Text>
            <Text style={[s.profileEmail, { color: colors.textSecondary }]}>{email}</Text>

            <View style={s.statsRow}>
              <View style={[s.statBox, { backgroundColor: CATEGORY.positive.tintBg }]}>
                <AnimatedIcon iconName="people" category="positive" containerSize={28} containerRadius={8} size={14} showGlow={false} showFloat={false} />
                <Text style={[s.statVal, { color: CATEGORY.positive.icon }]}>{children.length}</Text>
                <Text style={[s.statLabel, { color: CATEGORY.positive.icon }]}>Children</Text>
              </View>
              <View style={[s.statBox, { backgroundColor: CATEGORY.info.tintBg }]}>
                <AnimatedIcon iconName="school" category="info" containerSize={28} containerRadius={8} size={14} showGlow={false} showFloat={false} />
                <Text style={[s.statVal, { color: CATEGORY.info.icon }]}>{new Set(children.map((c: any) => c.className).filter(Boolean)).size || '—'}</Text>
                <Text style={[s.statLabel, { color: CATEGORY.info.icon }]}>Classes</Text>
              </View>
            </View>
          </GlassCard>
        </View>

        <View style={{ paddingHorizontal: SPACING.xl }}>
          <SectionHeader title="Account" />
          <GlassCard noPadding style={{ marginBottom: SPACING.xl }}>
            {accountItems.map((item, i) => (
              <ListItem
                key={i}
                icon={item.icon}
                iconCategory={item.category}
                title={item.title}
                subtitle={item.value}
                last={i === accountItems.length - 1}
              />
            ))}
          </GlassCard>
        </View>

        <View style={{ paddingHorizontal: SPACING.xl }}>
          <SectionHeader title="My Children" />
          <GlassCard noPadding style={{ marginBottom: SPACING.xl }}>
            {children.length === 0 ? (
              <ListItem
                icon="person-outline"
                iconCategory="info"
                title="No children linked"
                last
              />
            ) : children.map((child: any, index: number) => {
              const isLast = index >= children.length - 1;
              return (
                <ListItem
                  key={child.id || index}
                  icon="person-outline"
                  iconCategory="positive"
                  title={`${child.firstName} ${child.lastName}`}
                  subtitle={child.className || '—'}
                  onPress={() => Alert.alert(
                    `${child.firstName} ${child.lastName}`,
                    `Class: ${child.className || '—'}\nStudent ID: ${child.id || '—'}\nEmail: ${child.email || '—'}`
                  )}
                  last={isLast}
                />
              );
            })}
          </GlassCard>
        </View>

        <View style={{ paddingHorizontal: SPACING.xl }}>
          <SectionHeader title="Settings" />
          <GlassCard noPadding style={{ marginBottom: SPACING.xl }}>
            <View style={s.appearanceSection}>
              <View style={s.appearanceRow}>
                <AnimatedIcon iconName="menu-outline" category="info" containerSize={36} containerRadius={RADIUS.sm} size={18} showGlow={false} showFloat={false} />
                <View style={{ flex: 1 }}>
                  <Text style={[s.appearanceTitle, { color: colors.textPrimary }]}>Appearance</Text>
                  <Text style={[s.appearanceSub, { color: colors.textSecondary }]}>Current: {mode === 'system' ? 'System' : mode === 'dark' ? 'Dark' : 'Light'}</Text>
                </View>
              </View>
              <View style={s.modeRow}>
                {(['light', 'system', 'dark'] as const).map((m) => {
                  const isActive = mode === m;
                  return (
                    <TouchableOpacity
                      key={m}
                      style={[s.modeBtn, { backgroundColor: isActive ? colors.dark : colors.bgInput, borderColor: isActive ? colors.dark : colors.borderCard }]}
                      onPress={() => setMode(m)}
                    >
                      <Text style={[s.modeText, { color: isActive ? '#FFFFFF' : colors.textSecondary }]}>
                        {m === 'light' ? 'Light' : m === 'dark' ? 'Dark' : 'System'}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {settingsItems.map((item, i) => (
              <ListItem
                key={i}
                icon={item.icon}
                iconCategory={item.category}
                title={item.title}
                subtitle={item.sub}
                onPress={item.onPress}
                last={i === settingsItems.length - 1}
              />
            ))}
          </GlassCard>
        </View>

        <View style={{ paddingHorizontal: SPACING.xl }}>
          <PrimaryButton
            title="Log Out"
            onPress={() => onLogout?.()}
            variant="danger"
            icon="log-out-outline"
          />
          <Text style={[s.version, { color: colors.textMuted }]}>BuzzApp v1.5 · Group 99 · CodeQuest 2026</Text>
        </View>
      </TabBarAwareScrollView>
      <ChangePasswordModal visible={showChangePassword} onClose={() => setShowChangePassword(false)} />
      <NotificationSettingsModal visible={showNotificationSettings} onClose={() => setShowNotificationSettings(false)} />
    </View>
  );
}

const s = StyleSheet.create({
  profileCard: { alignItems: 'center' },
  profileName: { fontSize: FONT.lg, fontWeight: '700', marginTop: SPACING.md, marginBottom: 4 },
  profileEmail: { fontSize: FONT.sm, marginBottom: SPACING.xl },
  statsRow: { flexDirection: 'row', width: '100%', gap: SPACING.sm },
  statBox: { flex: 1, borderRadius: RADIUS.lg, padding: SPACING.md, alignItems: 'center' },
  statVal: { fontSize: FONT.md, fontWeight: '700', marginTop: 6 },
  statLabel: { fontSize: FONT.xs, opacity: 0.8, marginTop: 2 },
  appearanceSection: { padding: SPACING.lg },
  appearanceRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, marginBottom: SPACING.md },
  appearanceTitle: { fontSize: FONT.sm, fontWeight: '500' },
  appearanceSub: { fontSize: FONT.xs, marginTop: 2 },
  modeRow: { flexDirection: 'row', gap: SPACING.sm },
  modeBtn: { flex: 1, paddingVertical: SPACING.sm, borderRadius: RADIUS.sm, borderWidth: 1.5, alignItems: 'center' },
  modeText: { fontSize: FONT.sm, fontWeight: '600' },
  version: { fontSize: FONT.xs, textAlign: 'center', marginTop: SPACING.lg, marginBottom: SPACING.lg },
});
