import { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput } from 'react-native';

const COLORS = {
  green: '#1D9E75',
  greenLight: '#E1F5EE',
  greenDark: '#0F6E56',
  dark: '#1a1a18',
  amber: '#BA7517',
  amberLight: '#FAEEDA',
  red: '#A32D2D',
  redLight: '#FCEBEB',
  gray: '#F7F6F2',
  white: '#ffffff',
  textPrimary: '#1a1a18',
  textSecondary: '#888888',
};

const MOCK_STUDENTS = [
  { id: '1', name: 'Kofi Mensah', code: 'BZ-2041', class: 'SHS 2B' },
  { id: '2', name: 'Ama Boateng', code: 'BZ-1823', class: 'JHS 3A' },
  { id: '3', name: 'Ekow Osei', code: 'BZ-2187', class: 'SHS 1A' },
  { id: '4', name: 'Akua Asante', code: 'BZ-2099', class: 'SHS 3C' },
  { id: '5', name: 'Yaw Darko', code: 'BZ-2201', class: 'JHS 2B' },
];

export default function AdminRegisterParentScreen() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);

  function toggleStudent(id: string) {
    setSelectedStudents(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  }

  function handleSubmit() {
    if (!fullName || !phone || selectedStudents.length === 0) return;
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFullName('');
      setEmail('');
      setPhone('');
      setSelectedStudents([]);
    }, 2500);
  }

  const isValid = fullName && phone && selectedStudents.length > 0;

  return (
    <View style={styles.root}>

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.logoRow}>
            <View style={styles.logoMark}>
              <Text style={styles.logoIcon}>👆</Text>
            </View>
            <Text style={styles.logoText}>BuzzApp</Text>
          </View>
        </View>
        <Text style={styles.title}>Register Parent</Text>
        <Text style={styles.subtitle}>Add a new parent and link to their child</Text>
      </View>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>

        {submitted ? (
          <View style={styles.successCard}>
            <Text style={styles.successIcon}>✅</Text>
            <Text style={styles.successTitle}>Parent Registered!</Text>
            <Text style={styles.successSub}>
              {fullName} has been added and linked to {selectedStudents.length} student(s). They can now log in to the BuzzApp Parent app.
            </Text>
          </View>
        ) : (
          <View>

            {/* Info */}
            <View style={styles.infoCard}>
              <Text style={styles.infoIcon}>ℹ️</Text>
              <Text style={styles.infoText}>
                Register the parent and link them to their child(ren). They will receive push notifications when their child arrives, departs or is absent.
              </Text>
            </View>

            {/* Parent details */}
            <Text style={styles.sectionLabel}>PARENT DETAILS</Text>
            <View style={styles.formCard}>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Full Name *</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="e.g. Mrs. Abena Mensah"
                  placeholderTextColor="#ccc"
                  value={fullName}
                  onChangeText={setFullName}
                />
              </View>
              <View style={styles.formDivider} />
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Phone Number *</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="e.g. +233 244 123 456"
                  placeholderTextColor="#ccc"
                  keyboardType="phone-pad"
                  value={phone}
                  onChangeText={setPhone}
                />
              </View>
              <View style={styles.formDivider} />
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Email Address</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="e.g. abena@gmail.com"
                  placeholderTextColor="#ccc"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={setEmail}
                />
              </View>
            </View>

            {/* Link to students */}
            <Text style={styles.sectionLabel}>LINK TO CHILD(REN) *</Text>
            <View style={styles.formCard}>
              {MOCK_STUDENTS.map((student, index) => (
                <View key={student.id}>
                  <TouchableOpacity
                    style={styles.studentRow}
                    onPress={() => toggleStudent(student.id)}
                  >
                    <View style={styles.studentAvatar}>
                      <Text style={styles.studentAvatarText}>
                        {student.name.split(' ').map(n => n[0]).join('')}
                      </Text>
                    </View>
                    <View style={styles.studentInfo}>
                      <Text style={styles.studentName}>{student.name}</Text>
                      <Text style={styles.studentMeta}>{student.code} · {student.class}</Text>
                    </View>
                    <View style={[
                      styles.checkbox,
                      selectedStudents.includes(student.id) && styles.checkboxActive,
                    ]}>
                      {selectedStudents.includes(student.id) && (
                        <Text style={styles.checkboxTick}>✓</Text>
                      )}
                    </View>
                  </TouchableOpacity>
                  {index < MOCK_STUDENTS.length - 1 && <View style={styles.formDivider} />}
                </View>
              ))}
            </View>

            {/* Selected count */}
            {selectedStudents.length > 0 && (
              <View style={styles.selectedCard}>
                <Text style={styles.selectedText}>
                  ✓ {selectedStudents.length} child(ren) selected — parent will receive notifications for all of them
                </Text>
              </View>
            )}

            {/* App access note */}
            <View style={styles.appCard}>
              <Text style={styles.appIcon}>📱</Text>
              <View style={styles.appBody}>
                <Text style={styles.appTitle}>Parent App Access</Text>
                <Text style={styles.appSub}>
                  The parent will receive an SMS with their login credentials to access the BuzzApp Parent mobile app.
                </Text>
              </View>
            </View>

            {/* Submit */}
            <TouchableOpacity
              style={[styles.submitBtn, !isValid && styles.submitBtnDisabled]}
              onPress={handleSubmit}
              disabled={!isValid}
            >
              <Text style={styles.submitBtnText}>Register Parent</Text>
            </TouchableOpacity>

            <Text style={styles.requiredNote}>* Required fields</Text>
          </View>
        )}

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.gray },
  header: { backgroundColor: COLORS.dark, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoMark: { width: 28, height: 28, borderRadius: 8, backgroundColor: COLORS.green, alignItems: 'center', justifyContent: 'center' },
  logoIcon: { fontSize: 14 },
  logoText: { fontSize: 16, fontWeight: '600', color: COLORS.white },
  title: { fontSize: 20, fontWeight: '700', color: COLORS.white, marginBottom: 2 },
  subtitle: { fontSize: 12, color: '#666' },
  body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },
  sectionLabel: { fontSize: 10, fontWeight: '700', color: '#bbb', letterSpacing: 0.6, marginBottom: 8, marginLeft: 4 },
  infoCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: '#E6F1FB', borderRadius: 12, padding: 12, marginBottom: 16 },
  infoIcon: { fontSize: 16 },
  infoText: { flex: 1, fontSize: 12, color: '#185FA5', lineHeight: 18 },
  formCard: { backgroundColor: COLORS.white, borderRadius: 14, borderWidth: 0.5, borderColor: '#E0DDD5', marginBottom: 16, overflow: 'hidden' },
  formGroup: { padding: 14 },
  formLabel: { fontSize: 10, fontWeight: '700', color: COLORS.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 },
  formInput: { fontSize: 14, color: COLORS.textPrimary, borderBottomWidth: 0.5, borderBottomColor: '#E0DDD5', paddingBottom: 8 },
  formDivider: { height: 0.5, backgroundColor: '#F0EDE5' },
  studentRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  studentAvatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: COLORS.greenLight, alignItems: 'center', justifyContent: 'center' },
  studentAvatarText: { fontSize: 12, fontWeight: '700', color: COLORS.greenDark },
  studentInfo: { flex: 1 },
  studentName: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
  studentMeta: { fontSize: 11, color: COLORS.textSecondary, marginTop: 1 },
  checkbox: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: '#E0DDD5', alignItems: 'center', justifyContent: 'center' },
  checkboxActive: { backgroundColor: COLORS.green, borderColor: COLORS.green },
  checkboxTick: { fontSize: 12, color: COLORS.white, fontWeight: '700' },
  selectedCard: { backgroundColor: COLORS.greenLight, borderRadius: 12, padding: 12, marginBottom: 16 },
  selectedText: { fontSize: 12, color: COLORS.greenDark, fontWeight: '500' },
  appCard: { flexDirection: 'row', gap: 12, backgroundColor: COLORS.amberLight, borderRadius: 14, padding: 14, marginBottom: 16, alignItems: 'flex-start' },
  appIcon: { fontSize: 24 },
  appBody: { flex: 1 },
  appTitle: { fontSize: 13, fontWeight: '600', color: '#633806', marginBottom: 4 },
  appSub: { fontSize: 12, color: '#854F0B', lineHeight: 18 },
  submitBtn: { backgroundColor: COLORS.green, borderRadius: 14, padding: 16, alignItems: 'center', marginBottom: 8 },
  submitBtnDisabled: { backgroundColor: '#ccc' },
  submitBtnText: { fontSize: 15, fontWeight: '700', color: COLORS.white },
  requiredNote: { fontSize: 11, color: '#bbb', textAlign: 'center', marginBottom: 8 },
  successCard: { backgroundColor: COLORS.greenLight, borderRadius: 16, padding: 24, alignItems: 'center', marginTop: 20 },
  successIcon: { fontSize: 48, marginBottom: 12 },
  successTitle: { fontSize: 18, fontWeight: '700', color: COLORS.greenDark, marginBottom: 8 },
  successSub: { fontSize: 13, color: COLORS.greenDark, textAlign: 'center', lineHeight: 20 },
});