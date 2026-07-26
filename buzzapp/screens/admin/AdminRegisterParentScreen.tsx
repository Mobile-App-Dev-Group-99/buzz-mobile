import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { attendanceApi } from '../../src/services/api';
import { useTheme } from '../../src/context/ThemeContext';

interface Student {
  id: number;
  firstName: string;
  lastName: string;
  className: string;
}

export default function AdminRegisterParentScreen() {
  const { colors } = useTheme();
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
        const list = Array.isArray(res.data) ? res.data : (res.data?.content || []);
        setStudents(list);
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

  const s = styles(colors);

  return (
    <KeyboardAvoidingView
      style={s.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={s.header}>
        <Text style={s.headerTitle}>Register Parent</Text>
      </View>

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        {success ? (
          <View style={s.successCard}>
            <Text style={s.successTitle}>Parent Registered</Text>
            <Text style={s.successSub}>{firstName} {lastName} has been added.</Text>
          </View>
        ) : (
          <View style={s.card}>
            <Text style={s.sectionLabel}>PARENT INFO</Text>

            <View style={s.inputGroup}>
              <Text style={s.inputLabel}>First Name</Text>
              <TextInput
                style={s.input}
                placeholder="e.g. Ama"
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

            <View style={s.inputGroup}>
              <Text style={s.inputLabel}>Phone (optional)</Text>
              <TextInput
                style={s.input}
                placeholder="e.g. 024 123 4567"
                placeholderTextColor="#ccc"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={(t) => { setPhone(t); setError(''); }}
              />
            </View>

            <Text style={s.sectionLabel}>LOGIN CREDENTIALS</Text>

            <View style={s.inputGroup}>
              <Text style={s.inputLabel}>Email</Text>
              <TextInput
                style={s.input}
                placeholder="parent@email.com"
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

            <Text style={s.sectionLabel}>LINK TO STUDENTS (OPTIONAL)</Text>
            {loadingStudents ? (
              <ActivityIndicator size="small" color={colors.green} style={{ marginVertical: 10 }} />
            ) : students.length === 0 ? (
              <Text style={s.emptyText}>No students registered yet. Add students first.</Text>
            ) : (
              <View style={s.studentList}>
                {students.map(st => {
                  const active = selectedStudents.includes(st.id);
                  return (
                    <TouchableOpacity
                      key={st.id}
                      style={[s.studentChip, active && s.studentChipActive]}
                      onPress={() => toggleStudent(st.id)}
                    >
                      {active && <Text style={s.checkIcon}>✓ </Text>}
                      <Text style={[s.studentChipText, active && s.studentChipTextActive]}>
                        {st.firstName} {st.lastName} ({st.className})
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
            {selectedStudents.length > 0 && (
              <Text style={s.selectedCount}>{selectedStudents.length} student{selectedStudents.length > 1 ? 's' : ''} selected</Text>
            )}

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
              <Text style={s.submitBtnText}>{loading ? 'Registering...' : 'Register Parent'}</Text>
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
    studentList: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
    studentChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.inputBg },
    studentChipActive: { borderColor: colors.green, backgroundColor: colors.greenLight },
    studentChipText: { fontSize: 12, fontWeight: '500', color: colors.textPrimary },
    studentChipTextActive: { color: colors.greenDark, fontWeight: '600' },
    checkIcon: { fontSize: 12, fontWeight: '700', color: colors.greenDark },
    selectedCount: { fontSize: 11, color: colors.green, fontWeight: '600', marginBottom: 14 },
    emptyText: { fontSize: 12, color: colors.textSecondary, marginBottom: 14 },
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
