import { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { authApi } from '../../src/services/api';
import { useTheme } from '../../src/context/ThemeContext';

export default function AdminRegisterTeacherScreen() {
  const { colors } = useTheme();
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

  const s = styles(colors);

  return (
    <KeyboardAvoidingView
      style={s.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={s.header}>
        <Text style={s.headerTitle}>Register Teacher</Text>
      </View>

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        {success ? (
          <View style={s.successCard}>
            <Text style={s.successTitle}>Teacher Registered</Text>
            <Text style={s.successSub}>{username} has been added to your school.</Text>
          </View>
        ) : (
          <View style={s.card}>
            <Text style={s.sectionLabel}>TEACHER ACCOUNT</Text>

            <View style={s.inputGroup}>
              <Text style={s.inputLabel}>Username</Text>
              <TextInput
                style={s.input}
                placeholder="e.g. mr Mensah"
                placeholderTextColor="#ccc"
                autoCapitalize="none"
                value={username}
                onChangeText={(t) => { setUsername(t); setError(''); }}
                autoComplete="off"
              />
            </View>

            <View style={s.inputGroup}>
              <Text style={s.inputLabel}>Email Address</Text>
              <TextInput
                style={s.input}
                placeholder="teacher@school.edu.gh"
                placeholderTextColor="#ccc"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={(t) => { setEmail(t); setError(''); }}
                autoComplete="off"
              />
            </View>

            <View style={s.inputGroup}>
              <Text style={s.inputLabel}>Password</Text>
              <TextInput
                style={s.input}
                placeholder="Set a password for the teacher"
                placeholderTextColor="#ccc"
                secureTextEntry
                value={password}
                onChangeText={(t) => { setPassword(t); setError(''); }}
                autoComplete="off"
              />
            </View>

            {error !== '' && (
              <View style={s.errorBox}>
                <Text style={s.errorText}>{error}</Text>
              </View>
            )}

            <TouchableOpacity
              style={[s.submitBtn, !allFilled && s.submitBtnDisabled]}
              onPress={handleSubmit}
              disabled={!allFilled || loading}
            >
              <Text style={s.submitBtnText}>{loading ? 'Registering...' : 'Register Teacher'}</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function styles(colors: any) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    header: { backgroundColor: colors.headerBg, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18 },
    headerTitle: { fontSize: 20, fontWeight: '700', color: colors.white },
    scroll: { padding: 14 },
    card: { backgroundColor: colors.card, borderRadius: 10, padding: 20, borderWidth: 1, borderColor: colors.border },
    sectionLabel: { fontSize: 10, fontWeight: '700', color: '#bbb', letterSpacing: 0.6, marginBottom: 8, marginTop: 8 },
    inputGroup: { marginBottom: 14 },
    inputLabel: { fontSize: 12, fontWeight: '600', color: colors.textSecondary, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.4 },
    input: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: colors.textPrimary, backgroundColor: colors.inputBg },
    errorBox: { backgroundColor: colors.redLight, borderRadius: 10, padding: 12, marginBottom: 14 },
    errorText: { fontSize: 12, color: colors.red, fontWeight: '500' },
    submitBtn: { backgroundColor: colors.green, borderRadius: 6, padding: 16, alignItems: 'center', marginTop: 6 },
    submitBtnDisabled: { backgroundColor: '#ccc' },
    submitBtnText: { fontSize: 15, fontWeight: '700', color: colors.white },
    successCard: { backgroundColor: colors.greenLight, borderRadius: 16, padding: 24, alignItems: 'center', marginTop: 20 },
    successTitle: { fontSize: 18, fontWeight: '700', color: colors.greenDark, marginBottom: 8 },
    successSub: { fontSize: 13, color: colors.greenDark, textAlign: 'center' },
  });
}
