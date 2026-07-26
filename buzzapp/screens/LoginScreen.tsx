import { StyleSheet, Text, View, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { authApi } from '../src/services/api';
import { useTheme } from '../src/context/ThemeContext';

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
          <View style={s.logoCircle}>
            <Text style={s.logoFingerprint}>B</Text>
          </View>
          <Text style={s.logoName}>BuzzApp</Text>
          <Text style={s.logoTagline}>One touch. Instant peace of mind.</Text>
        </View>

        <View style={s.card}>
          <Text style={s.cardTitle}>Welcome back</Text>
          <Text style={s.cardSub}>Sign in to your account</Text>

          {error !== '' && (
            <View style={s.errorBox}>
              <Text style={s.errorText}>{error}</Text>
            </View>
          )}

          <View style={s.inputGroup}>
            <Text style={s.inputLabel}>Email Address</Text>
            <TextInput
              style={s.input}
              placeholder="your@email.com"
              placeholderTextColor={colors.textSecondary + '88'}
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
                placeholderTextColor={colors.textSecondary + '88'}
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={(text) => { setPassword(text); setError(''); }}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Text style={s.toggleBtn}>{showPassword ? 'Hide' : 'Show'}</Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity style={s.forgotWrap} onPress={onNavigateToForgot}>
            <Text style={s.forgotText}>Forgot password?</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[s.loginBtn, loading && s.loginBtnLoading]} onPress={handleLogin} disabled={loading}>
            <Text style={s.loginBtnText}>{loading ? 'Signing in...' : 'Sign In'}</Text>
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
    root: { flex: 1, backgroundColor: colors.headerBg },
    scroll: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 40 },
    logoArea: { alignItems: 'center', paddingTop: 80, paddingBottom: 32 },
    logoCircle: { width: 80, height: 80, borderRadius: 20, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
    logoFingerprint: { fontSize: 36, color: '#fff' },
    logoName: { fontSize: 32, fontWeight: '700', color: colors.white, letterSpacing: -0.5, marginBottom: 6 },
    logoTagline: { fontSize: 13, color: '#666', textAlign: 'center' },
    card: { backgroundColor: colors.card, borderRadius: 10, padding: 24, marginBottom: 16, borderWidth: 1, borderColor: colors.border },
    cardTitle: { fontSize: 22, fontWeight: '700', color: colors.textPrimary, marginBottom: 4 },
    cardSub: { fontSize: 13, color: colors.textSecondary, marginBottom: 20 },
    errorBox: { backgroundColor: colors.redLight, borderRadius: 10, padding: 12, marginBottom: 16 },
    errorText: { fontSize: 12, color: colors.red, fontWeight: '500' },
    inputGroup: { marginBottom: 16 },
    inputLabel: { fontSize: 12, fontWeight: '600', color: colors.textSecondary, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.4 },
    input: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: colors.textPrimary, backgroundColor: colors.inputBg },
    inputWrap: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, backgroundColor: colors.inputBg, gap: 8 },
    inputInner: { flex: 1, fontSize: 14, color: colors.textPrimary },
    toggleBtn: { fontSize: 13, fontWeight: '600', color: colors.green },
    forgotWrap: { alignItems: 'flex-end', marginBottom: 20, marginTop: -8 },
    forgotText: { fontSize: 12, color: colors.green, fontWeight: '500' },
    loginBtn: { backgroundColor: colors.green, borderRadius: 6, padding: 16, alignItems: 'center', marginBottom: 20 },
    loginBtnLoading: { opacity: 0.7 },
    loginBtnText: { fontSize: 15, fontWeight: '700', color: '#fff' },
    onboardWrap: { alignItems: 'center', marginTop: 4 },
    onboardText: { fontSize: 12, color: colors.green, fontWeight: '500' },
    footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 12, marginTop: 16 },
    footerText: { fontSize: 12, color: '#666' },
    footerLink: { fontSize: 12, color: colors.green, fontWeight: '600' },
    version: { fontSize: 10, color: '#444', textAlign: 'center' },
  });
}
