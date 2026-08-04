import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ActivityIndicator, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { attendanceApi } from '../../src/services/api';
import { useTheme, SPACING, RADIUS, FONT, CATEGORY, BOTTOM_NAV_CLEARANCE } from '../../src/context/ThemeContext';
import { TabBarAwareScrollView } from '../../src/components/TabBarAwareScrollView';
import { ScreenHeader, GlassCard, FormInput, PasswordInput, PrimaryButton, Chip, AuroraBackground, AnimatedIcon, CategoryBadge } from '../../src/components/UIComponents';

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

      const failedLinks: number[] = [];
      for (const studentId of selectedStudents) {
        try {
          await attendanceApi.post('/api/admin/link', {
            studentId,
            parentId: parentRes.data.id,
          });
        } catch (linkErr) {
          failedLinks.push(studentId);
        }
      }

      setSuccess(true);
      if (failedLinks.length > 0) {
        const names = failedLinks.map(id => students.find(s => s.id === id)).filter(Boolean).map(s => `${s!.firstName} ${s!.lastName}`);
        Alert.alert('Partial Success', `Parent registered, but linking failed for: ${names.join(', ')}`);
      }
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
      <AuroraBackground />
      <ScreenHeader
        title="Register Parent"
        subtitle="Add a parent and link to students"
        leftIcon="arrow-back"
        onLeftPress={() => navigation.goBack()}
      />

      <TabBarAwareScrollView contentContainerStyle={styles.scroll}>
        {success ? (
          <GlassCard style={styles.successCard}>
            <AnimatedIcon
              iconName="checkmark-circle-outline"
              category="positive"
              containerSize={56}
              containerRadius={28}
              size={28}
            />
            <Text style={[styles.successTitle, { color: CATEGORY.positive.icon }]}>Parent Registered</Text>
            <Text style={[styles.successSub, { color: colors.textSecondary }]}>{firstName} {lastName} has been added.</Text>
          </GlassCard>
        ) : (
          <GlassCard style={styles.cardPad}>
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
                <CategoryBadge
                  category="positive"
                  label={`${selectedStudents.length} student${selectedStudents.length > 1 ? 's' : ''} selected`}
                  size="sm"
                  showPulse={false}
                />
              </View>
            )}

            {error !== '' && (
              <View style={[styles.errorBox, { backgroundColor: CATEGORY.negative.tintBg }]}>
                <Text style={[styles.errorText, { color: CATEGORY.negative.icon }]}>{error}</Text>
              </View>
            )}

            <PrimaryButton
              title={loading ? 'Registering...' : 'Register Parent'}
              onPress={handleSubmit}
              disabled={!allFilled || loading}
              loading={loading}
              icon="person-add-outline"
            />
          </GlassCard>
        )}
      </TabBarAwareScrollView>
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
    padding: SPACING.xxxl,
    alignItems: 'center',
    marginTop: SPACING.xxxl,
  },
  successTitle: { fontSize: FONT.xl, fontWeight: '700', marginTop: SPACING.lg, marginBottom: SPACING.sm },
  successSub: { fontSize: FONT.sm, textAlign: 'center' },
});
