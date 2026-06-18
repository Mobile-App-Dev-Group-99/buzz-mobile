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

const CLASSES = ['JHS 1A', 'JHS 1B', 'JHS 2A', 'JHS 2B', 'JHS 3A', 'JHS 3B', 'SHS 1A', 'SHS 1B', 'SHS 2A', 'SHS 2B', 'SHS 3A', 'SHS 3B', 'SHS 3C'];
const LEVELS = ['JHS', 'SHS Day', 'SHS Boarding'];

export default function AdminRegisterStudentScreen() {
  const [fullName, setFullName] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [parentName, setParentName] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [showClassPicker, setShowClassPicker] = useState(false);

  function handleSubmit() {
    if (!fullName || !selectedClass || !selectedLevel || !parentPhone) return;
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFullName('');
      setSelectedClass('');
      setSelectedLevel('');
      setParentPhone('');
      setParentName('');
    }, 2500);
  }

  const isValid = fullName && selectedClass && selectedLevel && parentPhone;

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
        <Text style={styles.title}>Register Student</Text>
        <Text style={styles.subtitle}>Add a new student to Prempeh Academy</Text>
      </View>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>

        {submitted ? (
          <View style={styles.successCard}>
            <Text style={styles.successIcon}>✅</Text>
            <Text style={styles.successTitle}>Student Registered!</Text>
            <Text style={styles.successSub}>
              {fullName || 'Student'} has been added to the system. They can now enroll their fingerprint at the gate terminal.
            </Text>
          </View>
        ) : (
          <View>

            {/* Info */}
            <View style={styles.infoCard}>
              <Text style={styles.infoIcon}>ℹ️</Text>
              <Text style={styles.infoText}>
                Fill in the student details below. After registration, the student must enroll their fingerprint at the gate terminal to activate biometric scanning.
              </Text>
            </View>

            {/* Student details */}
            <Text style={styles.sectionLabel}>STUDENT DETAILS</Text>
            <View style={styles.formCard}>

              {/* Full name */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Full Name *</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="e.g. Kofi Mensah"
                  placeholderTextColor="#ccc"
                  value={fullName}
                  onChangeText={setFullName}
                />
              </View>
              <View style={styles.formDivider} />

              {/* Class */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Class *</Text>
                <TouchableOpacity
                  style={styles.formSelect}
                  onPress={() => setShowClassPicker(!showClassPicker)}
                >
                  <Text style={[styles.formSelectText, !selectedClass && { color: '#ccc' }]}>
                    {selectedClass || 'Select class...'}
                  </Text>
                  <Text style={styles.formSelectArrow}>›</Text>
                </TouchableOpacity>
                {showClassPicker && (
                  <View style={styles.picker}>
                    {CLASSES.map(cls => (
                      <TouchableOpacity
                        key={cls}
                        style={[styles.pickerItem, selectedClass === cls && styles.pickerItemActive]}
                        onPress={() => { setSelectedClass(cls); setShowClassPicker(false); }}
                      >
                        <Text style={[styles.pickerItemText, selectedClass === cls && styles.pickerItemTextActive]}>
                          {cls}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>
              <View style={styles.formDivider} />

              {/* Level */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Student Type *</Text>
                <View style={styles.levelRow}>
                  {LEVELS.map(level => (
                    <TouchableOpacity
                      key={level}
                      style={[styles.levelBtn, selectedLevel === level && styles.levelBtnActive]}
                      onPress={() => setSelectedLevel(level)}
                    >
                      <Text style={[styles.levelBtnText, selectedLevel === level && styles.levelBtnTextActive]}>
                        {level}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>

            {/* Parent details */}
            <Text style={styles.sectionLabel}>PARENT / GUARDIAN DETAILS</Text>
            <View style={styles.formCard}>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Parent Full Name</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="e.g. Mrs. Abena Mensah"
                  placeholderTextColor="#ccc"
                  value={parentName}
                  onChangeText={setParentName}
                />
              </View>
              <View style={styles.formDivider} />
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Parent Phone Number *</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="e.g. +233 244 123 456"
                  placeholderTextColor="#ccc"
                  keyboardType="phone-pad"
                  value={parentPhone}
                  onChangeText={setParentPhone}
                />
              </View>
            </View>

            {/* Biometric note */}
            <View style={styles.biometricCard}>
              <Text style={styles.biometricIcon}>👆</Text>
              <View style={styles.biometricBody}>
                <Text style={styles.biometricTitle}>Fingerprint Enrollment</Text>
                <Text style={styles.biometricSub}>
                  After registration, take the student to the gate terminal to enroll their fingerprint. This activates their biometric scanning.
                </Text>
              </View>
            </View>

            {/* Submit */}
            <TouchableOpacity
              style={[styles.submitBtn, !isValid && styles.submitBtnDisabled]}
              onPress={handleSubmit}
              disabled={!isValid}
            >
              <Text style={styles.submitBtnText}>Register Student</Text>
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
  formSelect: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 0.5, borderBottomColor: '#E0DDD5', paddingBottom: 8 },
  formSelectText: { fontSize: 14, color: COLORS.textPrimary },
  formSelectArrow: { fontSize: 18, color: '#ccc' },
  picker: { marginTop: 8, borderRadius: 10, borderWidth: 0.5, borderColor: '#E0DDD5', overflow: 'hidden' },
  pickerItem: { padding: 10, borderBottomWidth: 0.5, borderBottomColor: '#F0EDE5' },
  pickerItemActive: { backgroundColor: COLORS.greenLight },
  pickerItemText: { fontSize: 13, color: COLORS.textPrimary },
  pickerItemTextActive: { color: COLORS.greenDark, fontWeight: '600' },
  levelRow: { flexDirection: 'row', gap: 8 },
  levelBtn: { flex: 1, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: '#E0DDD5', alignItems: 'center' },
  levelBtnActive: { backgroundColor: COLORS.green, borderColor: COLORS.green },
  levelBtnText: { fontSize: 12, fontWeight: '500', color: COLORS.textSecondary },
  levelBtnTextActive: { color: COLORS.white, fontWeight: '600' },
  biometricCard: { flexDirection: 'row', gap: 12, backgroundColor: COLORS.greenLight, borderRadius: 14, padding: 14, marginBottom: 16, alignItems: 'flex-start' },
  biometricIcon: { fontSize: 24 },
  biometricBody: { flex: 1 },
  biometricTitle: { fontSize: 13, fontWeight: '600', color: COLORS.greenDark, marginBottom: 4 },
  biometricSub: { fontSize: 12, color: COLORS.greenDark, lineHeight: 18 },
  submitBtn: { backgroundColor: COLORS.green, borderRadius: 14, padding: 16, alignItems: 'center', marginBottom: 8 },
  submitBtnDisabled: { backgroundColor: '#ccc' },
  submitBtnText: { fontSize: 15, fontWeight: '700', color: COLORS.white },
  requiredNote: { fontSize: 11, color: '#bbb', textAlign: 'center', marginBottom: 8 },
  successCard: { backgroundColor: COLORS.greenLight, borderRadius: 16, padding: 24, alignItems: 'center', marginTop: 20 },
  successIcon: { fontSize: 48, marginBottom: 12 },
  successTitle: { fontSize: 18, fontWeight: '700', color: COLORS.greenDark, marginBottom: 8 },
  successSub: { fontSize: 13, color: COLORS.greenDark, textAlign: 'center', lineHeight: 20 },
});