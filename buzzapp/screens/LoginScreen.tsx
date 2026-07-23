import { StyleSheet, Text, View, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { authApi } from '../src/services/api';

type UserRole = 'PARENT' | 'TEACHER' | 'GATE_ATTENDANT' | 'STUDENT' | 'ADMIN';
const COLORS = {
  green: '#1D9E75',
  greenLight: '#E1F5EE',
  greenDark: '#0F6E56',
  dark: '#1a1a18',
  amber: '#854F0B',
  red: '#791F1F',
  redLight: '#FCEBEB',
  gray: '#F7F6F2',
  white: '#ffffff',
  textPrimary: '#1a1a18',
  textSecondary: '#5F5E5A',
  border: '#D8D5CC',
};

export default function LoginScreen({ onLogin, onNavigateToOnboard, onNavigateToForgot }: { onLogin?: (role: UserRole, name: string) => void; onNavigateToOnboard?: () => void; onNavigateToForgot?: () => void })  {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLogin() {
    if (!email || !password) {
      setError('Please enter your email and password');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const loginRes = await authApi.post('/api/auth/login', { email, password });
      const { token, role } = loginRes.data;

      await SecureStore.setItemAsync('jwt_token', token);
      await SecureStore.setItemAsync('user_role', role);

      const meRes = await authApi.get('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const me = meRes.data;

      await SecureStore.setItemAsync('user_id', String(me.id));
      await SecureStore.setItemAsync('user_school_id', String(me.schoolId));
      await SecureStore.setItemAsync('user_email', me.email);
      await SecureStore.setItemAsync('user_username', me.username);

      if (onLogin) onLogin(role as UserRole, me.username);
    } catch (e: any) {
      let msg = 'Login failed. Check your credentials.';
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
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.logoArea}>
          <View style={styles.logoCircle}>
            <View style={styles.logoShield}>
              <Text style={styles.logoFingerprint}>B</Text>
            </View>
          </View>
          <Text style={styles.logoName}>BuzzApp</Text>
          <Text style={styles.logoTagline}>One touch. Instant peace of mind.</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Welcome back</Text>
          <Text style={styles.cardSub}>Sign in to your account</Text>

          {error !== '' && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Email Address</Text>
            <View style={styles.inputWrap}>
              <TextInput
                style={styles.input}
                placeholder="your@email.com"
                placeholderTextColor="#ccc"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={(text) => { setEmail(text); setError(''); }}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Password</Text>
            <View style={styles.inputWrap}>
              <TextInput
                style={styles.input}
                placeholder="Enter your password"
                placeholderTextColor="#ccc"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={(text) => { setPassword(text); setError(''); }}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Text style={styles.showBtn}>{showPassword ? 'Hide' : 'Show'}</Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity style={styles.forgotWrap} onPress={onNavigateToForgot}>
            <Text style={styles.forgotText}>Forgot password?</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.loginBtn, loading && styles.loginBtnLoading]}
            onPress={handleLogin}
            disabled={loading}
          >
            <Text style={styles.loginBtnText}>
              {loading ? 'Signing in...' : 'Sign In'}
            </Text>
          </TouchableOpacity>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          <TouchableOpacity style={styles.schoolCodeBtn}>
            <Text style={styles.schoolCodeIcon}>#</Text>
            <Text style={styles.schoolCodeText}>Join with School Code</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.onboardWrap} onPress={onNavigateToOnboard}>
            <Text style={styles.onboardText}>First time? Onboard a new school</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Having trouble? Contact </Text>
          <TouchableOpacity>
            <Text style={styles.footerLink}>your school admin</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.version}>BuzzApp v1.5 · Group 99 · CodeQuest 2026 · KNUST</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.dark },
  scroll: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 40 },
  logoArea: { alignItems: 'center', paddingTop: 80, paddingBottom: 32 },
  logoCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.green, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  logoShield: { alignItems: 'center', justifyContent: 'center' },
  logoFingerprint: { fontSize: 36 },
  logoName: { fontSize: 32, fontWeight: '700', color: COLORS.white, letterSpacing: -0.5, marginBottom: 6 },
  logoTagline: { fontSize: 13, color: '#666', textAlign: 'center' },
  card: { backgroundColor: COLORS.white, borderRadius: 10, padding: 24, marginBottom: 16, borderWidth: 1, borderColor: COLORS.border },
  cardTitle: { fontSize: 22, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 4 },
  cardSub: { fontSize: 13, color: COLORS.textSecondary, marginBottom: 20 },
  errorBox: { backgroundColor: COLORS.redLight, borderRadius: 10, padding: 12, marginBottom: 16 },
  errorText: { fontSize: 12, color: COLORS.red, fontWeight: '500' },
  inputGroup: { marginBottom: 16 },
  inputLabel: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.4 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: COLORS.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 12, backgroundColor: COLORS.gray, gap: 8 },
  inputIcon: { fontSize: 16 },
  input: { flex: 1, fontSize: 14, color: COLORS.textPrimary },
  showBtn: { fontSize: 12, color: COLORS.green, fontWeight: '600' },
  forgotWrap: { alignItems: 'flex-end', marginBottom: 20, marginTop: -8 },
  forgotText: { fontSize: 12, color: COLORS.green, fontWeight: '500' },
  loginBtn: { backgroundColor: COLORS.green, borderRadius: 6, padding: 16, alignItems: 'center', marginBottom: 20 },
  loginBtnLoading: { backgroundColor: COLORS.greenDark, opacity: 0.8 },
  loginBtnText: { fontSize: 15, fontWeight: '700', color: COLORS.white },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  dividerLine: { flex: 1, height: 1, backgroundColor: COLORS.border },
  dividerText: { fontSize: 12, color: '#bbb' },
  schoolCodeBtn: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 6, padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  schoolCodeIcon: { fontSize: 18 },
  schoolCodeText: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  footerText: { fontSize: 12, color: '#666' },
  footerLink: { fontSize: 12, color: COLORS.green, fontWeight: '600' },
  onboardWrap: { alignItems: 'center', marginTop: 12, marginBottom: 4 },
  onboardText: { fontSize: 12, color: COLORS.green, fontWeight: '500' },
  version: { fontSize: 10, color: '#444', textAlign: 'center' },
});
