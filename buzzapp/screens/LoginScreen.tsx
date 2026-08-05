import { StyleSheet, Text, View, TouchableOpacity, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { TabBarAwareScrollView } from '../src/components/TabBarAwareScrollView';
import { useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { authApi, attendanceApi } from '../src/services/api';
import { useTheme, SPACING, RADIUS, FONT, CATEGORY } from '../src/context/ThemeContext';
import { GlassCard, AnimatedIcon, AuroraBackground, FormInput, PasswordInput, PrimaryButton } from '../src/components/UIComponents';

type UserRole = 'PARENT' | 'TEACHER' | 'GATE_ATTENDANT' | 'STUDENT' | 'ADMIN';

export default function LoginScreen({ onLogin, onNavigateToOnboard, onNavigateToForgot }: { onLogin?: (role: UserRole, name: string) => void; onNavigateToOnboard?: () => void; onNavigateToForgot?: () => void }) {
  const { colors } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLogin() {
    if (!email || !password) { setError('Please enter your email and password'); return; }
    if (!email.includes('@')) { setError('Please enter a valid email address'); return; }
    setError('');
    setLoading(true);
    try {
      const loginRes = await authApi.post('/api/auth/login', { email, password });
      const { token, role } = loginRes.data;
      await SecureStore.setItemAsync('jwt_token', token);
      await SecureStore.setItemAsync('user_role', role);
      const meRes = await authApi.get('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } });
      const me = meRes.data;
      await SecureStore.setItemAsync('user_id', String(me.id));
      await SecureStore.setItemAsync('user_school_id', String(me.schoolId));
      await SecureStore.setItemAsync('user_email', me.email);
      await SecureStore.setItemAsync('user_username', me.username);
      if (role === 'STUDENT') {
        try {
          const meRes2 = await attendanceApi.get('/api/student/me', { headers: { Authorization: `Bearer ${token}` } });
          if (meRes2.data?.id) await SecureStore.setItemAsync('student_id', String(meRes2.data.id));
        } catch (e) { console.warn('Failed to fetch student profile:', e); }
      }
      if (onLogin) onLogin(role as UserRole, me.username);
    } catch (e: any) {
      let msg = 'Login failed. Check your credentials.';
      if (e?.code === 'ECONNABORTED' || e?.code === 'ERR_NETWORK') msg = 'Cannot reach server. Check your network.';
      else if (e?.response) msg = typeof e.response.data === 'string' ? e.response.data : (e.response.data?.message || JSON.stringify(e.response.data));
      else if (e?.message) msg = e.message;
      setError(msg);
    } finally { setLoading(false); }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bgApp }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <AuroraBackground />
      <TabBarAwareScrollView contentContainerStyle={s.scroll}>
        <View style={s.logoArea}>
          <View style={[s.logoSquare, { backgroundColor: CATEGORY.positive.icon }]}>
            <Text style={[s.logoLetter, { color: colors.white }]}>B</Text>
          </View>
          <Text style={[s.appName, { color: colors.textPrimary }]}>BuzzApp</Text>
          <Text style={[s.tagline, { color: colors.textSecondary }]}>One touch. Instant peace of mind.</Text>
        </View>

        <GlassCard style={s.card}>
          <Text style={[s.cardTitle, { color: colors.textPrimary }]}>Welcome back</Text>
          <Text style={[s.cardSub, { color: colors.textSecondary }]}>Sign in to your account</Text>

          {error !== '' && (
            <View style={[s.errorBox, { backgroundColor: CATEGORY.negative.tintBg }]}>
              <AnimatedIcon iconName="alert-circle" category="negative" containerSize={28} containerRadius={8} size={14} showGlow={false} showFloat={false} />
              <Text style={[s.errorText, { color: CATEGORY.negative.icon }]}>{error}</Text>
            </View>
          )}

          <FormInput
            label="Email Address"
            value={email}
            onChangeText={(text) => { setEmail(text); setError(''); }}
            placeholder="your@email.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <PasswordInput
            label="Password"
            value={password}
            onChangeText={(text) => { setPassword(text); setError(''); }}
            placeholder="Enter your password"
          />

          <TouchableOpacity style={s.forgotWrap} onPress={onNavigateToForgot}>
            <Text style={[s.forgotText, { color: CATEGORY.positive.icon }]}>Forgot password?</Text>
          </TouchableOpacity>

          <PrimaryButton
            title="Sign In"
            onPress={handleLogin}
            loading={loading}
            disabled={loading}
          />

          <TouchableOpacity style={s.onboardWrap} onPress={onNavigateToOnboard}>
            <Text style={[s.onboardText, { color: CATEGORY.positive.icon }]}>First time? Onboard a new school</Text>
          </TouchableOpacity>
        </GlassCard>

        <View style={s.footer}>
          <Text style={[s.footerText, { color: colors.textMuted }]}>Having trouble? Contact </Text>
          <TouchableOpacity onPress={() => Alert.alert('Contact Support', 'For login assistance, please contact your school administrator. They can reset your password or unlock your account.')}>
            <Text style={[s.footerLink, { color: CATEGORY.positive.icon }]}>your school admin</Text>
          </TouchableOpacity>
        </View>

        <Text style={[s.version, { color: colors.textMuted }]}>BuzzApp v1.6 · Group 99 · CodeQuest 2026 · KNUST</Text>
      </TabBarAwareScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  scroll: { flexGrow: 1, paddingHorizontal: SPACING.xl, paddingBottom: SPACING.xxxl },
  logoArea: { alignItems: 'center', paddingTop: 80, paddingBottom: 36 },
  logoSquare: { width: 80, height: 80, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  logoLetter: { fontSize: 36, fontWeight: '700' },
  appName: { fontSize: FONT.hero, fontWeight: '700', letterSpacing: -0.5, marginBottom: 6 },
  tagline: { fontSize: FONT.sm, textAlign: 'center' },
  card: { marginBottom: SPACING.lg },
  cardTitle: { fontSize: FONT.xxl, fontWeight: '700', marginBottom: 4 },
  cardSub: { fontSize: FONT.sm, marginBottom: SPACING.xl },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.lg },
  errorText: { fontSize: FONT.xs, fontWeight: '500', flex: 1 },
  forgotWrap: { alignItems: 'flex-end', marginBottom: SPACING.xl, marginTop: -SPACING.sm },
  forgotText: { fontSize: FONT.xs, fontWeight: '600' },
  onboardWrap: { alignItems: 'center', marginTop: SPACING.xs },
  onboardText: { fontSize: FONT.sm, fontWeight: '500' },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: SPACING.md, marginTop: SPACING.xl },
  footerText: { fontSize: FONT.xs },
  footerLink: { fontSize: FONT.xs, fontWeight: '600' },
  version: { fontSize: 10, textAlign: 'center' },
});
