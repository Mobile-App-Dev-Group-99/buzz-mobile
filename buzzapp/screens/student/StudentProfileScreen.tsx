import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { TabBarAwareScrollView } from '../../src/components/TabBarAwareScrollView';
import * as SecureStore from 'expo-secure-store';
import { attendanceApi } from '../../src/services/api';
import { useTheme, CATEGORY, SPACING, RADIUS, FONT, BOTTOM_NAV_CLEARANCE } from '../../src/context/ThemeContext';
import { GlassCard, AuroraBackground, ScreenHeader, PrimaryButton, Avatar, resolveIcon } from '../../src/components/UIComponents';
import { ChangePasswordModal, NotificationSettingsModal } from '../../src/components/ProfileModals';

export default function StudentProfileScreen({ onLogout }: { onLogout?: () => void }) {
  const { colors, mode, setMode } = useTheme();
  const [student, setStudent] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [termSummary, setTermSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showNotificationSettings, setShowNotificationSettings] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const storedEmail = await SecureStore.getItemAsync('user_email');
        setEmail(storedEmail || '');
        const res = await attendanceApi.get('/api/student/me');
        setStudent(res.data);
        if (res.data?.id) {
          try {
            const termRes = await attendanceApi.get(`/api/attendance/student/${res.data.id}/term`);
            setTermSummary(termRes.data);
          } catch (e) { console.warn('Failed:', e); }
        }
      } catch (e) { console.warn('Failed:', e); }
      setLoading(false);
    })();
  }, []);

  const name = student ? `${student.firstName || ''} ${student.lastName || ''}`.trim() : 'Student';

  const menuItems = [
    { icon: 'finger-print-outline', title: 'Student ID', value: student?.id || '—' },
    { icon: 'mail-outline', title: 'Email', value: email || '—' },
    { icon: 'school-outline', title: 'Class', value: student?.className || '—' },
  ];

  const settingsItems = [
    { icon: 'notifications-outline', title: 'Notification Settings', sub: 'Manage your alerts', onPress: () => setShowNotificationSettings(true) },
    { icon: 'lock-closed-outline', title: 'Change Password', sub: 'Update your password', onPress: () => setShowChangePassword(true) },
    { icon: 'help-circle-outline', title: 'Help & Support', sub: 'Contact your school', onPress: () => Alert.alert('Help & Support', 'This feature will be available in a future update.') },
  ];

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bgApp, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={colors.green} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgApp }}>
      <AuroraBackground />
      <ScreenHeader title="My Profile" />
      <TabBarAwareScrollView contentContainerStyle={{ paddingHorizontal: SPACING.lg, paddingBottom: BOTTOM_NAV_CLEARANCE }}>
        <GlassCard style={{ alignItems: 'center', marginBottom: SPACING.xl }}>
          <Avatar name={name} size={80} color={CATEGORY.positive.tintBg} />
          <Text style={{ fontSize: FONT.xl, fontWeight: '700', color: colors.textPrimary, marginTop: SPACING.md, marginBottom: 4 }}>{name}</Text>
          <Text style={{ fontSize: FONT.sm, color: colors.textSecondary, marginBottom: SPACING.xl }}>{student?.className || '—'} · {email}</Text>

          <View style={{ flexDirection: 'row', width: '100%', gap: SPACING.sm }}>
            {[
              { val: termSummary ? `${Math.round(termSummary.attendancePercentage)}%` : '—', label: 'Attendance', category: 'positive' as const, icon: 'trending-up' },
              { val: termSummary?.currentStreak ?? '—', label: 'Day Streak', category: 'warning' as const, icon: 'flame' },
              { val: termSummary?.totalDaysPresent ?? '—', label: 'Days Present', category: 'info' as const, icon: 'calendar' },
            ].map((stat, i) => {
              const cat = CATEGORY[stat.category];
              return (
                <View key={i} style={{ flex: 1, minWidth: 0, backgroundColor: cat.tintBg, borderRadius: RADIUS.lg, padding: SPACING.md, alignItems: 'center' }}>
                  {(() => { const Ic = resolveIcon(stat.icon); return <Ic size={16} color={cat.icon} />; })()}
                  <Text style={{ fontSize: FONT.md, fontWeight: '700', color: cat.icon, marginTop: 6, fontVariant: ['tabular-nums'] }} numberOfLines={1}>{stat.val}</Text>
                  <Text style={{ fontSize: FONT.xs, color: cat.icon, opacity: 0.8, marginTop: 2 }} numberOfLines={1}>{stat.label}</Text>
                </View>
              );
            })}
          </View>
        </GlassCard>

        <Text style={{ fontSize: FONT.cardLabel, fontWeight: '800', color: colors.labelMuted, letterSpacing: 1, marginBottom: SPACING.sm, marginLeft: SPACING.xs }}>MY INFO</Text>
        <GlassCard noPadding style={{ marginBottom: SPACING.xl }}>
          {menuItems.map((item, i) => (
            <View key={i}>
              <View style={{ flexDirection: 'row', alignItems: 'center', padding: SPACING.xl, gap: SPACING.md }}>
                <View style={{ width: 36, height: 36, borderRadius: RADIUS.sm, backgroundColor: colors.bgInput, alignItems: 'center', justifyContent: 'center' }}>
                  {(() => { const Ic = resolveIcon(item.icon); return <Ic size={18} color={colors.textSecondary} />; })()}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: FONT.cardLabel, fontWeight: '800', color: colors.labelMuted, textTransform: 'uppercase', letterSpacing: 1 }}>{item.title}</Text>
                  <Text style={{ fontSize: FONT.sm, fontWeight: '500', color: colors.textPrimary, marginTop: 2 }}>{item.value}</Text>
                </View>
              </View>
              {i < menuItems.length - 1 && <View style={{ height: 1, backgroundColor: colors.divider, marginLeft: 68 }} />}
            </View>
          ))}
        </GlassCard>

        <Text style={{ fontSize: FONT.cardLabel, fontWeight: '800', color: colors.labelMuted, letterSpacing: 1, marginBottom: SPACING.sm, marginLeft: SPACING.xs }}>SETTINGS</Text>
        <GlassCard noPadding style={{ marginBottom: SPACING.xl }}>
          <View style={{ padding: SPACING.xl, gap: SPACING.md }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: SPACING.md }}>
              <View style={{ width: 36, height: 36, borderRadius: RADIUS.sm, backgroundColor: colors.bgInput, alignItems: 'center', justifyContent: 'center' }}>
                {(() => { const Ic = resolveIcon('color-palette-outline'); return <Ic size={18} color={colors.textSecondary} />; })()}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: FONT.sm, fontWeight: '500', color: colors.textPrimary }}>Appearance</Text>
                <Text style={{ fontSize: FONT.xs, color: colors.textSecondary, marginTop: 2 }}>Current: {mode === 'system' ? 'System' : mode === 'dark' ? 'Dark' : 'Light'}</Text>
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: SPACING.sm }}>
              {(['light', 'system', 'dark'] as const).map((m) => {
                const isActive = mode === m;
                return (
                  <TouchableOpacity
                    key={m}
                    style={{ flex: 1, paddingVertical: SPACING.sm, borderRadius: RADIUS.sm, borderWidth: 1.5, borderColor: isActive ? CATEGORY.positive.ring : colors.borderCard, alignItems: 'center', backgroundColor: isActive ? CATEGORY.positive.tintBg : colors.bgInput }}
                    onPress={() => setMode(m)}
                  >
                    <Text style={{ fontSize: FONT.sm, fontWeight: isActive ? '600' : '500', color: isActive ? CATEGORY.positive.icon : colors.textSecondary }}>
                      {m === 'light' ? 'Light' : m === 'dark' ? 'Dark' : 'System'}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {settingsItems.map((item, i) => (
            <View key={i}>
              <View style={{ height: 1, backgroundColor: colors.divider, marginLeft: 68 }} />
              <TouchableOpacity
                style={{ flexDirection: 'row', alignItems: 'center', padding: SPACING.xl, gap: SPACING.md }}
                onPress={item.onPress}
                disabled={!item.onPress}
              >
                <View style={{ width: 36, height: 36, borderRadius: RADIUS.sm, backgroundColor: colors.bgInput, alignItems: 'center', justifyContent: 'center' }}>
                  {(() => { const Ic = resolveIcon(item.icon); return <Ic size={18} color={colors.textSecondary} />; })()}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: FONT.sm, fontWeight: '500', color: colors.textPrimary }}>{item.title}</Text>
                  <Text style={{ fontSize: FONT.xs, color: colors.textSecondary, marginTop: 2 }}>{item.sub}</Text>
                </View>
                {(() => { const Ic = resolveIcon('chevron-forward'); return <Ic size={16} color={colors.textMuted} />; })()}
              </TouchableOpacity>
            </View>
          ))}
        </GlassCard>

        <PrimaryButton
          title="Log Out"
          onPress={onLogout || (() => {})}
          variant="danger"
          icon="log-out-outline"
        />
        <Text style={{ fontSize: FONT.xs, color: colors.textMuted, textAlign: 'center', marginBottom: SPACING.lg, marginTop: SPACING.md }}>BuzzApp v1.5.0 · Group 99 · CodeQuest 2026</Text>
      </TabBarAwareScrollView>
      <ChangePasswordModal visible={showChangePassword} onClose={() => setShowChangePassword(false)} />
      <NotificationSettingsModal visible={showNotificationSettings} onClose={() => setShowNotificationSettings(false)} />
    </View>
  );
}
