import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../src/context/ThemeContext';

const SCREEN_MAP: Record<string, string> = {
  student: 'RegisterStudent',
  parent: 'RegisterParent',
  teacher: 'RegisterTeacher',
  assign: 'AssignClass',
};

export default function AdminActionsScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<any>();

  const ACTIONS = [
    { id: 'student', title: 'Register Student', sub: 'Add a new student to the system', icon: '+', color: colors.green, bg: colors.greenLight },
    { id: 'parent', title: 'Register Parent', sub: 'Add a parent and link to students', icon: '+', color: colors.blue, bg: colors.blueLight },
    { id: 'teacher', title: 'Register Teacher', sub: 'Add a teacher account', icon: '+', color: colors.amber, bg: colors.amberLight },
    { id: 'assign', title: 'Assign Class', sub: 'Map a teacher to a class', icon: '→', color: '#6B4FA0', bg: '#F0EBF8' },
  ];

  const s = styles(colors);

  return (
    <View style={s.root}>
      <View style={s.header}>
        <Text style={s.headerTitle}>Actions</Text>
        <Text style={s.headerSub}>Quick actions</Text>
      </View>

      <ScrollView contentContainerStyle={s.body} showsVerticalScrollIndicator={false}>
        <Text style={s.sectionLabel}>MANAGE</Text>
        <View style={s.grid}>
          {ACTIONS.map(action => (
            <TouchableOpacity
              key={action.id}
              style={s.actionCard}
              activeOpacity={0.7}
              onPress={() => navigation.navigate(SCREEN_MAP[action.id])}
            >
              <View style={[s.iconCircle, { backgroundColor: action.bg }]}>
                <Text style={[s.iconText, { color: action.color }]}>{action.icon}</Text>
              </View>
              <Text style={s.actionTitle}>{action.title}</Text>
              <Text style={s.actionSub}>{action.sub}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

function styles(colors: any) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    header: { backgroundColor: colors.headerBg, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18 },
    headerTitle: { fontSize: 20, fontWeight: '700', color: colors.white },
    headerSub: { fontSize: 12, color: '#666', marginTop: 2 },
    body: { padding: 14 },
    sectionLabel: { fontSize: 10, fontWeight: '700', color: '#bbb', letterSpacing: 0.6, marginBottom: 10, marginLeft: 4 },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    actionCard: {
      width: '48%', backgroundColor: colors.card, borderRadius: 10, padding: 18,
      borderWidth: 1, borderColor: colors.border,
    },
    iconCircle: { width: 44, height: 44, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
    iconText: { fontSize: 20, fontWeight: '700' },
    actionTitle: { fontSize: 14, fontWeight: '600', color: colors.textPrimary, marginBottom: 4 },
    actionSub: { fontSize: 11, color: colors.textSecondary, lineHeight: 16 },
  });
}
