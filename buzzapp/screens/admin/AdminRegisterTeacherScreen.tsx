import { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import { authApi } from '../../src/services/api';
import { useTheme, ACCENT, SPACING, RADIUS, FONT, BOTTOM_NAV_CLEARANCE } from '../../src/context/ThemeContext';
import { ScreenHeader, Card, FormInput, PasswordInput, PrimaryButton } from '../../src/components/UIComponents';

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
      <ScreenHeader
        title="Register Teacher"
        subtitle="Add a new teacher account"
        leftIcon="arrow-back"
        onLeftPress={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {success ? (
          <View style={[styles.successCard, { backgroundColor: ACCENT.green.tint }]}>
            <View style={[styles.successIconWrap, { backgroundColor: ACCENT.green.color }]}>
              <Ionicons name="checkmark" size={28} color="#FFFFFF" />
            </View>
            <Text style={[styles.successTitle, { color: ACCENT.green.color }]}>Teacher Registered</Text>
            <Text style={[styles.successSub, { color: ACCENT.green.color }]}>{username} has been added to your school.</Text>
          </View>
        ) : (
          <Card style={styles.cardPad}>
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
              <View style={[styles.errorBox, { backgroundColor: ACCENT.red.tint }]}>
                <Ionicons name="alert-circle-outline" size={16} color={ACCENT.red.color} />
                <Text style={[styles.errorText, { color: ACCENT.red.color }]}>{error}</Text>
              </View>
            )}

            <PrimaryButton
              title={loading ? 'Registering...' : 'Register Teacher'}
              onPress={handleSubmit}
              disabled={!allFilled || loading}
              loading={loading}
              icon="school-outline"
            />
          </Card>
        )}
      </ScrollView>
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
    borderRadius: RADIUS.xxl,
    padding: SPACING.xxxl,
    alignItems: 'center',
    marginTop: SPACING.xxxl,
  },
  successIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  successTitle: { fontSize: FONT.xl, fontWeight: '700', marginBottom: SPACING.sm },
  successSub: { fontSize: FONT.sm, textAlign: 'center' },
});
