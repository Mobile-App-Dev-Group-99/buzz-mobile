import { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { attendanceApi } from '../../src/services/api';

const COLORS = {
  green: '#1D9E75', greenLight: '#E1F5EE', greenDark: '#0F6E56',
  dark: '#1a1a18', amber: '#854F0B',
  red: '#791F1F', redLight: '#FCEBEB',
  gray: '#F7F6F2', white: '#ffffff',
  textPrimary: '#1a1a18', textSecondary: '#5F5E5A',
  border: '#D8D5CC',
};

const GRADES = ['JHS 1', 'JHS 2', 'JHS 3', 'SHS 1', 'SHS 2', 'SHS 3'];
const CLASSES = ['A', 'B', 'C'];
const GENDERS = [
  { id: 'MALE', label: 'Male' },
  { id: 'FEMALE', label: 'Female' },
];
const TYPES = [
  { id: 'DAY', label: 'Day' },
  { id: 'BOARDING', label: 'Boarding' },
];

export default function AdminRegisterStudentScreen() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedGrade, setSelectedGrade] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [gender, setGender] = useState('');
  const [studentType, setStudentType] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const className = selectedGrade && selectedClass ? `${selectedGrade} ${selectedClass}` : '';
  const allFilled = firstName && lastName && email && password && className && gender && studentType;

  async function handleSubmit() {
    if (!allFilled) return;
    setError('');
    setLoading(true);

    try {
      await attendanceApi.post('/api/admin/student', {
        firstName, lastName, email, password, className, gender, studentType,
      });
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setFirstName('');
        setLastName('');
        setEmail('');
        setPassword('');
        setSelectedGrade('');
        setSelectedClass('');
        setGender('');
        setStudentType('');
      }, 2000);
    } catch (e: any) {
      let msg = 'Failed to register student.';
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
        <Text style={styles.headerTitle}>Register Student</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {success ? (
          <View style={styles.successCard}>
            <Text style={styles.successTitle}>Student Registered</Text>
            <Text style={styles.successSub}>{firstName} {lastName} added to {className}.</Text>
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.sectionLabel}>STUDENT INFO</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>First Name</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Kofi"
                placeholderTextColor="#ccc"
                value={firstName}
                onChangeText={(t) => { setFirstName(t); setError(''); }}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Last Name</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Mensah"
                placeholderTextColor="#ccc"
                value={lastName}
                onChangeText={(t) => { setLastName(t); setError(''); }}
              />
            </View>

            <Text style={styles.sectionLabel}>LOGIN CREDENTIALS</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email</Text>
              <TextInput
                style={styles.input}
                placeholder="student@school.com"
                placeholderTextColor="#ccc"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={(t) => { setEmail(t); setError(''); }}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Password</Text>
              <TextInput
                style={styles.input}
                placeholder="Min 6 characters"
                placeholderTextColor="#ccc"
                secureTextEntry
                value={password}
                onChangeText={(t) => { setPassword(t); setError(''); }}
              />
            </View>

            <Text style={styles.sectionLabel}>GRADE</Text>
            <View style={styles.optionGrid}>
              {GRADES.map((g) => (
                <TouchableOpacity
                  key={g}
                  style={[styles.optionBtn, selectedGrade === g && styles.optionBtnActive]}
                  onPress={() => { setSelectedGrade(g); setError(''); }}
                >
                  <Text style={[styles.optionText, selectedGrade === g && styles.optionTextActive]}>{g}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.sectionLabel}>CLASS</Text>
            <View style={styles.optionGrid}>
              {CLASSES.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[styles.optionBtn, selectedClass === c && styles.optionBtnActive]}
                  onPress={() => { setSelectedClass(c); setError(''); }}
                >
                  <Text style={[styles.optionText, selectedClass === c && styles.optionTextActive]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {className !== '' && (
              <View style={styles.previewRow}>
                <Text style={styles.previewLabel}>Class:</Text>
                <View style={styles.previewBadge}>
                  <Text style={styles.previewBadgeText}>{className}</Text>
                </View>
              </View>
            )}

            <Text style={styles.sectionLabel}>GENDER</Text>
            <View style={styles.optionGrid}>
              {GENDERS.map((g) => (
                <TouchableOpacity
                  key={g.id}
                  style={[styles.optionBtn, gender === g.id && styles.optionBtnActive]}
                  onPress={() => { setGender(g.id); setError(''); }}
                >
                  <Text style={[styles.optionText, gender === g.id && styles.optionTextActive]}>{g.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.sectionLabel}>TYPE</Text>
            <View style={styles.optionGrid}>
              {TYPES.map((t) => (
                <TouchableOpacity
                  key={t.id}
                  style={[styles.optionBtn, studentType === t.id && styles.optionBtnActive]}
                  onPress={() => { setStudentType(t.id); setError(''); }}
                >
                  <Text style={[styles.optionText, studentType === t.id && styles.optionTextActive]}>{t.label}</Text>
                </TouchableOpacity>
              ))}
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
              <Text style={styles.submitBtnText}>{loading ? 'Registering...' : 'Register Student'}</Text>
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
  optionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  optionBtn: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: 10, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center', backgroundColor: COLORS.gray, minWidth: 60 },
  optionBtnActive: { borderColor: COLORS.green, backgroundColor: COLORS.greenLight },
  optionText: { fontSize: 13, fontWeight: '500', color: COLORS.textPrimary },
  optionTextActive: { color: COLORS.greenDark, fontWeight: '600' },
  previewRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  previewLabel: { fontSize: 12, color: COLORS.textSecondary },
  previewBadge: { backgroundColor: COLORS.green, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  previewBadgeText: { fontSize: 12, fontWeight: '600', color: COLORS.white },
  errorBox: { backgroundColor: COLORS.redLight, borderRadius: 10, padding: 12, marginBottom: 14 },
  errorText: { fontSize: 12, color: COLORS.red, fontWeight: '500' },
  submitBtn: { backgroundColor: COLORS.green, borderRadius: 6, padding: 16, alignItems: 'center', marginTop: 6 },
  submitBtnDisabled: { backgroundColor: '#ccc' },
  submitBtnText: { fontSize: 15, fontWeight: '700', color: COLORS.white },
  successCard: { backgroundColor: COLORS.greenLight, borderRadius: 16, padding: 24, alignItems: 'center', marginTop: 20 },
  successTitle: { fontSize: 18, fontWeight: '700', color: COLORS.greenDark, marginBottom: 8 },
  successSub: { fontSize: 13, color: COLORS.greenDark, textAlign: 'center' },
});
