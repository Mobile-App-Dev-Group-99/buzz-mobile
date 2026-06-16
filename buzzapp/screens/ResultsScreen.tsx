import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';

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

const SUBJECTS = [
  { name: 'Mathematics', score: 78, color: COLORS.green },
  { name: 'English', score: 82, color: COLORS.green },
  { name: 'Science', score: 91, color: COLORS.green },
  { name: 'History', score: 74, color: COLORS.green },
  { name: 'French', score: 68, color: COLORS.amber },
  { name: 'Economics', score: 94, color: COLORS.green },
];

const TERMS = ['Term 1', 'Term 2', 'Term 3'];

function getLetterGrade(score: number) {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B+';
  if (score >= 70) return 'B';
  if (score >= 60) return 'C';
  return 'D';
}

function getScoreColor(score: number) {
  if (score >= 80) return COLORS.green;
  if (score >= 60) return COLORS.amber;
  return COLORS.red;
}

export default function ResultsScreen() {
  const average = Math.round(SUBJECTS.reduce((a, b) => a + b.score, 0) / SUBJECTS.length * 10) / 10;

  return (
    <View style={styles.root}>

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.headerTitle}>Kofi's Results</Text>
          <Text style={styles.headerSub}>SHS 2B</Text>
        </View>

        {/* Term selector */}
        <View style={styles.termRow}>
          {TERMS.map((term) => (
            <TouchableOpacity
              key={term}
              style={[styles.termTab, term === 'Term 2' && styles.termTabActive]}
            >
              <Text style={[styles.termTabText, term === 'Term 2' && styles.termTabActiveText]}>
                {term}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Summary boxes */}
        <View style={styles.summaryRow}>
          <View style={[styles.summaryBox, styles.summaryBoxMain]}>
            <Text style={styles.summaryValMain}>{average}%</Text>
            <Text style={styles.summaryLabelMain}>Overall average</Text>
          </View>
          <View style={styles.summaryBox}>
            <Text style={styles.summaryVal}>#2</Text>
            <Text style={styles.summaryLabel}>Class position</Text>
          </View>
          <View style={styles.summaryBox}>
            <Text style={styles.summaryVal}>B+</Text>
            <Text style={styles.summaryLabel}>Grade</Text>
          </View>
        </View>
      </View>

      {/* Body */}
      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>

        {/* Subject list */}
        <View style={styles.subjectCard}>
          {SUBJECTS.map((subject, index) => (
            <View
              key={subject.name}
              style={[
                styles.subjectRow,
                index < SUBJECTS.length - 1 && styles.subjectRowBorder,
              ]}
            >
              <Text style={styles.subjectName}>{subject.name}</Text>
              <View style={styles.barWrap}>
                <View style={[styles.barFill, { width: `${subject.score}%`, backgroundColor: subject.color }]} />
              </View>
              <Text style={[styles.subjectScore, { color: getScoreColor(subject.score) }]}>
                {subject.score}
              </Text>
              <Text style={styles.subjectGrade}>{getLetterGrade(subject.score)}</Text>
            </View>
          ))}
        </View>

        {/* Teacher remark */}
        <View style={styles.remarkCard}>
          <Text style={styles.remarkTitle}>Teacher's Remark</Text>
          <Text style={styles.remarkText}>
            "Kofi is doing excellently. His performance in Science and Economics is outstanding. Keep up the great work and focus a little more on French vocabulary."
          </Text>
          <Text style={styles.remarkTeacher}>— Mr. Boateng, Form Master</Text>
        </View>

        {/* Alert card */}
        <View style={styles.alertCard}>
          <Text style={styles.alertIcon}>⚠️</Text>
          <View style={styles.alertBody}>
            <Text style={styles.alertTitle}>French needs attention</Text>
            <Text style={styles.alertSub}>Score of 68% is below the 70% target. Consider extra tuition.</Text>
          </View>
        </View>

        {/* Download button */}
        <TouchableOpacity style={styles.downloadBtn}>
          <Text style={styles.downloadIcon}>📄</Text>
          <Text style={styles.downloadText}>Download Result Card PDF</Text>
        </TouchableOpacity>

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.gray },

  // Header
  header: { backgroundColor: COLORS.dark, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: COLORS.white },
  headerSub: { fontSize: 12, color: '#666' },

  // Term selector
  termRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  termTab: { paddingVertical: 5, paddingHorizontal: 14, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.08)' },
  termTabActive: { backgroundColor: COLORS.green },
  termTabText: { fontSize: 12, color: '#aaa', fontWeight: '500' },
  termTabActiveText: { fontSize: 12, color: COLORS.white, fontWeight: '600' },

  // Summary
  summaryRow: { flexDirection: 'row', gap: 8 },
  summaryBox: { flex: 1, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 10, padding: 10, alignItems: 'center' },
  summaryBoxMain: { flex: 2, backgroundColor: COLORS.green },
  summaryValMain: { fontSize: 28, fontWeight: '700', color: COLORS.white },
  summaryLabelMain: { fontSize: 11, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  summaryVal: { fontSize: 22, fontWeight: '700', color: COLORS.white },
  summaryLabel: { fontSize: 10, color: '#888', marginTop: 2, textAlign: 'center' },

  // Body
  body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },

  // Subjects
  subjectCard: { backgroundColor: COLORS.white, borderRadius: 14, borderWidth: 0.5, borderColor: '#E0DDD5', marginBottom: 12, overflow: 'hidden' },
  subjectRow: { flexDirection: 'row', alignItems: 'center', padding: 12, gap: 10 },
  subjectRowBorder: { borderBottomWidth: 0.5, borderBottomColor: '#F7F6F2' },
  subjectName: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary, width: 90 },
  barWrap: { flex: 1, height: 5, backgroundColor: '#F1EFE8', borderRadius: 20, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 20 },
  subjectScore: { fontSize: 13, fontWeight: '700', width: 30, textAlign: 'right' },
  subjectGrade: { fontSize: 11, color: COLORS.textSecondary, width: 24, textAlign: 'right' },

  // Remark
  remarkCard: { backgroundColor: COLORS.greenLight, borderRadius: 14, padding: 14, marginBottom: 12 },
  remarkTitle: { fontSize: 11, fontWeight: '700', color: COLORS.greenDark, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
  remarkText: { fontSize: 12, color: '#085041', lineHeight: 20, fontStyle: 'italic' },
  remarkTeacher: { fontSize: 11, color: COLORS.greenDark, marginTop: 8, fontWeight: '600' },

  // Alert
  alertCard: { backgroundColor: COLORS.amberLight, borderRadius: 14, padding: 14, marginBottom: 12, flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  alertIcon: { fontSize: 20 },
  alertBody: { flex: 1 },
  alertTitle: { fontSize: 13, fontWeight: '600', color: '#633806', marginBottom: 3 },
  alertSub: { fontSize: 11, color: '#854F0B', lineHeight: 18 },

  // Download
  downloadBtn: { backgroundColor: COLORS.dark, borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  downloadIcon: { fontSize: 18 },
  downloadText: { fontSize: 13, fontWeight: '600', color: COLORS.white },
});