import { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { authApi } from '../src/services/api';

const AUTOFILL_PROPS = Platform.OS === 'ios'
  ? { textContentType: 'none' as const, autoComplete: 'off' as const }
  : { importantForAutofill: 'no' as const, autoComplete: 'off' as const };

type UserRole = 'PARENT' | 'TEACHER' | 'GATE_ATTENDANT' | 'STUDENT' | 'ADMIN';

const COLORS = {
  green: '#1D9E75', greenLight: '#E1F5EE', greenDark: '#0F6E56',
  dark: '#1a1a18', amber: '#854F0B',
  red: '#791F1F', redLight: '#FCEBEB',
  gray: '#F7F6F2', white: '#ffffff',
  textPrimary: '#1a1a18', textSecondary: '#5F5E5A',
  border: '#D8D5CC',
};

const LEVELS = [
  { id: 'JHS', label: 'JHS' },
  { id: 'SHS', label: 'SHS' },
  { id: 'BOTH', label: 'Both' },
];

export default function OnboardSchoolScreen({ onLogin, onBack }: { onLogin?: (role: UserRole, name: string) => void; onBack?: () => void }) {
  const [schoolName, setSchoolName] = useState('');
  const [location, setLocation] = useState('');
  const [level, setLevel] = useState('');
  const [adminUsername, setAdminUsername] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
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

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View style={styles.logoRow}>
              <View style={styles.logoMark}><Text style={styles.logoIcon}>B</Text></View>
              <Text style={styles.logoText}>BuzzApp</Text>
            </View>
          </View>
          <Text style={styles.title}>Onboard Your School</Text>
          <Text style={styles.subtitle}>Set up your school and create the first admin account</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>SCHOOL INFORMATION</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>School Name</Text>
            <View style={styles.inputWrap}>
              <TextInput
                style={styles.input}
                placeholder="e.g. KNUST Senior High"
                placeholderTextColor="#ccc"
                value={schoolName}
                onChangeText={(t) => { setSchoolName(t); setError(''); }}
                autoComplete="off"
                textContentType="organizationName"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Location</Text>
            <View style={styles.inputWrap}>
              <TextInput
                style={styles.input}
                placeholder="e.g. Kumasi"
                placeholderTextColor="#ccc"
                value={location}
                onChangeText={(t) => { setLocation(t); setError(''); }}
                autoComplete="off"
                textContentType="addressCity"
                importantForAutofill="no"
              />
            </View>
          </View>

          <Text style={styles.sectionLabel}>SCHOOL LEVEL</Text>
          <View style={styles.levelGrid}>
            {LEVELS.map(l => (
              <TouchableOpacity
                key={l.id}
                style={[styles.levelCard, level === l.id && styles.levelCardActive]}
                onPress={() => { setLevel(l.id); setError(''); }}
              >
                <Text style={[styles.levelLabel, level === l.id && styles.levelLabelActive]}>{l.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.sectionLabel}>ADMIN ACCOUNT</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Username</Text>
            <View style={styles.inputWrap}>
              <TextInput
                style={styles.input}
                placeholder="Your admin username"
                placeholderTextColor="#ccc"
                autoCapitalize="none"
                value={adminUsername}
                onChangeText={(t) => { setAdminUsername(t); setError(''); }}
                autoComplete="username"
                textContentType="username"
                importantForAutofill="yes"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Email Address</Text>
            <View style={styles.inputWrap}>
              <TextInput
                style={styles.input}
                placeholder="admin@school.edu.gh"
                placeholderTextColor="#ccc"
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

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Password</Text>
            <View style={styles.inputWrap}>
              <TextInput
                style={styles.input}
                placeholder="Create a strong password"
                placeholderTextColor="#ccc"
                secureTextEntry
                value={adminPassword}
                onChangeText={(t) => { setAdminPassword(t); setError(''); }}
                autoComplete="new-password"
                textContentType="newPassword"
                importantForAutofill="yes"
              />
            </View>
          </View>

          {error !== '' && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {submitted ? (
            <View style={styles.successCard}>
              <Text style={styles.successIcon}>✅</Text>
              <Text style={styles.successTitle}>School Onboarded!</Text>
              <Text style={styles.successSub}>Setting up your admin dashboard...</Text>
            </View>
          ) : (
            <TouchableOpacity
              style={[styles.submitBtn, !allFilled && styles.submitBtnDisabled]}
              onPress={handleSubmit}
              disabled={!allFilled || loading}
            >
              <Text style={styles.submitBtnText}>{loading ? 'Setting up...' : 'Onboard School'}</Text>
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity style={styles.backLink} onPress={onBack}>
          <Text style={styles.backText}>← Back to Sign In</Text>
        </TouchableOpacity>

        <Text style={styles.version}>BuzzApp v1.0.0 · Group 99 · CodeQuest 2026 · KNUST</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.dark },
  scroll: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 40 },
  header: { backgroundColor: COLORS.dark, paddingTop: 50, paddingBottom: 16 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoMark: { width: 28, height: 28, borderRadius: 8, backgroundColor: COLORS.green, alignItems: 'center', justifyContent: 'center' },
  logoIcon: { fontSize: 14 },
  logoText: { fontSize: 16, fontWeight: '600', color: COLORS.white },
  title: { fontSize: 22, fontWeight: '700', color: COLORS.white, marginBottom: 4 },
  subtitle: { fontSize: 13, color: '#666' },
  card: { backgroundColor: COLORS.white, borderRadius: 10, padding: 24, marginBottom: 16, borderWidth: 1, borderColor: COLORS.border },
  sectionLabel: { fontSize: 10, fontWeight: '700', color: '#bbb', letterSpacing: 0.6, marginBottom: 8, marginTop: 8, marginLeft: 4 },
  inputGroup: { marginBottom: 16 },
  inputLabel: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.4 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: COLORS.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 12, backgroundColor: COLORS.gray, gap: 8 },
  inputIcon: { fontSize: 16 },
  input: { flex: 1, fontSize: 14, color: COLORS.textPrimary },
  levelGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  levelCard: { flex: 1, minWidth: '28%', backgroundColor: COLORS.white, borderRadius: 10, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: COLORS.border },
  levelCardActive: { borderColor: COLORS.green, backgroundColor: COLORS.greenLight },
  levelIcon: { fontSize: 24, marginBottom: 6 },
  levelLabel: { fontSize: 12, fontWeight: '500', color: COLORS.textPrimary, textAlign: 'center' },
  levelLabelActive: { color: COLORS.greenDark, fontWeight: '600' },
  errorBox: { backgroundColor: COLORS.redLight, borderRadius: 10, padding: 12, marginBottom: 16 },
  errorText: { fontSize: 12, color: COLORS.red, fontWeight: '500' },
  submitBtn: { backgroundColor: COLORS.green, borderRadius: 6, padding: 16, alignItems: 'center', marginBottom: 16 },
  submitBtnDisabled: { backgroundColor: '#ccc' },
  submitBtnText: { fontSize: 15, fontWeight: '700', color: COLORS.white },
  successCard: { backgroundColor: COLORS.greenLight, borderRadius: 16, padding: 24, alignItems: 'center', marginTop: 8, marginBottom: 16 },
  successIcon: { fontSize: 48, marginBottom: 12 },
  successTitle: { fontSize: 18, fontWeight: '700', color: COLORS.greenDark, marginBottom: 8 },
  successSub: { fontSize: 13, color: COLORS.greenDark, textAlign: 'center', lineHeight: 20 },
  backLink: { alignItems: 'center', marginBottom: 16 },
  backText: { fontSize: 13, color: COLORS.green, fontWeight: '600' },
  version: { fontSize: 10, color: '#444', textAlign: 'center' },
});
