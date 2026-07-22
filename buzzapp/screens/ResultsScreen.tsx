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
  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.headerTitle}>Results</Text>
          <Text style={styles.headerSub}>Parent View</Text>
        </View>
      </View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 }}>
        <Text style={{ fontSize: 48, marginBottom: 16 }}>📋</Text>
        <Text style={{ fontSize: 18, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 8, textAlign: 'center' }}>
          Coming Soon
        </Text>
        <Text style={{ fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20 }}>
          Student results will be available here once the results API is integrated. Check back soon!
        </Text>
      </View>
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