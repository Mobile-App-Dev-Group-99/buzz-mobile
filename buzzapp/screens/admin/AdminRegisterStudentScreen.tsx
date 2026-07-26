import { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { attendanceApi } from '../../src/services/api';
import { useTheme } from '../../src/context/ThemeContext';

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
  const { colors } = useTheme();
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

  const s = styles(colors);

  return (
    <KeyboardAvoidingView
      style={s.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={s.header}>
        <Text style={s.headerTitle}>Register Student</Text>
      </View>

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        {success ? (
          <View style={s.successCard}>
            <Text style={s.successTitle}>Student Registered</Text>
            <Text style={s.successSub}>{firstName} {lastName} added to {className}.</Text>
          </View>
        ) : (
          <View style={s.card}>
            <Text style={s.sectionLabel}>STUDENT INFO</Text>

            <View style={s.inputGroup}>
              <Text style={s.inputLabel}>First Name</Text>
              <TextInput
                style={s.input}
                placeholder="e.g. Kofi"
                placeholderTextColor="#ccc"
                value={firstName}
                onChangeText={(t) => { setFirstName(t); setError(''); }}
              />
            </View>

            <View style={s.inputGroup}>
              <Text style={s.inputLabel}>Last Name</Text>
              <TextInput
                style={s.input}
                placeholder="e.g. Mensah"
                placeholderTextColor="#ccc"
                value={lastName}
                onChangeText={(t) => { setLastName(t); setError(''); }}
              />
            </View>

            <Text style={s.sectionLabel}>LOGIN CREDENTIALS</Text>

            <View style={s.inputGroup}>
              <Text style={s.inputLabel}>Email</Text>
              <TextInput
                style={s.input}
                placeholder="student@school.com"
                placeholderTextColor="#ccc"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={(t) => { setEmail(t); setError(''); }}
              />
            </View>

            <View style={s.inputGroup}>
              <Text style={s.inputLabel}>Password</Text>
              <TextInput
                style={s.input}
                placeholder="Min 6 characters"
                placeholderTextColor="#ccc"
                secureTextEntry
                value={password}
                onChangeText={(t) => { setPassword(t); setError(''); }}
              />
            </View>

            <Text style={s.sectionLabel}>GRADE</Text>
            <View style={s.optionGrid}>
              {GRADES.map((g) => (
                <TouchableOpacity
                  key={g}
                  style={[s.optionBtn, selectedGrade === g && s.optionBtnActive]}
                  onPress={() => { setSelectedGrade(g); setError(''); }}
                >
                  <Text style={[s.optionText, selectedGrade === g && s.optionTextActive]}>{g}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={s.sectionLabel}>CLASS</Text>
            <View style={s.optionGrid}>
              {CLASSES.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[s.optionBtn, selectedClass === c && s.optionBtnActive]}
                  onPress={() => { setSelectedClass(c); setError(''); }}
                >
                  <Text style={[s.optionText, selectedClass === c && s.optionTextActive]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {className !== '' && (
              <View style={s.previewRow}>
                <Text style={s.previewLabel}>Class:</Text>
                <View style={s.previewBadge}>
                  <Text style={s.previewBadgeText}>{className}</Text>
                </View>
              </View>
            )}

            <Text style={s.sectionLabel}>GENDER</Text>
            <View style={s.optionGrid}>
              {GENDERS.map((g) => (
                <TouchableOpacity
                  key={g.id}
                  style={[s.optionBtn, gender === g.id && s.optionBtnActive]}
                  onPress={() => { setGender(g.id); setError(''); }}
                >
                  <Text style={[s.optionText, gender === g.id && s.optionTextActive]}>{g.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={s.sectionLabel}>TYPE</Text>
            <View style={s.optionGrid}>
              {TYPES.map((t) => (
                <TouchableOpacity
                  key={t.id}
                  style={[s.optionBtn, studentType === t.id && s.optionBtnActive]}
                  onPress={() => { setStudentType(t.id); setError(''); }}
                >
                  <Text style={[s.optionText, studentType === t.id && s.optionTextActive]}>{t.label}</Text>
                </TouchableOpacity>
              ))}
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
              <Text style={s.submitBtnText}>{loading ? 'Registering...' : 'Register Student'}</Text>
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
    optionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
    optionBtn: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: 10, borderWidth: 1, borderColor: colors.border, alignItems: 'center', backgroundColor: colors.inputBg, minWidth: 60 },
    optionBtnActive: { borderColor: colors.green, backgroundColor: colors.greenLight },
    optionText: { fontSize: 13, fontWeight: '500', color: colors.textPrimary },
    optionTextActive: { color: colors.greenDark, fontWeight: '600' },
    previewRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
    previewLabel: { fontSize: 12, color: colors.textSecondary },
    previewBadge: { backgroundColor: colors.green, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
    previewBadgeText: { fontSize: 12, fontWeight: '600', color: colors.white },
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
