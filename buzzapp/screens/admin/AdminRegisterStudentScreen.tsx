import { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { attendanceApi } from '../../src/services/api';
import { useTheme, ACCENT, SPACING, RADIUS, FONT, shadowStyle, BOTTOM_NAV_CLEARANCE } from '../../src/context/ThemeContext';
import { ScreenHeader, Card, FormInput, PasswordInput, PrimaryButton, Chip } from '../../src/components/UIComponents';

const GRADES = ['JHS 1', 'JHS 2', 'JHS 3', 'SHS 1', 'SHS 2', 'SHS 3'];
const CLASSES = ['A', 'B', 'C'];
const GENDERS = [
  { id: 'MALE', label: 'Male', icon: 'male-outline' as const },
  { id: 'FEMALE', label: 'Female', icon: 'female-outline' as const },
];
const TYPES = [
  { id: 'DAY', label: 'Day', icon: 'sunny-outline' as const },
  { id: 'BOARDING', label: 'Boarding', icon: 'home-outline' as const },
];

export default function AdminRegisterStudentScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<any>();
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
      style={[styles.root, { backgroundColor: colors.bgApp }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScreenHeader
        title="Register Student"
        subtitle="Add a new student to the system"
        leftIcon="arrow-back"
        onLeftPress={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {success ? (
          <View style={[styles.successCard, { backgroundColor: ACCENT.green.tint }]}>
            <View style={[styles.successIconWrap, { backgroundColor: ACCENT.green.color }]}>
              <Ionicons name="checkmark" size={28} color="#FFFFFF" />
            </View>
            <Text style={[styles.successTitle, { color: ACCENT.green.color }]}>Student Registered</Text>
            <Text style={[styles.successSub, { color: ACCENT.green.color }]}>{firstName} {lastName} added to {className}.</Text>
          </View>
        ) : (
          <Card style={styles.cardPad}>
            <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Student Info</Text>

            <FormInput
              label="First Name"
              value={firstName}
              onChangeText={(t) => { setFirstName(t); setError(''); }}
              placeholder="e.g. Kofi"
            />

            <FormInput
              label="Last Name"
              value={lastName}
              onChangeText={(t) => { setLastName(t); setError(''); }}
              placeholder="e.g. Mensah"
            />

            <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Login Credentials</Text>

            <FormInput
              label="Email"
              value={email}
              onChangeText={(t) => { setEmail(t); setError(''); }}
              placeholder="student@school.com"
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <PasswordInput
              label="Password"
              value={password}
              onChangeText={(t) => { setPassword(t); setError(''); }}
              placeholder="Min 6 characters"
            />

            <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Grade</Text>
            <View style={styles.optionGrid}>
              {GRADES.map((g) => (
                <Chip
                  key={g}
                  label={g}
                  active={selectedGrade === g}
                  onPress={() => { setSelectedGrade(g); setError(''); }}
                />
              ))}
            </View>

            <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Class</Text>
            <View style={styles.optionGrid}>
              {CLASSES.map((c) => (
                <Chip
                  key={c}
                  label={c}
                  active={selectedClass === c}
                  onPress={() => { setSelectedClass(c); setError(''); }}
                />
              ))}
            </View>

            {className !== '' && (
              <View style={styles.previewRow}>
                <Text style={[styles.previewLabel, { color: colors.textSecondary }]}>Assigned class:</Text>
                <View style={[styles.previewBadge, { backgroundColor: ACCENT.green.color }]}>
                  <Text style={styles.previewBadgeText}>{className}</Text>
                </View>
              </View>
            )}

            <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Gender</Text>
            <View style={styles.optionGrid}>
              {GENDERS.map((g) => (
                <Chip
                  key={g.id}
                  label={g.label}
                  icon={g.icon}
                  active={gender === g.id}
                  onPress={() => { setGender(g.id); setError(''); }}
                />
              ))}
            </View>

            <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Type</Text>
            <View style={styles.optionGrid}>
              {TYPES.map((t) => (
                <Chip
                  key={t.id}
                  label={t.label}
                  icon={t.icon}
                  active={studentType === t.id}
                  onPress={() => { setStudentType(t.id); setError(''); }}
                />
              ))}
            </View>

            {error !== '' && (
              <View style={[styles.errorBox, { backgroundColor: ACCENT.red.tint }]}>
                <Ionicons name="alert-circle-outline" size={16} color={ACCENT.red.color} />
                <Text style={[styles.errorText, { color: ACCENT.red.color }]}>{error}</Text>
              </View>
            )}

            <PrimaryButton
              title={loading ? 'Registering...' : 'Register Student'}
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
  optionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  previewLabel: { fontSize: FONT.sm },
  previewBadge: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.sm,
  },
  previewBadgeText: { fontSize: FONT.sm, fontWeight: '600', color: '#FFFFFF' },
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
