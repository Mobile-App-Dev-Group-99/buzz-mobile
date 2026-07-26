import { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { authApi } from '../src/services/api';
import { useTheme } from '../src/context/ThemeContext';

const AUTOFILL_PROPS = Platform.OS === 'ios'
  ? { textContentType: 'none' as const, autoComplete: 'off' as const }
  : { importantForAutofill: 'no' as const, autoComplete: 'off' as const };

type UserRole = 'PARENT' | 'TEACHER' | 'GATE_ATTENDANT' | 'STUDENT' | 'ADMIN';

const LEVELS = [
  { id: 'JHS', label: 'JHS' },
  { id: 'SHS', label: 'SHS' },
  { id: 'BOTH', label: 'Both' },
];

export default function OnboardSchoolScreen({ onLogin, onBack }: { onLogin?: (role: UserRole, name: string) => void; onBack?: () => void }) {
  const { colors } = useTheme();
  const [schoolName, setSchoolName] = useState('');
  const [location, setLocation] = useState('');
  const [level, setLevel] = useState('');
  const [adminUsername, setAdminUsername] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const allFilled = schoolName && location && level && adminUsername && adminEmail && adminPassword;

  async function handleSubmit() {
    if (!allFilled) return;
    setError('');
    setLoading(true);

    try {
      const res = await authApi.post('/api/auth/onboard-school', {
        schoolName, location, level, adminUsername, adminEmail, adminPassword,
      });
      const { token, role, schoolId } = res.data;

      await SecureStore.setItemAsync('jwt_token', token);
      await SecureStore.setItemAsync('user_role', role);
      await SecureStore.setItemAsync('user_school_id', String(schoolId));

      const meRes = await authApi.get('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const me = meRes.data;

      await SecureStore.setItemAsync('user_id', String(me.id));
      await SecureStore.setItemAsync('user_email', me.email);
      await SecureStore.setItemAsync('user_username', me.username);

      setSubmitted(true);
      setTimeout(() => {
        if (onLogin) onLogin(role as UserRole, me.username);
      }, 1500);
    } catch (e: any) {
      let msg = 'Onboarding failed. Please try again.';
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

  const s = styles(colors);

  return (
    <KeyboardAvoidingView
      style={s.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <View style={s.header}>
          <View style={s.headerTop}>
            <View style={s.logoRow}>
              <View style={s.logoMark}><Text style={s.logoIcon}>B</Text></View>
              <Text style={s.logoText}>BuzzApp</Text>
            </View>
          </View>
          <Text style={s.title}>Onboard Your School</Text>
          <Text style={s.subtitle}>Set up your school and create the first admin account</Text>
        </View>

        <View style={s.card}>
          <Text style={s.sectionLabel}>SCHOOL INFORMATION</Text>

          <View style={s.inputGroup}>
            <Text style={s.inputLabel}>School Name</Text>
            <View style={s.inputWrap}>
              <TextInput
                style={s.input}
                placeholder="e.g. KNUST Senior High"
                placeholderTextColor={colors.textSecondary}
                value={schoolName}
                onChangeText={(t) => { setSchoolName(t); setError(''); }}
                autoComplete="off"
                textContentType="organizationName"
              />
            </View>
          </View>

          <View style={s.inputGroup}>
            <Text style={s.inputLabel}>Location</Text>
            <View style={s.inputWrap}>
              <TextInput
                style={s.input}
                placeholder="e.g. Kumasi"
                placeholderTextColor={colors.textSecondary}
                value={location}
                onChangeText={(t) => { setLocation(t); setError(''); }}
                autoComplete="off"
                textContentType="addressCity"
                importantForAutofill="no"
              />
            </View>
          </View>

          <Text style={s.sectionLabel}>SCHOOL LEVEL</Text>
          <View style={s.levelGrid}>
            {LEVELS.map(l => (
              <TouchableOpacity
                key={l.id}
                style={[s.levelCard, level === l.id && s.levelCardActive]}
                onPress={() => { setLevel(l.id); setError(''); }}
              >
                <Text style={[s.levelLabel, level === l.id && s.levelLabelActive]}>{l.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={s.sectionLabel}>ADMIN ACCOUNT</Text>

          <View style={s.inputGroup}>
            <Text style={s.inputLabel}>Username</Text>
            <View style={s.inputWrap}>
              <TextInput
                style={s.input}
                placeholder="Your admin username"
                placeholderTextColor={colors.textSecondary}
                autoCapitalize="none"
                value={adminUsername}
                onChangeText={(t) => { setAdminUsername(t); setError(''); }}
                autoComplete="username"
                textContentType="username"
                importantForAutofill="yes"
              />
            </View>
          </View>

          <View style={s.inputGroup}>
            <Text style={s.inputLabel}>Email Address</Text>
            <View style={s.inputWrap}>
              <TextInput
                style={s.input}
                placeholder="admin@school.edu.gh"
                placeholderTextColor={colors.textSecondary}
                keyboardType="email-address"
                autoCapitalize="none"
                value={adminEmail}
                onChangeText={(t) => { setAdminEmail(t); setError(''); }}
                autoComplete="email"
                textContentType="emailAddress"
                importantForAutofill="yes"
              />
            </View>
          </View>

          <View style={s.inputGroup}>
            <Text style={s.inputLabel}>Password</Text>
            <View style={s.inputWrap}>
              <TextInput
                style={s.input}
                placeholder="Create a strong password"
                placeholderTextColor={colors.textSecondary}
                secureTextEntry={!showPassword}
                value={adminPassword}
                onChangeText={(t) => { setAdminPassword(t); setError(''); }}
                autoComplete="new-password"
                textContentType="newPassword"
                importantForAutofill="yes"
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Text style={{ fontSize: 13, fontWeight: '600', color: colors.green }}>{showPassword ? 'Hide' : 'Show'}</Text>
              </TouchableOpacity>
            </View>
          </View>

          {error !== '' && (
            <View style={s.errorBox}>
              <Text style={s.errorText}>{error}</Text>
            </View>
          )}

          {submitted ? (
            <View style={s.successCard}>
              <Text style={s.successIcon}>✅</Text>
              <Text style={s.successTitle}>School Onboarded!</Text>
              <Text style={s.successSub}>Setting up your admin dashboard...</Text>
            </View>
          ) : (
            <TouchableOpacity
              style={[s.submitBtn, !allFilled && s.submitBtnDisabled]}
              onPress={handleSubmit}
              disabled={!allFilled || loading}
            >
              <Text style={s.submitBtnText}>{loading ? 'Setting up...' : 'Onboard School'}</Text>
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity style={s.backLink} onPress={onBack}>
          <Text style={s.backText}>← Back to Sign In</Text>
        </TouchableOpacity>

        <Text style={s.version}>BuzzApp v1.0.0 · Group 99 · CodeQuest 2026 · KNUST</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function styles(colors: any) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.headerBg },
    scroll: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 40 },
    header: { backgroundColor: colors.headerBg, paddingTop: 50, paddingBottom: 16 },
    headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    logoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    logoMark: { width: 28, height: 28, borderRadius: 8, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
    logoIcon: { fontSize: 14 },
    logoText: { fontSize: 16, fontWeight: '600', color: colors.white },
    title: { fontSize: 22, fontWeight: '700', color: colors.white, marginBottom: 4 },
    subtitle: { fontSize: 13, color: colors.textSecondary },
    card: { backgroundColor: colors.card, borderRadius: 10, padding: 24, marginBottom: 16, borderWidth: 1, borderColor: colors.border },
    sectionLabel: { fontSize: 10, fontWeight: '700', color: colors.textSecondary, letterSpacing: 0.6, marginBottom: 8, marginTop: 8, marginLeft: 4 },
    inputGroup: { marginBottom: 16 },
    inputLabel: { fontSize: 12, fontWeight: '600', color: colors.textSecondary, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.4 },
    inputWrap: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 12, backgroundColor: colors.inputBg, gap: 8 },
    inputIcon: { fontSize: 16 },
    input: { flex: 1, fontSize: 14, color: colors.textPrimary },
    levelGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
    levelCard: { flex: 1, minWidth: '28%', backgroundColor: colors.card, borderRadius: 10, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: colors.border },
    levelCardActive: { borderColor: colors.green, backgroundColor: colors.greenLight },
    levelIcon: { fontSize: 24, marginBottom: 6 },
    levelLabel: { fontSize: 12, fontWeight: '500', color: colors.textPrimary, textAlign: 'center' },
    levelLabelActive: { color: colors.greenDark, fontWeight: '600' },
    errorBox: { backgroundColor: colors.redLight, borderRadius: 10, padding: 12, marginBottom: 16 },
    errorText: { fontSize: 12, color: colors.red, fontWeight: '500' },
    submitBtn: { backgroundColor: colors.green, borderRadius: 6, padding: 16, alignItems: 'center', marginBottom: 16 },
    submitBtnDisabled: { backgroundColor: colors.border },
    submitBtnText: { fontSize: 15, fontWeight: '700', color: colors.white },
    successCard: { backgroundColor: colors.greenLight, borderRadius: 16, padding: 24, alignItems: 'center', marginTop: 8, marginBottom: 16 },
    successIcon: { fontSize: 48, marginBottom: 12 },
    successTitle: { fontSize: 18, fontWeight: '700', color: colors.greenDark, marginBottom: 8 },
    successSub: { fontSize: 13, color: colors.greenDark, textAlign: 'center', lineHeight: 20 },
    backLink: { alignItems: 'center', marginBottom: 16 },
    backText: { fontSize: 13, color: colors.green, fontWeight: '600' },
    version: { fontSize: 10, color: colors.textSecondary, textAlign: 'center' },
  });
}
