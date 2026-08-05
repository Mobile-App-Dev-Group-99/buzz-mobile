import { useState, useEffect } from 'react';
import { Text, View, ActivityIndicator, Alert } from 'react-native';
import { TabBarAwareScrollView } from '../../src/components/TabBarAwareScrollView';
import * as SecureStore from 'expo-secure-store';
import { attendanceApi } from '../../src/services/api';
import { useTheme, SPACING, RADIUS, FONT, CATEGORY, BOTTOM_NAV_CLEARANCE } from '../../src/context/ThemeContext';
import {
  AuroraBackground,
  ScreenHeader,
  GlassCard,
  AnimatedIcon,
  Avatar,
  ListItem,
  PrimaryButton,
  resolveIcon,
} from '../../src/components/UIComponents';
import { ChangePasswordModal, NotificationSettingsModal } from '../../src/components/ProfileModals';

export default function TeacherProfileScreen({ onLogout }: { onLogout?: () => void }) {
  const { colors, mode, setMode } = useTheme();
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [className, setClassName] = useState('');
  const [studentCount, setStudentCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showNotificationSettings, setShowNotificationSettings] = useState(false);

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
          const stuRes = await attendanceApi.get(`/api/attendance/class/${encodeURIComponent(data.className)}/roster`);
          setStudentCount(Array.isArray(stuRes.data) ? stuRes.data.length : 0);
        }
      } catch (e) { console.warn('Failed:', e); }
      setLoading(false);
    })();
  }, []);

  const name = username || email.split('@')[0] || 'Teacher';

  const cycleTheme = () => {
    const next = mode === 'system' ? 'light' : mode === 'light' ? 'dark' : 'system';
    setMode(next);
  };

  const themeLabel = mode === 'system' ? 'System' : mode === 'light' ? 'Light' : 'Dark';

  const accountItems = [
    { icon: 'mail', title: 'Email', sub: email || '\u2014', onPress: undefined as (() => void) | undefined },
    { icon: 'person', title: 'Username', sub: username || '\u2014', onPress: undefined as (() => void) | undefined },
  ];

  const settingsItems = [
    { icon: 'settings', title: 'Theme', sub: `Currently: ${themeLabel}`, onPress: cycleTheme },
    { icon: 'notifications', title: 'Notification Settings', sub: 'Manage alert preferences', onPress: () => setShowNotificationSettings(true) },
    { icon: 'shield', title: 'Change Password', sub: 'Update your password', onPress: () => setShowChangePassword(true) },
    { icon: 'alert-circle', title: 'Help & Support', sub: 'Contact school admin', onPress: () => Alert.alert('Help & Support', 'This feature will be available in a future update.') },
    { icon: 'document-text', title: 'Terms & Privacy Policy', sub: 'Read our policies', onPress: () => Alert.alert('Terms & Privacy Policy', 'This feature will be available in a future update.') },
  ];

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bgApp, alignItems: 'center', justifyContent: 'center' }}>
        <AuroraBackground />
        <ActivityIndicator size="large" color={colors.dark} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgApp }}>
      <AuroraBackground />

      <TabBarAwareScrollView contentContainerStyle={{ paddingBottom: BOTTOM_NAV_CLEARANCE }}>
        <View style={{ backgroundColor: colors.bgScreenSurface }}>
          <ScreenHeader title="Profile" />
        </View>

        <View style={{ paddingHorizontal: SPACING.xl, marginBottom: SPACING.xl }}>
          <GlassCard style={{ alignItems: 'center' }}>
            <View style={{ position: 'relative', marginBottom: SPACING.lg }}>
              <Avatar name={name} size={80} color={CATEGORY.positive.tintBg} />
              <View style={{ position: 'absolute', bottom: -2, right: -2, width: 26, height: 26, borderRadius: RADIUS.sm, backgroundColor: CATEGORY.positive.icon, borderWidth: 3, borderColor: colors.glassBg, alignItems: 'center', justifyContent: 'center' }}>
                {(() => { const Ic = resolveIcon('checkmark'); return <Ic size={12} color="#FFFFFF" />; })()}
              </View>
            </View>
            <Text style={{ fontSize: FONT.lg, fontWeight: '700', color: colors.textPrimary, marginBottom: 4 }}>{name}</Text>
            <Text style={{ fontSize: FONT.sm, color: colors.textSecondary, marginBottom: SPACING.xl }}>{email}</Text>

            <View style={{ flexDirection: 'row', width: '100%', gap: SPACING.sm }}>
              <GlassCard category="positive" style={{ flex: 1 }}>
                <AnimatedIcon iconName="people" category="positive" containerSize={36} containerRadius={RADIUS.sm} size={18} showGlow={false} showFloat={false} />
                <Text style={{ fontSize: FONT.md, fontWeight: '700', color: CATEGORY.positive.icon, marginTop: SPACING.sm }}>{studentCount || '\u2014'}</Text>
                <Text style={{ fontSize: FONT.xs, color: CATEGORY.positive.icon, opacity: 0.8, marginTop: 2 }}>Students</Text>
              </GlassCard>
              <GlassCard category="info" style={{ flex: 1 }}>
                <AnimatedIcon iconName="school" category="info" containerSize={36} containerRadius={RADIUS.sm} size={18} showGlow={false} showFloat={false} />
                <Text style={{ fontSize: FONT.md, fontWeight: '700', color: CATEGORY.info.icon, marginTop: SPACING.sm }}>{className || '\u2014'}</Text>
                <Text style={{ fontSize: FONT.xs, color: CATEGORY.info.icon, opacity: 0.8, marginTop: 2 }}>My Class</Text>
              </GlassCard>
            </View>
          </GlassCard>
        </View>

        <View style={{ paddingHorizontal: SPACING.xl }}>
          <Text style={{ fontSize: FONT.cardLabel, fontWeight: '800', color: colors.labelMuted, letterSpacing: 1, marginBottom: SPACING.sm, marginLeft: 4 }}>ACCOUNT</Text>
          <GlassCard noPadding>
            {accountItems.map((item, i) => (
              <ListItem
                key={i}
                icon={item.icon}
                iconCategory="info"
                title={item.title}
                subtitle={item.sub}
                onPress={item.onPress}
                last={i === accountItems.length - 1}
              />
            ))}
          </GlassCard>
        </View>

        <View style={{ paddingHorizontal: SPACING.xl, marginTop: SPACING.xl }}>
          <Text style={{ fontSize: FONT.cardLabel, fontWeight: '800', color: colors.labelMuted, letterSpacing: 1, marginBottom: SPACING.sm, marginLeft: 4 }}>SETTINGS</Text>
          <GlassCard noPadding>
            {settingsItems.map((item, i) => (
              <ListItem
                key={i}
                icon={item.icon}
                iconCategory="positive"
                title={item.title}
                subtitle={item.sub}
                onPress={item.onPress}
                last={i === settingsItems.length - 1}
              />
            ))}
          </GlassCard>
        </View>

        <View style={{ paddingHorizontal: SPACING.xl, marginTop: SPACING.xl }}>
          <PrimaryButton
            title="Log Out"
            onPress={onLogout || (() => {})}
            variant="danger"
            icon="log-out-outline"
          />
          <Text style={{ fontSize: FONT.xs, color: colors.textMuted, textAlign: 'center', marginTop: SPACING.lg, marginBottom: SPACING.lg }}>BuzzApp v1.5 \u00B7 Group 99 \u00B7 CodeQuest 2026</Text>
        </View>
      </TabBarAwareScrollView>
      <ChangePasswordModal visible={showChangePassword} onClose={() => setShowChangePassword(false)} />
      <NotificationSettingsModal visible={showNotificationSettings} onClose={() => setShowNotificationSettings(false)} />
    </View>
  );
}
