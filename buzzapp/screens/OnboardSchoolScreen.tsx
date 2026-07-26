import { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { authApi } from '../src/services/api';
import { useTheme, ACCENT, SPACING, RADIUS, FONT, shadowStyle } from '../src/context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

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
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={onBack} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Ionicons name="arrow-back" size={22} color={colors.white} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Onboard School</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <View style={s.pageTitleArea}>
          <Text style={s.pageTitle}>Let's get started</Text>
          <Text style={s.pageSubtitle}>Set up your school and create the first admin account</Text>
        </View>

        <View style={s.card}>
          <Text style={s.sectionLabel}>School Information</Text>

          <View style={s.inputGroup}>
            <Text style={s.inputLabel}>School Name</Text>
            <TextInput
              style={s.input}
              placeholder="e.g. KNUST Senior High"
              placeholderTextColor={colors.textMuted}
              value={schoolName}
              onChangeText={(t) => { setSchoolName(t); setError(''); }}
              autoComplete="off"
              textContentType="organizationName"
            />
          </View>

          <View style={s.inputGroup}>
            <Text style={s.inputLabel}>Location</Text>
            <TextInput
              style={s.input}
              placeholder="e.g. Kumasi"
              placeholderTextColor={colors.textMuted}
              value={location}
              onChangeText={(t) => { setLocation(t); setError(''); }}
              autoComplete="off"
              textContentType="addressCity"
              importantForAutofill="no"
            />
          </View>
        </View>

        <View style={s.card}>
          <Text style={s.sectionLabel}>School Level</Text>
          <View style={s.levelGrid}>
            {LEVELS.map(l => (
              <TouchableOpacity
                key={l.id}
                style={[s.levelCard, level === l.id && s.levelCardActive]}
                onPress={() => { setLevel(l.id); setError(''); }}
              >
                <Ionicons
                  name={level === l.id ? 'checkmark-circle' : 'ellipse-outline'}
                  size={18}
                  color={level === l.id ? colors.greenDark : colors.textSecondary}
                />
                <Text style={[s.levelLabel, level === l.id && s.levelLabelActive]}>{l.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={s.card}>
          <Text style={s.sectionLabel}>Admin Account</Text>

          <View style={s.inputGroup}>
            <Text style={s.inputLabel}>Username</Text>
            <TextInput
              style={s.input}
              placeholder="Your admin username"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              value={adminUsername}
              onChangeText={(t) => { setAdminUsername(t); setError(''); }}
              autoComplete="username"
              textContentType="username"
              importantForAutofill="yes"
            />
          </View>

          <View style={s.inputGroup}>
            <Text style={s.inputLabel}>Email Address</Text>
            <TextInput
              style={s.input}
              placeholder="admin@school.edu.gh"
              placeholderTextColor={colors.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              value={adminEmail}
              onChangeText={(t) => { setAdminEmail(t); setError(''); }}
              autoComplete="email"
              textContentType="emailAddress"
              importantForAutofill="yes"
            />
          </View>

          <View style={s.inputGroup}>
            <Text style={s.inputLabel}>Password</Text>
            <View style={s.inputWrap}>
              <TextInput
                style={s.inputInner}
                placeholder="Create a strong password"
                placeholderTextColor={colors.textMuted}
                secureTextEntry={!showPassword}
                value={adminPassword}
                onChangeText={(t) => { setAdminPassword(t); setError(''); }}
                autoComplete="new-password"
                textContentType="newPassword"
                importantForAutofill="yes"
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {error !== '' && (
          <View style={s.errorBox}>
            <Ionicons name="alert-circle" size={16} color={colors.red} />
            <Text style={s.errorText}>{error}</Text>
          </View>
        )}

        {submitted ? (
          <View style={s.successCard}>
            <View style={s.successIconWrap}>
              <Ionicons name="checkmark" size={32} color={colors.white} />
            </View>
            <Text style={s.successTitle}>School Onboarded!</Text>
            <Text style={s.successSub}>Setting up your admin dashboard...</Text>
          </View>
        ) : (
          <TouchableOpacity
            style={[s.submitBtn, !allFilled && s.submitBtnDisabled]}
            onPress={handleSubmit}
            disabled={!allFilled || loading}
          >
            {loading ? (
              <ActivityIndicator color={colors.white} size="small" />
            ) : (
              <Text style={s.submitBtnText}>Onboard School</Text>
            )}
          </TouchableOpacity>
        )}

        <TouchableOpacity style={s.backLink} onPress={onBack}>
          <Ionicons name="arrow-back" size={14} color={colors.green} />
          <Text style={s.backLinkText}>Back to Sign In</Text>
        </TouchableOpacity>

        <Text style={s.version}>BuzzApp v1.0.0 · Group 99 · CodeQuest 2026 · KNUST</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function styles(colors: any) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.bgApp },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.bgHeader, paddingTop: 50, paddingBottom: 16, paddingHorizontal: SPACING.lg },
    backBtn: { padding: 4 },
    headerTitle: { fontSize: FONT.lg, fontWeight: '700', color: colors.white },
    scroll: { flexGrow: 1, paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xxxl },
    pageTitleArea: { paddingTop: SPACING.xl, paddingBottom: SPACING.md },
    pageTitle: { fontSize: FONT.xl, fontWeight: '700', color: colors.textPrimary, marginBottom: 4 },
    pageSubtitle: { fontSize: FONT.sm, color: colors.textSecondary },
    card: { backgroundColor: colors.bgCard, borderRadius: RADIUS.xxl, padding: SPACING.xxl, marginBottom: SPACING.md, ...shadowStyle(colors, 'sm'), borderWidth: 1, borderColor: colors.borderCard },
    sectionLabel: { fontSize: FONT.xs, fontWeight: '600', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: SPACING.md },
    inputGroup: { marginBottom: SPACING.lg },
    inputLabel: { fontSize: FONT.xs, fontWeight: '600', color: colors.textSecondary, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
    input: { borderWidth: 1.5, borderColor: colors.borderInput, borderRadius: RADIUS.md, paddingHorizontal: SPACING.lg, height: 52, fontSize: FONT.md, color: colors.textPrimary, backgroundColor: colors.bgInput },
    inputWrap: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: colors.borderInput, borderRadius: RADIUS.md, paddingHorizontal: SPACING.lg, height: 52, backgroundColor: colors.bgInput, gap: 8 },
    inputInner: { flex: 1, fontSize: FONT.md, color: colors.textPrimary },
    levelGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
    levelCard: { flex: 1, minWidth: '28%', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: colors.bgInput, borderRadius: RADIUS.md, paddingVertical: SPACING.md, borderWidth: 1.5, borderColor: colors.borderInput },
    levelCardActive: { borderColor: colors.green, backgroundColor: colors.greenLight },
    levelLabel: { fontSize: FONT.sm, fontWeight: '500', color: colors.textPrimary, textAlign: 'center' },
    levelLabelActive: { color: colors.greenDark, fontWeight: '600' },
    errorBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.redLight, borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.lg },
    errorText: { fontSize: FONT.xs, color: colors.red, fontWeight: '500', flex: 1 },
    submitBtn: { backgroundColor: colors.green, borderRadius: RADIUS.md, height: 52, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.lg },
    submitBtnDisabled: { backgroundColor: colors.borderInput, opacity: 0.6 },
    submitBtnText: { fontSize: FONT.md, fontWeight: '700', color: colors.white },
    successCard: { backgroundColor: colors.greenLight, borderRadius: RADIUS.xxl, padding: SPACING.xxl, alignItems: 'center', marginBottom: SPACING.lg },
    successIconWrap: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.md },
    successTitle: { fontSize: FONT.lg, fontWeight: '700', color: colors.greenDark, marginBottom: SPACING.xs },
    successSub: { fontSize: FONT.sm, color: colors.greenDark, textAlign: 'center', lineHeight: 20 },
    backLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: SPACING.xl },
    backLinkText: { fontSize: FONT.sm, color: colors.green, fontWeight: '600' },
    version: { fontSize: 10, color: colors.textMuted, textAlign: 'center' },
  });
}
