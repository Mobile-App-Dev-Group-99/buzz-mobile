import { StyleSheet, Text, View, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { useState } from 'react';
import { authApi } from '../src/services/api';
import { useTheme } from '../src/context/ThemeContext';

export default function ForgotPasswordScreen({ onBack }: { onBack?: () => void }) {
  const { colors } = useTheme();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleReset = async () => {
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await authApi.post('/api/auth/forgot-password', { email });
      setSent(true);
    } catch (e: any) {
      const msg = e?.response?.data?.message || 'Failed to reset password';
      setError(msg);
    }
    setLoading(false);
  };

  const s = styles(colors);

  return (
    <KeyboardAvoidingView
      style={s.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <TouchableOpacity style={s.backBtn} onPress={onBack}>
          <Text style={s.backBtnText}>← Back to Login</Text>
        </TouchableOpacity>

        <View style={s.logoArea}>
          <View style={s.logoCircle}>
            <Text style={s.logoIcon}>#</Text>
          </View>
          <Text style={s.title}>Forgot Password?</Text>
          <Text style={s.subtitle}>
            Enter your email and we'll generate a temporary password for you.
          </Text>
        </View>

        <View style={s.card}>
          {sent ? (
            <View style={s.successBox}>
              <Text style={s.successTitle}>Password Reset</Text>
              <Text style={s.successText}>
                A temporary password has been sent to your email. Please check your inbox and use the temporary password to log in.
              </Text>
              <Text style={s.successHint}>
                After logging in, ask your school admin to set a new password for you.
              </Text>
            </View>
          ) : (
            <>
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
                  placeholderTextColor={colors.textSecondary}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={(text) => { setEmail(text); setError(''); }}
                />
              </View>

              <TouchableOpacity
                style={[s.resetBtn, loading && { opacity: 0.6 }]}
                onPress={handleReset}
                disabled={loading}
              >
                <Text style={s.resetBtnText}>
                  {loading ? 'Resetting...' : 'Reset Password'}
                </Text>
              </TouchableOpacity>
            </>
          )}

          <TouchableOpacity style={s.loginLink} onPress={onBack}>
            <Text style={s.loginLinkText}>Back to Sign In</Text>
          </TouchableOpacity>
        </View>

        <View style={s.helpBox}>
          <Text style={s.helpText}>
            Can't access your email? Contact your school admin directly to reset your password.
          </Text>
        </View>

        <Text style={s.version}>BuzzApp v1.5 · Group 99 · CodeQuest 2026</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function styles(colors: any) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.headerBg },
    scroll: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 40 },
    backBtn: { paddingTop: 60, paddingBottom: 16 },
    backBtnText: { fontSize: 14, color: colors.green, fontWeight: '600' },
    logoArea: { alignItems: 'center', paddingBottom: 32 },
    logoCircle: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
    logoIcon: { fontSize: 28, color: colors.white },
    title: { fontSize: 22, fontWeight: '700', color: colors.white, marginBottom: 8 },
    subtitle: { fontSize: 13, color: colors.textSecondary, textAlign: 'center', paddingHorizontal: 20 },
    card: { backgroundColor: colors.card, borderRadius: 10, padding: 24, marginBottom: 16, borderWidth: 1, borderColor: colors.border },
    errorBox: { backgroundColor: colors.redLight, borderRadius: 10, padding: 12, marginBottom: 16 },
    errorText: { fontSize: 12, color: colors.red, fontWeight: '500' },
    inputGroup: { marginBottom: 16 },
    inputLabel: { fontSize: 12, fontWeight: '600', color: colors.textSecondary, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.4 },
    input: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: colors.textPrimary, backgroundColor: colors.inputBg },
    resetBtn: { backgroundColor: colors.green, borderRadius: 6, padding: 16, alignItems: 'center', marginBottom: 16 },
    resetBtnText: { fontSize: 15, fontWeight: '700', color: colors.white },
    loginLink: { alignItems: 'center', paddingVertical: 8 },
    loginLinkText: { fontSize: 13, color: colors.green, fontWeight: '600' },
    successBox: { alignItems: 'center', paddingVertical: 10 },
    successTitle: { fontSize: 18, fontWeight: '700', color: colors.greenDark, marginBottom: 10 },
    successText: { fontSize: 13, color: colors.textSecondary, marginBottom: 10 },
    tempPasswordBox: { backgroundColor: colors.inputBg, borderRadius: 10, padding: 14, marginBottom: 14, borderWidth: 1, borderColor: colors.border },
    tempPassword: { fontSize: 20, fontWeight: '700', color: colors.textPrimary, letterSpacing: 2, textAlign: 'center' },
    successHint: { fontSize: 12, color: colors.textSecondary, textAlign: 'center', lineHeight: 18 },
    helpBox: { backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: 16, marginBottom: 20 },
    helpText: { fontSize: 12, color: colors.textSecondary, textAlign: 'center', lineHeight: 18 },
    version: { fontSize: 10, color: colors.textSecondary, textAlign: 'center' },
  });
}
