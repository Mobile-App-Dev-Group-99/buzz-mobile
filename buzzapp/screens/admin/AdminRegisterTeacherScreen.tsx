import { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { authApi } from '../../src/services/api';

const COLORS = {
  green: '#1D9E75', greenLight: '#E1F5EE', greenDark: '#0F6E56',
  dark: '#1a1a18', amber: '#854F0B',
  red: '#791F1F', redLight: '#FCEBEB',
  gray: '#F7F6F2', white: '#ffffff',
  textPrimary: '#1a1a18', textSecondary: '#5F5E5A',
  border: '#D8D5CC',
};

export default function AdminRegisterTeacherScreen() {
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
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Register Teacher</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {success ? (
          <View style={styles.successCard}>
            <Text style={styles.successTitle}>Teacher Registered</Text>
            <Text style={styles.successSub}>{username} has been added to your school.</Text>
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.sectionLabel}>TEACHER ACCOUNT</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Username</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. mr Mensah"
                placeholderTextColor="#ccc"
                autoCapitalize="none"
                value={username}
                onChangeText={(t) => { setUsername(t); setError(''); }}
                autoComplete="off"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email Address</Text>
              <TextInput
                style={styles.input}
                placeholder="teacher@school.edu.gh"
                placeholderTextColor="#ccc"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={(t) => { setEmail(t); setError(''); }}
                autoComplete="off"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Password</Text>
              <TextInput
                style={styles.input}
                placeholder="Set a password for the teacher"
                placeholderTextColor="#ccc"
                secureTextEntry
                value={password}
                onChangeText={(t) => { setPassword(t); setError(''); }}
                autoComplete="off"
              />
            </View>

            {error !== '' && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            <TouchableOpacity
              style={[styles.submitBtn, !allFilled && styles.submitBtnDisabled]}
              onPress={handleSubmit}
              disabled={!allFilled || loading}
            >
              <Text style={styles.submitBtnText}>{loading ? 'Registering...' : 'Register Teacher'}</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.gray },
  header: { backgroundColor: COLORS.dark, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18 },
  headerTitle: { fontSize: 20, fontWeight: '700', color: COLORS.white },
  scroll: { padding: 14 },
  card: { backgroundColor: COLORS.white, borderRadius: 10, padding: 20, borderWidth: 1, borderColor: COLORS.border },
  sectionLabel: { fontSize: 10, fontWeight: '700', color: '#bbb', letterSpacing: 0.6, marginBottom: 8, marginTop: 8 },
  inputGroup: { marginBottom: 14 },
  inputLabel: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.4 },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: COLORS.textPrimary, backgroundColor: COLORS.gray },
  errorBox: { backgroundColor: COLORS.redLight, borderRadius: 10, padding: 12, marginBottom: 14 },
  errorText: { fontSize: 12, color: COLORS.red, fontWeight: '500' },
  submitBtn: { backgroundColor: COLORS.green, borderRadius: 6, padding: 16, alignItems: 'center', marginTop: 6 },
  submitBtnDisabled: { backgroundColor: '#ccc' },
  submitBtnText: { fontSize: 15, fontWeight: '700', color: COLORS.white },
  successCard: { backgroundColor: COLORS.greenLight, borderRadius: 16, padding: 24, alignItems: 'center', marginTop: 20 },
  successTitle: { fontSize: 18, fontWeight: '700', color: COLORS.greenDark, marginBottom: 8 },
  successSub: { fontSize: 13, color: COLORS.greenDark, textAlign: 'center' },
});
