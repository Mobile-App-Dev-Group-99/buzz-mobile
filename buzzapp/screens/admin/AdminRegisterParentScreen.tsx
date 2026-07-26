import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { attendanceApi } from '../../src/services/api';
import { useTheme, ACCENT, SPACING, RADIUS, FONT, shadowStyle, BOTTOM_NAV_CLEARANCE } from '../../src/context/ThemeContext';
import { ScreenHeader, Card, FormInput, PasswordInput, PrimaryButton, Chip } from '../../src/components/UIComponents';

interface Student {
  id: number;
  firstName: string;
  lastName: string;
  className: string;
}

export default function AdminRegisterParentScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<any>();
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

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.bgApp }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScreenHeader
        title="Register Parent"
        subtitle="Add a parent and link to students"
        leftIcon="arrow-back"
        onLeftPress={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {success ? (
          <View style={[styles.successCard, { backgroundColor: ACCENT.green.tint }]}>
            <View style={[styles.successIconWrap, { backgroundColor: ACCENT.green.color }]}>
              <Ionicons name="checkmark" size={28} color="#FFFFFF" />
            </View>
            <Text style={[styles.successTitle, { color: ACCENT.green.color }]}>Parent Registered</Text>
            <Text style={[styles.successSub, { color: ACCENT.green.color }]}>{firstName} {lastName} has been added.</Text>
          </View>
        ) : (
          <Card style={styles.cardPad}>
            <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Parent Info</Text>

            <FormInput
              label="First Name"
              value={firstName}
              onChangeText={(t) => { setFirstName(t); setError(''); }}
              placeholder="e.g. Ama"
            />

            <FormInput
              label="Last Name"
              value={lastName}
              onChangeText={(t) => { setLastName(t); setError(''); }}
              placeholder="e.g. Mensah"
            />

            <FormInput
              label="Phone (optional)"
              value={phone}
              onChangeText={(t) => { setPhone(t); setError(''); }}
              placeholder="e.g. 024 123 4567"
              keyboardType="phone-pad"
            />

            <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Login Credentials</Text>

            <FormInput
              label="Email"
              value={email}
              onChangeText={(t) => { setEmail(t); setError(''); }}
              placeholder="parent@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <PasswordInput
              label="Password"
              value={password}
              onChangeText={(t) => { setPassword(t); setError(''); }}
              placeholder="Min 6 characters"
            />

            <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Link to Students (Optional)</Text>
            {loadingStudents ? (
              <ActivityIndicator size="small" color={colors.green} style={{ marginVertical: SPACING.lg }} />
            ) : students.length === 0 ? (
              <View style={[styles.emptyBox, { backgroundColor: colors.bgInput }]}>
                <Ionicons name="people-outline" size={24} color={colors.textMuted} />
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No students registered yet</Text>
              </View>
            ) : (
              <View style={styles.chipGrid}>
                {students.map(st => {
                  const active = selectedStudents.includes(st.id);
                  return (
                    <Chip
                      key={st.id}
                      label={`${st.firstName} ${st.lastName} (${st.className})`}
                      active={active}
                      onPress={() => toggleStudent(st.id)}
                      icon={active ? 'checkmark-circle' : undefined}
                    />
                  );
                })}
              </View>
            )}

            {selectedStudents.length > 0 && (
              <View style={styles.selectedRow}>
                <Ionicons name="checkmark-circle" size={14} color={ACCENT.green.color} />
                <Text style={[styles.selectedCount, { color: ACCENT.green.color }]}>
                  {selectedStudents.length} student{selectedStudents.length > 1 ? 's' : ''} selected
                </Text>
              </View>
            )}

            {error !== '' && (
              <View style={[styles.errorBox, { backgroundColor: ACCENT.red.tint }]}>
                <Ionicons name="alert-circle-outline" size={16} color={ACCENT.red.color} />
                <Text style={[styles.errorText, { color: ACCENT.red.color }]}>{error}</Text>
              </View>
            )}

            <PrimaryButton
              title={loading ? 'Registering...' : 'Register Parent'}
              onPress={handleSubmit}
              disabled={!allFilled || loading}
              loading={loading}
              icon="person-add-outline"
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
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  selectedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginBottom: SPACING.lg,
  },
  selectedCount: { fontSize: FONT.sm, fontWeight: '600' },
  emptyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    borderRadius: RADIUS.md,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  emptyText: { fontSize: FONT.sm },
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
