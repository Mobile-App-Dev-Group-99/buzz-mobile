import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const COLORS = {
  green: '#1D9E75', greenLight: '#E1F5EE', greenDark: '#0F6E56',
  dark: '#1a1a18', amber: '#854F0B', amberLight: '#FAEEDA',
  red: '#791F1F', redLight: '#FCEBEB', blue: '#0C447C', blueLight: '#E6F1FB',
  gray: '#F7F6F2', white: '#ffffff',
  textPrimary: '#1a1a18', textSecondary: '#5F5E5A',
  border: '#D8D5CC',
};

const ACTIONS = [
  { id: 'student', title: 'Register Student', sub: 'Add a new student to the system', icon: '+', color: COLORS.green, bg: COLORS.greenLight },
  { id: 'parent', title: 'Register Parent', sub: 'Add a parent and link to students', icon: '+', color: COLORS.blue, bg: COLORS.blueLight },
  { id: 'teacher', title: 'Register Teacher', sub: 'Add a teacher account', icon: '+', color: COLORS.amber, bg: COLORS.amberLight },
  { id: 'assign', title: 'Assign Class', sub: 'Map a teacher to a class', icon: '→', color: '#6B4FA0', bg: '#F0EBF8' },
];

const SCREEN_MAP: Record<string, string> = {
  student: 'RegisterStudent',
  parent: 'RegisterParent',
  teacher: 'RegisterTeacher',
  assign: 'AssignClass',
};

export default function AdminActionsScreen() {
  const navigation = useNavigation<any>();

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Actions</Text>
        <Text style={styles.headerSub}>Quick actions</Text>
      </View>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionLabel}>MANAGE</Text>
        <View style={styles.grid}>
          {ACTIONS.map(action => (
            <TouchableOpacity
              key={action.id}
              style={styles.actionCard}
              activeOpacity={0.7}
              onPress={() => navigation.navigate(SCREEN_MAP[action.id])}
            >
              <View style={[styles.iconCircle, { backgroundColor: action.bg }]}>
                <Text style={[styles.iconText, { color: action.color }]}>{action.icon}</Text>
              </View>
              <Text style={styles.actionTitle}>{action.title}</Text>
              <Text style={styles.actionSub}>{action.sub}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.gray },
  header: { backgroundColor: COLORS.dark, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18 },
  headerTitle: { fontSize: 20, fontWeight: '700', color: COLORS.white },
  headerSub: { fontSize: 12, color: '#666', marginTop: 2 },
  body: { padding: 14 },
  sectionLabel: { fontSize: 10, fontWeight: '700', color: '#bbb', letterSpacing: 0.6, marginBottom: 10, marginLeft: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  actionCard: {
    width: '48%', backgroundColor: COLORS.white, borderRadius: 10, padding: 18,
    borderWidth: 1, borderColor: COLORS.border,
  },
  iconCircle: { width: 44, height: 44, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  iconText: { fontSize: 20, fontWeight: '700' },
  actionTitle: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 4 },
  actionSub: { fontSize: 11, color: COLORS.textSecondary, lineHeight: 16 },
});
