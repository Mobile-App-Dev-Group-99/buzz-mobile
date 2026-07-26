import { StyleSheet, Text, View, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator } from 'react-native';
import { useState } from 'react';
import { authApi } from '../src/services/api';
import { useTheme, ACCENT, SPACING, RADIUS, FONT, shadowStyle } from '../src/context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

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
        <TouchableOpacity style={s.backBtn} onPress={onBack} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Ionicons name="arrow-back" size={22} color={colors.green} />
          <Text style={s.backBtnText}>Back to Login</Text>
        </TouchableOpacity>

        <View style={s.logoArea}>
          <View style={s.logoSquare}>
            <Ionicons name="key-outline" size={32} color={colors.white} />
          </View>
          <Text style={s.title}>Forgot Password?</Text>
          <Text style={s.subtitle}>
            Enter your email and we'll generate a temporary password for you.
          </Text>
        </View>

        <View style={s.card}>
          {sent ? (
            <View style={s.successBox}>
              <View style={s.successIconWrap}>
                <Ionicons name="mail-open-outline" size={28} color={colors.green} />
              </View>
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

              <TouchableOpacity
                style={[s.resetBtn, loading && s.resetBtnLoading]}
                onPress={handleReset}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color={colors.white} size="small" />
                ) : (
                  <Text style={s.resetBtnText}>Reset Password</Text>
                )}
              </TouchableOpacity>
            </>
          )}

          <TouchableOpacity style={s.loginLink} onPress={onBack}>
            <Ionicons name="arrow-back" size={14} color={colors.green} />
            <Text style={s.loginLinkText}>Back to Sign In</Text>
          </TouchableOpacity>
        </View>

        <View style={s.helpBox}>
          <Ionicons name="information-circle-outline" size={16} color={colors.textSecondary} />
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
    root: { flex: 1, backgroundColor: colors.bgHeader },
    scroll: { flexGrow: 1, paddingHorizontal: SPACING.xl, paddingBottom: SPACING.xxxl },
    backBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: 56, paddingBottom: SPACING.lg },
    backBtnText: { fontSize: FONT.sm, color: colors.green, fontWeight: '600' },
    logoArea: { alignItems: 'center', paddingBottom: 36 },
    logoSquare: { width: 72, height: 72, borderRadius: 20, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
    title: { fontSize: FONT.xxl, fontWeight: '700', color: colors.white, marginBottom: 8 },
    subtitle: { fontSize: FONT.sm, color: colors.textMuted, textAlign: 'center', paddingHorizontal: SPACING.xl },
    card: { backgroundColor: colors.bgCard, borderRadius: RADIUS.xxl, padding: SPACING.xxl, marginBottom: SPACING.lg, ...shadowStyle(colors, 'sm'), borderWidth: 1, borderColor: colors.borderCard },
    errorBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.redLight, borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.lg },
    errorText: { fontSize: FONT.xs, color: colors.red, fontWeight: '500', flex: 1 },
    inputGroup: { marginBottom: SPACING.lg },
    inputLabel: { fontSize: FONT.xs, fontWeight: '600', color: colors.textSecondary, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
    input: { borderWidth: 1.5, borderColor: colors.borderInput, borderRadius: RADIUS.md, paddingHorizontal: SPACING.lg, height: 52, fontSize: FONT.md, color: colors.textPrimary, backgroundColor: colors.bgInput },
    resetBtn: { backgroundColor: colors.green, borderRadius: RADIUS.md, height: 52, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.lg },
    resetBtnLoading: { opacity: 0.7 },
    resetBtnText: { fontSize: FONT.md, fontWeight: '700', color: colors.white },
    loginLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: SPACING.sm },
    loginLinkText: { fontSize: FONT.sm, color: colors.green, fontWeight: '600' },
    successBox: { alignItems: 'center', paddingVertical: SPACING.md },
    successIconWrap: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.greenLight, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.md },
    successTitle: { fontSize: FONT.lg, fontWeight: '700', color: colors.greenDark, marginBottom: SPACING.sm },
    successText: { fontSize: FONT.sm, color: colors.textSecondary, marginBottom: SPACING.md, textAlign: 'center', lineHeight: 20 },
    successHint: { fontSize: FONT.xs, color: colors.textMuted, textAlign: 'center', lineHeight: 18 },
    helpBox: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: RADIUS.md, padding: SPACING.lg, marginBottom: SPACING.xl },
    helpText: { fontSize: FONT.xs, color: colors.textSecondary, textAlign: 'center', lineHeight: 18, flex: 1 },
    version: { fontSize: 10, color: colors.textMuted, textAlign: 'center' },
  });
}
