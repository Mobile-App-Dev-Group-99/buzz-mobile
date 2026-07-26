import { StyleSheet, Text, View, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator } from 'react-native';
import { useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { authApi } from '../src/services/api';
import { useTheme, ACCENT, SPACING, RADIUS, FONT, shadowStyle } from '../src/context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

type UserRole = 'PARENT' | 'TEACHER' | 'GATE_ATTENDANT' | 'STUDENT' | 'ADMIN';

export default function LoginScreen({ onLogin, onNavigateToOnboard, onNavigateToForgot }: { onLogin?: (role: UserRole, name: string) => void; onNavigateToOnboard?: () => void; onNavigateToForgot?: () => void }) {
  const { colors } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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
      if (onLogin) onLogin(role as UserRole, me.username);
    } catch (e: any) {
      let msg = 'Login failed. Check your credentials.';
      if (e?.code === 'ECONNABORTED' || e?.code === 'ERR_NETWORK') msg = 'Cannot reach server. Check your network.';
      else if (e?.response) msg = typeof e.response.data === 'string' ? e.response.data : (e.response.data?.message || JSON.stringify(e.response.data));
      else if (e?.message) msg = e.message;
      setError(msg);
    } finally { setLoading(false); }
  }

  const s = styles(colors);

  return (
    <KeyboardAvoidingView style={s.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <View style={s.logoArea}>
          <View style={s.logoSquare}>
            <Text style={s.logoLetter}>B</Text>
          </View>
          <Text style={s.appName}>BuzzApp</Text>
          <Text style={s.tagline}>One touch. Instant peace of mind.</Text>
        </View>

        <View style={s.card}>
          <Text style={s.cardTitle}>Welcome back</Text>
          <Text style={s.cardSub}>Sign in to your account</Text>

          {error !== '' && (
            <View style={s.errorBox}>
              <Ionicons name="alert-circle" size={16} color={colors.red} />
              <Text style={s.errorText}>{error}</Text>
            </View>
          )}

          <View style={s.inputGroup}>
            <Text style={s.inputLabel}>Email Address</Text>
            <TextInput
              style={s.input}
              placeholder="your@email.com"
              placeholderTextColor={colors.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={(text) => { setEmail(text); setError(''); }}
            />
          </View>

          <View style={s.inputGroup}>
            <Text style={s.inputLabel}>Password</Text>
            <View style={s.inputWrap}>
              <TextInput
                style={s.inputInner}
                placeholder="Enter your password"
                placeholderTextColor={colors.textMuted}
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={(text) => { setPassword(text); setError(''); }}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity style={s.forgotWrap} onPress={onNavigateToForgot}>
            <Text style={s.forgotText}>Forgot password?</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[s.loginBtn, loading && s.loginBtnLoading]} onPress={handleLogin} disabled={loading}>
            {loading ? (
              <ActivityIndicator color={colors.white} size="small" />
            ) : (
              <Text style={s.loginBtnText}>Sign In</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={s.onboardWrap} onPress={onNavigateToOnboard}>
            <Text style={s.onboardText}>First time? Onboard a new school</Text>
          </TouchableOpacity>
        </View>

        <View style={s.footer}>
          <Text style={s.footerText}>Having trouble? Contact </Text>
          <TouchableOpacity><Text style={s.footerLink}>your school admin</Text></TouchableOpacity>
        </View>

        <Text style={s.version}>BuzzApp v1.6 · Group 99 · CodeQuest 2026 · KNUST</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function styles(colors: any) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.bgHeader },
    scroll: { flexGrow: 1, paddingHorizontal: SPACING.xl, paddingBottom: SPACING.xxxl },
    logoArea: { alignItems: 'center', paddingTop: 80, paddingBottom: 36 },
    logoSquare: { width: 80, height: 80, borderRadius: 20, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
    logoLetter: { fontSize: 36, fontWeight: '700', color: colors.white },
    appName: { fontSize: FONT.hero, fontWeight: '700', color: colors.white, letterSpacing: -0.5, marginBottom: 6 },
    tagline: { fontSize: FONT.sm, color: colors.textMuted, textAlign: 'center' },
    card: { backgroundColor: colors.bgCard, borderRadius: RADIUS.xxl, padding: SPACING.xxl, marginBottom: SPACING.lg, ...shadowStyle(colors, 'sm'), borderWidth: 1, borderColor: colors.borderCard },
    cardTitle: { fontSize: FONT.xxl, fontWeight: '700', color: colors.textPrimary, marginBottom: 4 },
    cardSub: { fontSize: FONT.sm, color: colors.textSecondary, marginBottom: SPACING.xl },
    errorBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.redLight, borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.lg },
    errorText: { fontSize: FONT.xs, color: colors.red, fontWeight: '500', flex: 1 },
    inputGroup: { marginBottom: SPACING.lg },
    inputLabel: { fontSize: FONT.xs, fontWeight: '600', color: colors.textSecondary, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
    input: { borderWidth: 1.5, borderColor: colors.borderInput, borderRadius: RADIUS.md, paddingHorizontal: SPACING.lg, height: 52, fontSize: FONT.md, color: colors.textPrimary, backgroundColor: colors.bgInput },
    inputWrap: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: colors.borderInput, borderRadius: RADIUS.md, paddingHorizontal: SPACING.lg, height: 52, backgroundColor: colors.bgInput, gap: 8 },
    inputInner: { flex: 1, fontSize: FONT.md, color: colors.textPrimary },
    forgotWrap: { alignItems: 'flex-end', marginBottom: SPACING.xl, marginTop: -SPACING.sm },
    forgotText: { fontSize: FONT.xs, color: colors.green, fontWeight: '600' },
    loginBtn: { backgroundColor: colors.dark, borderRadius: RADIUS.md, height: 52, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.xl },
    loginBtnLoading: { opacity: 0.7 },
    loginBtnText: { fontSize: FONT.md, fontWeight: '700', color: colors.white },
    onboardWrap: { alignItems: 'center', marginTop: SPACING.xs },
    onboardText: { fontSize: FONT.sm, color: colors.green, fontWeight: '500' },
    footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: SPACING.md, marginTop: SPACING.xl },
    footerText: { fontSize: FONT.xs, color: colors.textMuted },
    footerLink: { fontSize: FONT.xs, color: colors.green, fontWeight: '600' },
    version: { fontSize: 10, color: colors.textMuted, textAlign: 'center' },
  });
}
