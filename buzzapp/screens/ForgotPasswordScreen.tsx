import { StyleSheet, Text, View, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { useState } from 'react';
import { authApi } from '../src/services/api';

const COLORS = {
  green: '#1D9E75', greenLight: '#E1F5EE', greenDark: '#0F6E56',
  dark: '#1a1a18', amber: '#854F0B', red: '#791F1F', redLight: '#FCEBEB',
  gray: '#F7F6F2', white: '#ffffff', textPrimary: '#1a1a18', textSecondary: '#5F5E5A',
  border: '#D8D5CC',
};

export default function ForgotPasswordScreen({ onBack }: { onBack?: () => void }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [tempPassword, setTempPassword] = useState('');
  const [error, setError] = useState('');

  const handleReset = async () => {
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await authApi.post('/api/auth/forgot-password', { email });
      setTempPassword(res.data.hint || '');
      setSent(true);
    } catch (e: any) {
      const msg = e?.response?.data?.message || 'Failed to reset password';
      setError(msg);
    }
    setLoading(false);
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Text style={styles.backBtnText}>← Back to Login</Text>
        </TouchableOpacity>

        <View style={styles.logoArea}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoIcon}>#</Text>
          </View>
          <Text style={styles.title}>Forgot Password?</Text>
          <Text style={styles.subtitle}>
            Enter your email and we'll generate a temporary password for you.
          </Text>
        </View>

        <View style={styles.card}>
          {sent ? (
            <View style={styles.successBox}>
              <Text style={styles.successTitle}>Password Reset</Text>
              <Text style={styles.successText}>
                Your temporary password is:
              </Text>
              <View style={styles.tempPasswordBox}>
                <Text style={styles.tempPassword}>{tempPassword}</Text>
              </View>
              <Text style={styles.successHint}>
                Use this password to log in, then ask your school admin to set a new one.
              </Text>
            </View>
          ) : (
            <>
              {error !== '' && (
                <View style={styles.errorBox}>
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              )}

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Email Address</Text>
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

              <TouchableOpacity
                style={[styles.resetBtn, loading && { opacity: 0.6 }]}
                onPress={handleReset}
                disabled={loading}
              >
                <Text style={styles.resetBtnText}>
                  {loading ? 'Resetting...' : 'Reset Password'}
                </Text>
              </TouchableOpacity>
            </>
          )}

          <TouchableOpacity style={styles.loginLink} onPress={onBack}>
            <Text style={styles.loginLinkText}>Back to Sign In</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.helpBox}>
          <Text style={styles.helpText}>
            Can't access your email? Contact your school admin directly to reset your password.
          </Text>
        </View>

        <Text style={styles.version}>BuzzApp v1.5 · Group 99 · CodeQuest 2026</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.dark },
  scroll: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 40 },
  backBtn: { paddingTop: 60, paddingBottom: 16 },
  backBtnText: { fontSize: 14, color: COLORS.green, fontWeight: '600' },
  logoArea: { alignItems: 'center', paddingBottom: 32 },
  logoCircle: { width: 64, height: 64, borderRadius: 32, backgroundColor: COLORS.green, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  logoIcon: { fontSize: 28, color: COLORS.white },
  title: { fontSize: 22, fontWeight: '700', color: COLORS.white, marginBottom: 8 },
  subtitle: { fontSize: 13, color: '#888', textAlign: 'center', paddingHorizontal: 20 },
  card: { backgroundColor: COLORS.white, borderRadius: 10, padding: 24, marginBottom: 16, borderWidth: 1, borderColor: COLORS.border },
  errorBox: { backgroundColor: COLORS.redLight, borderRadius: 10, padding: 12, marginBottom: 16 },
  errorText: { fontSize: 12, color: COLORS.red, fontWeight: '500' },
  inputGroup: { marginBottom: 16 },
  inputLabel: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.4 },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: COLORS.textPrimary, backgroundColor: COLORS.gray },
  resetBtn: { backgroundColor: COLORS.green, borderRadius: 6, padding: 16, alignItems: 'center', marginBottom: 16 },
  resetBtnText: { fontSize: 15, fontWeight: '700', color: COLORS.white },
  loginLink: { alignItems: 'center', paddingVertical: 8 },
  loginLinkText: { fontSize: 13, color: COLORS.green, fontWeight: '600' },
  successBox: { alignItems: 'center', paddingVertical: 10 },
  successTitle: { fontSize: 18, fontWeight: '700', color: COLORS.greenDark, marginBottom: 10 },
  successText: { fontSize: 13, color: COLORS.textSecondary, marginBottom: 10 },
  tempPasswordBox: { backgroundColor: COLORS.gray, borderRadius: 10, padding: 14, marginBottom: 14, borderWidth: 1, borderColor: COLORS.border },
  tempPassword: { fontSize: 20, fontWeight: '700', color: COLORS.dark, letterSpacing: 2, textAlign: 'center' },
  successHint: { fontSize: 12, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 18 },
  helpBox: { backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: 16, marginBottom: 20 },
  helpText: { fontSize: 12, color: '#888', textAlign: 'center', lineHeight: 18 },
  version: { fontSize: 10, color: '#444', textAlign: 'center' },
});
