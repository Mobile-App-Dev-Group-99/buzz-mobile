import { StyleSheet, Text, View, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useState } from 'react';
type UserRole = 'PARENT' | 'TEACHER' | 'GATE_ATTENDANT' | 'STUDENT' | 'ADMIN';
const COLORS = {
  green: '#1D9E75',
  greenLight: '#E1F5EE',
  greenDark: '#0F6E56',
  dark: '#1a1a18',
  amber: '#BA7517',
  red: '#A32D2D',
  redLight: '#FCEBEB',
  gray: '#F7F6F2',
  white: '#ffffff',
  textPrimary: '#1a1a18',
  textSecondary: '#888888',
};

export default function LoginScreen({ onLogin }: { onLogin?: (role: UserRole, name: string) => void })  {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function handleLogin() {
    // Validate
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

    // TODO: Replace with real API call when backend is ready
    // POST /api/v1/auth/login { email, password }
    setTimeout(() => {
  setLoading(false);
  let role: UserRole = 'PARENT';
  if (email.includes('teacher')) role = 'TEACHER';
  if (email.includes('gate')) role = 'GATE_ATTENDANT';
  if (email.includes('student')) role = 'STUDENT';
  if (email.includes('admin')) role = 'ADMIN';
  if (onLogin) onLogin(role, email);
}, 1500);
  }

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Logo area */}
        <View style={styles.logoArea}>
          <View style={styles.logoCircle}>
            <View style={styles.logoShield}>
              <Text style={styles.logoFingerprint}>👆</Text>
            </View>
          </View>
          <Text style={styles.logoName}>BuzzApp</Text>
          <Text style={styles.logoTagline}>One touch. Instant peace of mind.</Text>
        </View>

        {/* Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Welcome back</Text>
          <Text style={styles.cardSub}>Sign in to your parent account</Text>

          {/* Error */}
          {error !== '' && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>⚠️ {error}</Text>
            </View>
          )}

          {/* Email */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Email Address</Text>
            <View style={styles.inputWrap}>
              <Text style={styles.inputIcon}>📧</Text>
              <TextInput
                style={styles.input}
                placeholder="your@email.com"
                placeholderTextColor="#ccc"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  setError('');
                }}
              />
            </View>
          </View>

          {/* Password */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Password</Text>
            <View style={styles.inputWrap}>
              <Text style={styles.inputIcon}>🔒</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your password"
                placeholderTextColor="#ccc"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  setError('');
                }}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Text style={styles.showBtn}>{showPassword ? 'Hide' : 'Show'}</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Forgot password */}
          <TouchableOpacity style={styles.forgotWrap}>
            <Text style={styles.forgotText}>Forgot password?</Text>
          </TouchableOpacity>

          {/* Login button */}
          <TouchableOpacity
            style={[styles.loginBtn, loading && styles.loginBtnLoading]}
            onPress={handleLogin}
            disabled={loading}
          >
            <Text style={styles.loginBtnText}>
              {loading ? 'Signing in...' : 'Sign In'}
            </Text>
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* School code */}
          <TouchableOpacity style={styles.schoolCodeBtn}>
            <Text style={styles.schoolCodeIcon}>🏫</Text>
            <Text style={styles.schoolCodeText}>Join with School Code</Text>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Having trouble? Contact </Text>
          <TouchableOpacity>
            <Text style={styles.footerLink}>Prempeh Academy</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.version}>BuzzApp v1.0.0 · Group 99 · CodeQuest 2026 · KNUST</Text>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.dark },
  scroll: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 40 },

  // Logo
  logoArea: { alignItems: 'center', paddingTop: 80, paddingBottom: 32 },
  logoCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.green, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  logoShield: { alignItems: 'center', justifyContent: 'center' },
  logoFingerprint: { fontSize: 36 },
  logoName: { fontSize: 32, fontWeight: '700', color: COLORS.white, letterSpacing: -0.5, marginBottom: 6 },
  logoTagline: { fontSize: 13, color: '#666', textAlign: 'center' },

  // Card
  card: { backgroundColor: COLORS.white, borderRadius: 20, padding: 24, marginBottom: 16 },
  cardTitle: { fontSize: 22, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 4 },
  cardSub: { fontSize: 13, color: COLORS.textSecondary, marginBottom: 20 },

  // Error
  errorBox: { backgroundColor: COLORS.redLight, borderRadius: 10, padding: 12, marginBottom: 16 },
  errorText: { fontSize: 12, color: COLORS.red, fontWeight: '500' },

  // Input
  inputGroup: { marginBottom: 16 },
  inputLabel: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.4 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#E0DDD5', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 12, backgroundColor: COLORS.gray, gap: 8 },
  inputIcon: { fontSize: 16 },
  input: { flex: 1, fontSize: 14, color: COLORS.textPrimary },
  showBtn: { fontSize: 12, color: COLORS.green, fontWeight: '600' },

  // Forgot
  forgotWrap: { alignItems: 'flex-end', marginBottom: 20, marginTop: -8 },
  forgotText: { fontSize: 12, color: COLORS.green, fontWeight: '500' },

  // Login button
  loginBtn: { backgroundColor: COLORS.green, borderRadius: 14, padding: 16, alignItems: 'center', marginBottom: 20 },
  loginBtnLoading: { backgroundColor: COLORS.greenDark, opacity: 0.8 },
  loginBtnText: { fontSize: 15, fontWeight: '700', color: COLORS.white },

  // Divider
  divider: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  dividerLine: { flex: 1, height: 0.5, backgroundColor: '#E0DDD5' },
  dividerText: { fontSize: 12, color: '#bbb' },

  // School code
  schoolCodeBtn: { borderWidth: 1, borderColor: '#E0DDD5', borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  schoolCodeIcon: { fontSize: 18 },
  schoolCodeText: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },

  // Footer
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  footerText: { fontSize: 12, color: '#666' },
  footerLink: { fontSize: 12, color: COLORS.green, fontWeight: '600' },

  // Version
  version: { fontSize: 10, color: '#444', textAlign: 'center' },
});