import { useState } from 'react';
import { StyleSheet, Text, View, KeyboardAvoidingView, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import * as SecureStore from 'expo-secure-store';
import { authApi } from '../../src/services/api';
import { TabBarAwareScrollView } from '../../src/components/TabBarAwareScrollView';
import { useTheme, SPACING, RADIUS, FONT, CATEGORY, BOTTOM_NAV_CLEARANCE } from '../../src/context/ThemeContext';
import { ScreenHeader, GlassCard, FormInput, PasswordInput, PrimaryButton, AuroraBackground, AnimatedIcon } from '../../src/components/UIComponents';

export default function AdminRegisterTeacherScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<any>();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const allFilled = username && email && password;

  async function handleSubmit() {
    if (!allFilled) return;
    setError('');
    setLoading(true);

    try {
      const schoolId = await SecureStore.getItemAsync('user_school_id');
      await authApi.post('/api/auth/register', {
        username,
        email,
        password,
        role: 'TEACHER',
        schoolId: schoolId ? Number(schoolId) : null,
      });
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setUsername('');
        setEmail('');
        setPassword('');
      }, 2000);
    } catch (e: any) {
      let msg = 'Failed to register teacher.';
      if (e?.response) {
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
      style={[styles.root, { backgroundColor: colors.bgApp }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <AuroraBackground />
      <ScreenHeader
        title="Register Teacher"
        subtitle="Add a new teacher account"
        leftIcon="arrow-back"
        onLeftPress={() => navigation.goBack()}
      />

      <TabBarAwareScrollView contentContainerStyle={styles.scroll}>
        {success ? (
          <GlassCard style={styles.successCard}>
            <AnimatedIcon
              iconName="checkmark-circle-outline"
              category="positive"
              containerSize={56}
              containerRadius={28}
              size={28}
            />
            <Text style={[styles.successTitle, { color: CATEGORY.positive.icon }]}>Teacher Registered</Text>
            <Text style={[styles.successSub, { color: colors.textSecondary }]}>{username} has been added to your school.</Text>
          </GlassCard>
        ) : (
          <GlassCard style={styles.cardPad}>
            <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Teacher Account</Text>

            <FormInput
              label="Username"
              value={username}
              onChangeText={(t) => { setUsername(t); setError(''); }}
              placeholder="e.g. mr Mensah"
              autoCapitalize="none"
            />

            <FormInput
              label="Email Address"
              value={email}
              onChangeText={(t) => { setEmail(t); setError(''); }}
              placeholder="teacher@school.edu.gh"
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <PasswordInput
              label="Password"
              value={password}
              onChangeText={(t) => { setPassword(t); setError(''); }}
              placeholder="Set a password for the teacher"
            />

            {error !== '' && (
              <View style={[styles.errorBox, { backgroundColor: CATEGORY.negative.tintBg }]}>
                <Text style={[styles.errorText, { color: CATEGORY.negative.icon }]}>{error}</Text>
              </View>
            )}

            <PrimaryButton
              title={loading ? 'Registering...' : 'Register Teacher'}
              onPress={handleSubmit}
              disabled={!allFilled || loading}
              loading={loading}
              icon="school-outline"
            />
          </GlassCard>
        )}
      </TabBarAwareScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: SPACING.lg, paddingBottom: BOTTOM_NAV_CLEARANCE },
  cardPad: { padding: SPACING.xl },
  sectionLabel: {
    fontSize: FONT.xs,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: SPACING.md,
    marginTop: SPACING.sm,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    borderRadius: RADIUS.md,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  errorText: { fontSize: FONT.sm, fontWeight: '500', flex: 1 },
  successCard: {
    padding: SPACING.xxxl,
    alignItems: 'center',
    marginTop: SPACING.xxxl,
  },
  successTitle: { fontSize: FONT.xl, fontWeight: '700', marginTop: SPACING.lg, marginBottom: SPACING.sm },
  successSub: { fontSize: FONT.sm, textAlign: 'center' },
});
