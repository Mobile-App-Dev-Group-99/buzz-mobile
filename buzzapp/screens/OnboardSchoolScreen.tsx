import { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { TabBarAwareScrollView } from '../src/components/TabBarAwareScrollView';
import * as SecureStore from 'expo-secure-store';
import { authApi } from '../src/services/api';
import { useTheme, SPACING, RADIUS, FONT, CATEGORY } from '../src/context/ThemeContext';
import { GlassCard, AnimatedIcon, AuroraBackground, ScreenHeader, FormInput, PasswordInput, PrimaryButton } from '../src/components/UIComponents';

const AUTOFILL_PROPS = Platform.OS === 'ios'
  ? { textContentType: 'none' as const, autoComplete: 'off' as const }
  : { importantForAutofill: 'no' as const, autoComplete: 'off' as const };

type UserRole = 'PARENT' | 'TEACHER' | 'GATE_ATTENDANT' | 'STUDENT' | 'ADMIN';

const LEVELS = [
  { id: 'JHS', label: 'JHS' },
  { id: 'SHS', label: 'SHS' },
  { id: 'BOTH', label: 'Both' },
];

export default function OnboardSchoolScreen({ onLogin, onBack }: { onLogin?: (role: UserRole, name: string) => void; onBack?: () => void }) {
  const { colors } = useTheme();
  const [schoolName, setSchoolName] = useState('');
  const [location, setLocation] = useState('');
  const [level, setLevel] = useState('');
  const [adminUsername, setAdminUsername] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const allFilled = schoolName && location && level && adminUsername && adminEmail && adminPassword;

  async function handleSubmit() {
    if (!allFilled) return;
    setError('');
    setLoading(true);

    try {
      const res = await authApi.post('/api/auth/onboard-school', {
        schoolName, location, level, adminUsername, adminEmail, adminPassword,
      });
      const { token, role, schoolId } = res.data;

      await SecureStore.setItemAsync('jwt_token', token);
      await SecureStore.setItemAsync('user_role', role);
      await SecureStore.setItemAsync('user_school_id', String(schoolId));

      const meRes = await authApi.get('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const me = meRes.data;

      await SecureStore.setItemAsync('user_id', String(me.id));
      await SecureStore.setItemAsync('user_email', me.email);
      await SecureStore.setItemAsync('user_username', me.username);

      setSubmitted(true);
      setTimeout(() => {
        if (onLogin) onLogin(role as UserRole, me.username);
      }, 1500);
    } catch (e: any) {
      let msg = 'Onboarding failed. Please try again.';
      if (e?.code === 'ECONNABORTED' || e?.code === 'ERR_NETWORK') {
        msg = 'Cannot reach server. Check your network.';
      } else if (e?.response) {
        msg = typeof e.response.data === 'string' ? e.response.data : (e.response.data?.message || JSON.stringify(e.response.data));
      } else if (e?.message) {
        msg = e.message;
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bgApp }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <AuroraBackground />
      <ScreenHeader title="Onboard School" leftIcon="chevron-back" onLeftPress={onBack} />
      <TabBarAwareScrollView contentContainerStyle={s.scroll}>
        <View style={s.pageTitleArea}>
          <Text style={[s.pageTitle, { color: colors.textPrimary }]}>Let's get started</Text>
          <Text style={[s.pageSubtitle, { color: colors.textSecondary }]}>Set up your school and create the first admin account</Text>
        </View>

        <GlassCard style={s.card}>
          <View style={s.sectionRow}>
            <AnimatedIcon iconName="school" category="positive" containerSize={32} containerRadius={8} size={16} showGlow={false} showFloat={false} />
            <Text style={[s.sectionLabel, { color: colors.labelMuted }]}>School Information</Text>
          </View>

          <FormInput
            label="School Name"
            value={schoolName}
            onChangeText={(t) => { setSchoolName(t); setError(''); }}
            placeholder="e.g. KNUST Senior High"
          />

          <FormInput
            label="Location"
            value={location}
            onChangeText={(t) => { setLocation(t); setError(''); }}
            placeholder="e.g. Kumasi"
          />
        </GlassCard>

        <GlassCard style={s.card}>
          <View style={s.sectionRow}>
            <AnimatedIcon iconName="home" category="info" containerSize={32} containerRadius={8} size={16} showGlow={false} showFloat={false} />
            <Text style={[s.sectionLabel, { color: colors.labelMuted }]}>School Level</Text>
          </View>
          <View style={s.levelGrid}>
            {LEVELS.map(l => {
              const isActive = level === l.id;
              return (
                <TouchableOpacity
                  key={l.id}
                  style={[s.levelCard, { backgroundColor: isActive ? CATEGORY.positive.tintBg : colors.bgInput, borderColor: isActive ? CATEGORY.positive.ring : colors.borderInput }]}
                  onPress={() => { setLevel(l.id); setError(''); }}
                >
                  <AnimatedIcon
                    iconName={isActive ? 'checkmark-circle' : 'ellipse-outline'}
                    category={isActive ? 'positive' : 'info'}
                    containerSize={24}
                    containerRadius={6}
                    size={12}
                    showGlow={false}
                    showFloat={false}
                  />
                  <Text style={[s.levelLabel, { color: isActive ? CATEGORY.positive.icon : colors.textPrimary }]}>{l.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </GlassCard>

        <GlassCard style={s.card}>
          <View style={s.sectionRow}>
            <AnimatedIcon iconName="person" category="info" containerSize={32} containerRadius={8} size={16} showGlow={false} showFloat={false} />
            <Text style={[s.sectionLabel, { color: colors.labelMuted }]}>Admin Account</Text>
          </View>

          <FormInput
            label="Username"
            value={adminUsername}
            onChangeText={(t) => { setAdminUsername(t); setError(''); }}
            placeholder="Your admin username"
            autoCapitalize="none"
          />

          <FormInput
            label="Email Address"
            value={adminEmail}
            onChangeText={(t) => { setAdminEmail(t); setError(''); }}
            placeholder="admin@school.edu.gh"
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <PasswordInput
            label="Password"
            value={adminPassword}
            onChangeText={(t) => { setAdminPassword(t); setError(''); }}
            placeholder="Create a strong password"
          />
        </GlassCard>

        {error !== '' && (
          <View style={[s.errorBox, { backgroundColor: CATEGORY.negative.tintBg }]}>
            <AnimatedIcon iconName="alert-circle" category="negative" containerSize={28} containerRadius={8} size={14} showGlow={false} showFloat={false} />
            <Text style={[s.errorText, { color: CATEGORY.negative.icon }]}>{error}</Text>
          </View>
        )}

        {submitted ? (
          <GlassCard style={s.successCard}>
            <AnimatedIcon iconName="checkmark-circle" category="positive" containerSize={56} containerRadius={28} size={28} />
            <Text style={[s.successTitle, { color: CATEGORY.positive.icon }]}>School Onboarded!</Text>
            <Text style={[s.successSub, { color: colors.textSecondary }]}>Setting up your admin dashboard...</Text>
          </GlassCard>
        ) : (
          <PrimaryButton
            title="Onboard School"
            onPress={handleSubmit}
            loading={loading}
            disabled={!allFilled || loading}
          />
        )}

        <TouchableOpacity style={s.backLink} onPress={onBack}>
          <AnimatedIcon iconName="chevron-back" category="positive" containerSize={24} containerRadius={6} size={12} showGlow={false} showFloat={false} />
          <Text style={[s.backLinkText, { color: CATEGORY.positive.icon }]}>Back to Sign In</Text>
        </TouchableOpacity>

        <Text style={[s.version, { color: colors.textMuted }]}>BuzzApp v1.0.0 · Group 99 · CodeQuest 2026 · KNUST</Text>
      </TabBarAwareScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  scroll: { flexGrow: 1, paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xxxl },
  pageTitleArea: { paddingTop: SPACING.xl, paddingBottom: SPACING.md },
  pageTitle: { fontSize: FONT.xl, fontWeight: '700', marginBottom: 4 },
  pageSubtitle: { fontSize: FONT.sm },
  card: { marginBottom: SPACING.md },
  sectionRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.lg },
  sectionLabel: { fontSize: FONT.xs, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 },
  levelGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  levelCard: { flex: 1, minWidth: '28%', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: RADIUS.md, paddingVertical: SPACING.md, borderWidth: 1.5 },
  levelLabel: { fontSize: FONT.sm, fontWeight: '500', textAlign: 'center' },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.lg },
  errorText: { fontSize: FONT.xs, fontWeight: '500', flex: 1 },
  successCard: { alignItems: 'center', marginBottom: SPACING.lg },
  successTitle: { fontSize: FONT.lg, fontWeight: '700', marginTop: SPACING.md, marginBottom: SPACING.xs },
  successSub: { fontSize: FONT.sm, textAlign: 'center', lineHeight: 20 },
  backLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: SPACING.xl },
  backLinkText: { fontSize: FONT.sm, fontWeight: '600' },
  version: { fontSize: 10, textAlign: 'center' },
});
