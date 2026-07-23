import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { attendanceApi } from '../../src/services/api';

const COLORS = {
  green: '#1D9E75', greenLight: '#E1F5EE', greenDark: '#0F6E56',
  dark: '#1a1a18',
  red: '#791F1F', redLight: '#FCEBEB',
  gray: '#F7F6F2', white: '#ffffff',
  textPrimary: '#1a1a18', textSecondary: '#5F5E5A',
  border: '#D8D5CC',
};

interface Student {
  id: number;
  firstName: string;
  lastName: string;
  className: string;
}

export default function AdminRegisterParentScreen() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudents, setSelectedStudents] = useState<number[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const allFilled = firstName && lastName && email && password;

  useEffect(() => {
    (async () => {
      try {
        const res = await attendanceApi.get('/api/admin/students');
        setStudents(res.data || []);
      } catch (e) {}
      setLoadingStudents(false);
    })();
  }, []);

  function toggleStudent(id: number) {
    setSelectedStudents(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  }

  async function handleSubmit() {
    if (!allFilled) return;
    setError('');
    setLoading(true);

    try {
      const parentRes = await attendanceApi.post('/api/admin/parent', {
        firstName, lastName, phone: phone || undefined, email, password,
      });

      for (const studentId of selectedStudents) {
        try {
          await attendanceApi.post('/api/admin/link', {
            studentId,
            parentId: parentRes.data.id,
          });
        } catch (linkErr) {}
      }

      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setFirstName('');
        setLastName('');
        setPhone('');
        setEmail('');
        setPassword('');
        setSelectedStudents([]);
      }, 2000);
    } catch (e: any) {
      let msg = 'Failed to register parent.';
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
        <Text style={styles.headerTitle}>Register Parent</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {success ? (
          <View style={styles.successCard}>
            <Text style={styles.successTitle}>Parent Registered</Text>
            <Text style={styles.successSub}>{firstName} {lastName} has been added.</Text>
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.sectionLabel}>PARENT INFO</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>First Name</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Ama"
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

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Phone (optional)</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 024 123 4567"
                placeholderTextColor="#ccc"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={(t) => { setPhone(t); setError(''); }}
              />
            </View>

            <Text style={styles.sectionLabel}>LOGIN CREDENTIALS</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email</Text>
              <TextInput
                style={styles.input}
                placeholder="parent@email.com"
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

            <Text style={styles.sectionLabel}>LINK TO STUDENTS (OPTIONAL)</Text>
            {loadingStudents ? (
              <ActivityIndicator size="small" color={COLORS.green} style={{ marginVertical: 10 }} />
            ) : students.length === 0 ? (
              <Text style={styles.emptyText}>No students registered yet. Add students first.</Text>
            ) : (
              <View style={styles.studentList}>
                {students.map(s => {
                  const active = selectedStudents.includes(s.id);
                  return (
                    <TouchableOpacity
                      key={s.id}
                      style={[styles.studentChip, active && styles.studentChipActive]}
                      onPress={() => toggleStudent(s.id)}
                    >
                      {active && <Text style={styles.checkIcon}>✓ </Text>}
                      <Text style={[styles.studentChipText, active && styles.studentChipTextActive]}>
                        {s.firstName} {s.lastName} ({s.className})
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
            {selectedStudents.length > 0 && (
              <Text style={styles.selectedCount}>{selectedStudents.length} student{selectedStudents.length > 1 ? 's' : ''} selected</Text>
            )}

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
              <Text style={styles.submitBtnText}>{loading ? 'Registering...' : 'Register Parent'}</Text>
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
  studentList: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  studentChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.gray },
  studentChipActive: { borderColor: COLORS.green, backgroundColor: COLORS.greenLight },
  studentChipText: { fontSize: 12, fontWeight: '500', color: COLORS.textPrimary },
  studentChipTextActive: { color: COLORS.greenDark, fontWeight: '600' },
  checkIcon: { fontSize: 12, fontWeight: '700', color: COLORS.greenDark },
  selectedCount: { fontSize: 11, color: COLORS.green, fontWeight: '600', marginBottom: 14 },
  emptyText: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 14 },
  errorBox: { backgroundColor: COLORS.redLight, borderRadius: 10, padding: 12, marginBottom: 14 },
  errorText: { fontSize: 12, color: COLORS.red, fontWeight: '500' },
  submitBtn: { backgroundColor: COLORS.green, borderRadius: 6, padding: 16, alignItems: 'center', marginTop: 6 },
  submitBtnDisabled: { backgroundColor: '#ccc' },
  submitBtnText: { fontSize: 15, fontWeight: '700', color: COLORS.white },
  successCard: { backgroundColor: COLORS.greenLight, borderRadius: 16, padding: 24, alignItems: 'center', marginTop: 20 },
  successTitle: { fontSize: 18, fontWeight: '700', color: COLORS.greenDark, marginBottom: 8 },
  successSub: { fontSize: 13, color: COLORS.greenDark, textAlign: 'center' },
});
