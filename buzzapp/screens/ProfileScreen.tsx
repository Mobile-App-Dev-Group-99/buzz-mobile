import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { attendanceApi } from '../src/services/api';
import { useTheme, ACCENT, SPACING, RADIUS, FONT, shadowStyle, BOTTOM_NAV_CLEARANCE } from '../src/context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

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

  const accountItems = [
    { icon: 'mail-outline' as const, title: 'Email', value: email || '—' },
    { icon: 'person-outline' as const, title: 'Name', value: parentName },
  ];

  const settingsItems = [
    { icon: 'notifications-outline' as const, title: 'Notification Settings', sub: 'Manage your alert preferences', onPress: () => Alert.alert('Notification Settings', 'Manage which alerts you receive for your children\u2019s attendance, exeats, and absences.') },
    { icon: 'lock-closed-outline' as const, title: 'Change Password', sub: 'Update your account password', onPress: () => Alert.alert('Change Password', 'Please contact your school administrator to change your password.') },
    { icon: 'chatbubble-outline' as const, title: 'SMS Fallback', sub: 'Enable SMS alerts for no internet', onPress: () => Alert.alert('SMS Fallback', 'SMS alerts for parents without internet will be available in a future update.') },
    { icon: 'language-outline' as const, title: 'Language', sub: 'English', onPress: () => Alert.alert('Language', 'English\n\nAdditional languages will be supported in a future update.') },
    { icon: 'help-circle-outline' as const, title: 'Help & Support', sub: 'Contact your school admin', onPress: () => Alert.alert('Help & Support', 'BuzzApp v1.5\nGroup 99 · CodeQuest 2026\n\nFor support, contact your school administrator.') },
    { icon: 'document-text-outline' as const, title: 'Terms & Privacy Policy', sub: 'Read our policies', onPress: () => Alert.alert('Terms & Privacy Policy', 'By using BuzzApp, your data is handled in accordance with FERPA and local data protection regulations.\n\nFull policy coming soon.') },
  ];

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bgApp, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={colors.dark} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgApp }}>
      <ScrollView contentContainerStyle={{ paddingBottom: BOTTOM_NAV_CLEARANCE }} showsVerticalScrollIndicator={false}>
        <View style={{ paddingHorizontal: SPACING.xl, paddingTop: SPACING.xl, paddingBottom: SPACING.lg }}>
          <Text style={{ fontSize: FONT.title, fontWeight: '700', color: colors.textPrimary, letterSpacing: -0.5 }}>Profile</Text>
        </View>

        <View style={{ paddingHorizontal: SPACING.xl, marginBottom: SPACING.xl }}>
          <View style={{ backgroundColor: colors.bgCard, borderRadius: RADIUS.xxl, padding: SPACING.xl, borderWidth: 1, borderColor: colors.borderCard, alignItems: 'center', ...shadowStyle(colors, 'md') }}>
            <View style={{ position: 'relative', marginBottom: SPACING.lg }}>
              <View style={{ width: 80, height: 80, borderRadius: RADIUS.xxl, backgroundColor: ACCENT.green.tint, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontSize: FONT.xxl, fontWeight: '700', color: ACCENT.green.color }}>{initials || '?'}</Text>
              </View>
              <View style={{ position: 'absolute', bottom: -2, right: -2, width: 26, height: 26, borderRadius: RADIUS.sm, backgroundColor: ACCENT.green.color, borderWidth: 3, borderColor: colors.bgCard, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="checkmark" size={12} color="#FFFFFF" />
              </View>
            </View>
            <Text style={{ fontSize: FONT.lg, fontWeight: '700', color: colors.textPrimary, marginBottom: 4 }}>{parentName}</Text>
            <Text style={{ fontSize: FONT.sm, color: colors.textSecondary, marginBottom: SPACING.xl }}>{email}</Text>

            <View style={{ flexDirection: 'row', width: '100%', gap: SPACING.sm }}>
              {[
                { val: children.length, label: 'Children', bg: ACCENT.green.tint, color: ACCENT.green.color, icon: 'people-outline' as const },
                { val: '—', label: 'Avg Attendance', bg: ACCENT.blue.tint, color: ACCENT.blue.color, icon: 'trending-up-outline' as const },
              ].map((stat, i) => (
                <View key={i} style={{ flex: 1, backgroundColor: stat.bg, borderRadius: RADIUS.lg, padding: SPACING.md, alignItems: 'center' }}>
                  <Ionicons name={stat.icon} size={18} color={stat.color} style={{ marginBottom: 6 }} />
                  <Text style={{ fontSize: FONT.md, fontWeight: '700', color: stat.color }}>{stat.val}</Text>
                  <Text style={{ fontSize: FONT.xs, color: stat.color, opacity: 0.8, marginTop: 2 }}>{stat.label}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View style={{ paddingHorizontal: SPACING.xl }}>
          <Text style={{ fontSize: FONT.xs, fontWeight: '700', color: colors.textSecondary, letterSpacing: 0.6, marginBottom: SPACING.sm, marginLeft: 4 }}>ACCOUNT</Text>
          <View style={{ backgroundColor: colors.bgCard, borderRadius: RADIUS.xxl, borderWidth: 1, borderColor: colors.borderCard, marginBottom: SPACING.xl, overflow: 'hidden', ...shadowStyle(colors, 'sm') }}>
            {accountItems.map((item, i) => (
              <View key={i}>
                <View style={{ flexDirection: 'row', alignItems: 'center', padding: SPACING.xl, gap: SPACING.md }}>
                  <View style={{ width: 36, height: 36, borderRadius: RADIUS.sm, backgroundColor: colors.bgInput, alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name={item.icon} size={18} color={colors.textSecondary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: FONT.xs, fontWeight: '600', color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.4 }}>{item.title}</Text>
                    <Text style={{ fontSize: FONT.sm, fontWeight: '500', color: colors.textPrimary, marginTop: 2 }}>{item.value}</Text>
                  </View>
                </View>
                {i < accountItems.length - 1 && <View style={{ height: 1, backgroundColor: colors.borderCard, marginLeft: 68 }} />}
              </View>
            ))}
          </View>
        </View>

        <View style={{ paddingHorizontal: SPACING.xl }}>
          <Text style={{ fontSize: FONT.xs, fontWeight: '700', color: colors.textSecondary, letterSpacing: 0.6, marginBottom: SPACING.sm, marginLeft: 4 }}>MY CHILDREN</Text>
          <View style={{ backgroundColor: colors.bgCard, borderRadius: RADIUS.xxl, borderWidth: 1, borderColor: colors.borderCard, marginBottom: SPACING.xl, overflow: 'hidden', ...shadowStyle(colors, 'sm') }}>
            {children.length === 0 ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', padding: SPACING.xl, gap: SPACING.md }}>
                <View style={{ width: 36, height: 36, borderRadius: RADIUS.sm, backgroundColor: colors.bgInput, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="person-outline" size={18} color={colors.textMuted} />
                </View>
                <Text style={{ fontSize: FONT.sm, color: colors.textSecondary }}>No children linked</Text>
              </View>
            ) : children.map((child: any, index: number) => {
              const isLast = index >= children.length - 1;
              const childInitials = `${((child.firstName || 'S')[0] + (child.lastName || '')[0]).toUpperCase()}`;
              return (
                <View key={child.id || index}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', padding: SPACING.xl, gap: SPACING.md }}>
                    <View style={{ width: 42, height: 42, borderRadius: RADIUS.sm, backgroundColor: ACCENT.green.tint, alignItems: 'center', justifyContent: 'center' }}>
                      <Text style={{ fontSize: FONT.sm, fontWeight: '700', color: ACCENT.green.color }}>{childInitials}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: FONT.sm, fontWeight: '600', color: colors.textPrimary }}>{child.firstName} {child.lastName}</Text>
                      <Text style={{ fontSize: FONT.xs, color: colors.textSecondary, marginTop: 2 }}>{child.className || '—'}</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
                  </View>
                  {!isLast && <View style={{ height: 1, backgroundColor: colors.borderCard, marginLeft: 72 }} />}
                </View>
              );
            })}
          </View>
        </View>

        <View style={{ paddingHorizontal: SPACING.xl }}>
          <Text style={{ fontSize: FONT.xs, fontWeight: '700', color: colors.textSecondary, letterSpacing: 0.6, marginBottom: SPACING.sm, marginLeft: 4 }}>SETTINGS</Text>
          <View style={{ backgroundColor: colors.bgCard, borderRadius: RADIUS.xxl, borderWidth: 1, borderColor: colors.borderCard, marginBottom: SPACING.xl, overflow: 'hidden', ...shadowStyle(colors, 'sm') }}>
            <View style={{ padding: SPACING.xl, gap: SPACING.md }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: SPACING.md }}>
                <View style={{ width: 36, height: 36, borderRadius: RADIUS.sm, backgroundColor: colors.bgInput, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="color-palette-outline" size={18} color={colors.textSecondary} />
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
                      style={{ flex: 1, paddingVertical: SPACING.sm, borderRadius: RADIUS.sm, borderWidth: 1.5, borderColor: isActive ? colors.dark : colors.borderCard, alignItems: 'center', backgroundColor: isActive ? colors.dark : colors.bgInput }}
                      onPress={() => setMode(m)}
                    >
                      <Text style={{ fontSize: FONT.sm, fontWeight: isActive ? '600' : '500', color: isActive ? '#FFFFFF' : colors.textSecondary }}>
                        {m === 'light' ? 'Light' : m === 'dark' ? 'Dark' : 'System'}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {settingsItems.map((item, i) => (
              <View key={i}>
                <View style={{ height: 1, backgroundColor: colors.borderCard, marginLeft: 68 }} />
                <TouchableOpacity
                  style={{ flexDirection: 'row', alignItems: 'center', padding: SPACING.xl, gap: SPACING.md }}
                  onPress={item.onPress}
                >
                  <View style={{ width: 36, height: 36, borderRadius: RADIUS.sm, backgroundColor: colors.bgInput, alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name={item.icon} size={18} color={colors.textSecondary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: FONT.sm, fontWeight: '500', color: colors.textPrimary }}>{item.title}</Text>
                    <Text style={{ fontSize: FONT.xs, color: colors.textSecondary, marginTop: 2 }}>{item.sub}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>

        <View style={{ paddingHorizontal: SPACING.xl }}>
          <TouchableOpacity
            style={{ height: 52, borderRadius: RADIUS.md, backgroundColor: ACCENT.red.tint, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACING.sm, marginBottom: SPACING.lg }}
            onPress={onLogout}
          >
            <Ionicons name="log-out-outline" size={18} color={ACCENT.red.color} />
            <Text style={{ fontSize: FONT.md, fontWeight: '600', color: ACCENT.red.color }}>Log Out</Text>
          </TouchableOpacity>
          <Text style={{ fontSize: FONT.xs, color: colors.textMuted, textAlign: 'center', marginBottom: SPACING.lg }}>BuzzApp v1.5 · Group 99 · CodeQuest 2026</Text>
        </View>
      </ScrollView>
    </View>
  );
}
