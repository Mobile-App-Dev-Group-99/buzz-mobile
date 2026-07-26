import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { attendanceApi } from '../../src/services/api';
import { useTheme, ACCENT, SPACING, RADIUS, FONT, shadowStyle, BOTTOM_NAV_CLEARANCE } from '../../src/context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

export default function StudentProfileScreen({ onLogout }: { onLogout?: () => void }) {
  const { colors, mode, setMode } = useTheme();
  const [student, setStudent] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [termSummary, setTermSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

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
  const initials = name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase();

  const menuItems = [
    { icon: 'finger-print-outline' as const, title: 'Student ID', value: student?.id || '—' },
    { icon: 'mail-outline' as const, title: 'Email', value: email || '—' },
    { icon: 'school-outline' as const, title: 'Class', value: student?.className || '—' },
  ];

  const settingsItems = [
    { icon: 'notifications-outline' as const, title: 'Notification Settings', sub: 'Manage your alerts', onPress: undefined },
    { icon: 'lock-closed-outline' as const, title: 'Change Password', sub: 'Update your password', onPress: undefined },
    { icon: 'help-circle-outline' as const, title: 'Help & Support', sub: 'Contact your school', onPress: undefined },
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
          <Text style={{ fontSize: FONT.title, fontWeight: '700', color: colors.textPrimary, letterSpacing: -0.5 }}>My Profile</Text>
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
            <Text style={{ fontSize: FONT.xl, fontWeight: '700', color: colors.textPrimary, marginBottom: 4 }}>{name}</Text>
            <Text style={{ fontSize: FONT.sm, color: colors.textSecondary, marginBottom: SPACING.xl }}>{student?.className || '—'} · {email}</Text>

            <View style={{ flexDirection: 'row', width: '100%', gap: SPACING.sm }}>
              {[
                { val: termSummary ? `${Math.round(termSummary.attendancePercentage)}%` : '—', label: 'Attendance', bg: ACCENT.green.tint, color: ACCENT.green.color, icon: 'trending-up' as const },
                { val: termSummary?.currentStreak ?? '—', label: 'Day Streak', bg: ACCENT.amber.tint, color: ACCENT.amber.color, icon: 'flame' as const },
                { val: termSummary?.totalDaysPresent ?? '—', label: 'Days Present', bg: ACCENT.blue.tint, color: ACCENT.blue.color, icon: 'calendar' as const },
              ].map((stat, i) => (
                <View key={i} style={{ flex: 1, backgroundColor: stat.bg, borderRadius: RADIUS.lg, padding: SPACING.md, alignItems: 'center' }}>
                  <Ionicons name={stat.icon} size={16} color={stat.color} style={{ marginBottom: 6 }} />
                  <Text style={{ fontSize: FONT.md, fontWeight: '700', color: stat.color }}>{stat.val}</Text>
                  <Text style={{ fontSize: FONT.xs, color: stat.color, opacity: 0.8, marginTop: 2 }}>{stat.label}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View style={{ paddingHorizontal: SPACING.xl }}>
          <Text style={{ fontSize: FONT.xs, fontWeight: '700', color: colors.textSecondary, letterSpacing: 0.6, marginBottom: SPACING.sm, marginLeft: 4 }}>MY INFO</Text>
          <View style={{ backgroundColor: colors.bgCard, borderRadius: RADIUS.xxl, borderWidth: 1, borderColor: colors.borderCard, marginBottom: SPACING.xl, overflow: 'hidden', ...shadowStyle(colors, 'sm') }}>
            {menuItems.map((item, i) => (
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
                {i < menuItems.length - 1 && <View style={{ height: 1, backgroundColor: colors.borderCard, marginLeft: 68 }} />}
              </View>
            ))}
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
                  disabled={!item.onPress}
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
          <Text style={{ fontSize: FONT.xs, color: colors.textMuted, textAlign: 'center', marginBottom: SPACING.lg }}>BuzzApp v1.5.0 · Group 99 · CodeQuest 2026</Text>
        </View>
      </ScrollView>
    </View>
  );
}
