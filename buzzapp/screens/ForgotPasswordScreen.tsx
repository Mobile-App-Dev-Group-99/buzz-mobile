import { StyleSheet, Text, View, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { TabBarAwareScrollView } from '../src/components/TabBarAwareScrollView';
import { useState } from 'react';
import { authApi } from '../src/services/api';
import { useTheme, SPACING, RADIUS, FONT, CATEGORY } from '../src/context/ThemeContext';
import { GlassCard, AnimatedIcon, AuroraBackground, FormInput, PrimaryButton } from '../src/components/UIComponents';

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

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bgApp }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <AuroraBackground />
      <TabBarAwareScrollView contentContainerStyle={s.scroll}>
        <TouchableOpacity style={s.backBtn} onPress={onBack} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <AnimatedIcon iconName="chevron-back" category="positive" containerSize={28} containerRadius={8} size={14} showGlow={false} showFloat={false} />
          <Text style={[s.backBtnText, { color: CATEGORY.positive.icon }]}>Back to Login</Text>
        </TouchableOpacity>

        <View style={s.logoArea}>
          <AnimatedIcon iconName="shield" category="positive" containerSize={72} containerRadius={20} size={32} />
          <Text style={[s.title, { color: colors.textPrimary }]}>Forgot Password?</Text>
          <Text style={[s.subtitle, { color: colors.textSecondary }]}>
            Enter your email and we'll generate a temporary password for you.
          </Text>
        </View>

        <GlassCard style={s.card}>
          {sent ? (
            <View style={s.successBox}>
              <AnimatedIcon iconName="mail" category="positive" containerSize={56} containerRadius={28} size={28} />
              <Text style={[s.successTitle, { color: CATEGORY.positive.icon }]}>Password Reset</Text>
              <Text style={[s.successText, { color: colors.textSecondary }]}>
                A temporary password has been sent to your email. Please check your inbox and use the temporary password to log in.
              </Text>
              <Text style={[s.successHint, { color: colors.textMuted }]}>
                After logging in, ask your school admin to set a new password for you.
              </Text>
            </View>
          ) : (
            <>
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

              <PrimaryButton
                title="Reset Password"
                onPress={handleReset}
                loading={loading}
                disabled={loading}
              />
            </>
          )}

          <TouchableOpacity style={s.loginLink} onPress={onBack}>
            <AnimatedIcon iconName="chevron-back" category="positive" containerSize={24} containerRadius={6} size={12} showGlow={false} showFloat={false} />
            <Text style={[s.loginLinkText, { color: CATEGORY.positive.icon }]}>Back to Sign In</Text>
          </TouchableOpacity>
        </GlassCard>

        <GlassCard style={s.helpBox}>
          <AnimatedIcon iconName="alert-circle" category="info" containerSize={28} containerRadius={8} size={14} showGlow={false} showFloat={false} />
          <Text style={[s.helpText, { color: colors.textSecondary }]}>
            Can't access your email? Contact your school admin directly to reset your password.
          </Text>
        </GlassCard>

        <Text style={[s.version, { color: colors.textMuted }]}>BuzzApp v1.5 · Group 99 · CodeQuest 2026</Text>
      </TabBarAwareScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  scroll: { flexGrow: 1, paddingHorizontal: SPACING.xl, paddingBottom: SPACING.xxxl },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: 56, paddingBottom: SPACING.lg },
  backBtnText: { fontSize: FONT.sm, fontWeight: '600' },
  logoArea: { alignItems: 'center', paddingBottom: 36 },
  title: { fontSize: FONT.xxl, fontWeight: '700', marginTop: SPACING.md, marginBottom: 8 },
  subtitle: { fontSize: FONT.sm, textAlign: 'center', paddingHorizontal: SPACING.xl },
  card: { marginBottom: SPACING.lg },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.lg },
  errorText: { fontSize: FONT.xs, fontWeight: '500', flex: 1 },
  loginLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: SPACING.sm },
  loginLinkText: { fontSize: FONT.sm, fontWeight: '600' },
  successBox: { alignItems: 'center', paddingVertical: SPACING.md },
  successTitle: { fontSize: FONT.lg, fontWeight: '700', marginTop: SPACING.md, marginBottom: SPACING.sm },
  successText: { fontSize: FONT.sm, marginBottom: SPACING.md, textAlign: 'center', lineHeight: 20 },
  successHint: { fontSize: FONT.xs, textAlign: 'center', lineHeight: 18 },
  helpBox: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: SPACING.xl },
  helpText: { fontSize: FONT.xs, textAlign: 'center', lineHeight: 18, flex: 1 },
  version: { fontSize: 10, textAlign: 'center' },
});
