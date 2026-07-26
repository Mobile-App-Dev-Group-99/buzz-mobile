import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, ACCENT, SPACING, RADIUS, FONT, shadowStyle } from '../../src/context/ThemeContext';
import { ScreenHeader, ActionCard } from '../../src/components/UIComponents';
import { BOTTOM_NAV_CLEARANCE } from '../../src/context/ThemeContext';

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
    { id: 'student', title: 'Register Student', sub: 'Add new students to the system', icon: 'person-add-outline' as const, accent: ACCENT.green },
    { id: 'parent', title: 'Register Parent', sub: 'Add a parent and link to students', icon: 'people-outline' as const, accent: ACCENT.blue },
    { id: 'teacher', title: 'Register Teacher', sub: 'Add a teacher account', icon: 'school-outline' as const, accent: ACCENT.orange },
    { id: 'assign', title: 'Assign Class', sub: 'Map a teacher to a class', icon: 'swap-horizontal-outline' as const, accent: ACCENT.purple },
  ];

  return (
    <View style={[styles.root, { backgroundColor: colors.bgApp }]}>
      <ScreenHeader
        title="Actions"
        subtitle="Manage your school"
        rightIcon="notifications-outline"
        onRightPress={() => {}}
      />

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Manage</Text>
        <View style={styles.grid}>
          {ACTIONS.map(action => (
            <View key={action.id} style={styles.cardWrap}>
              <ActionCard
                icon={action.icon}
                tint={action.accent.tint}
                iconColor={action.accent.color}
                title={action.title}
                subtitle={action.sub}
                onPress={() => navigation.navigate(SCREEN_MAP[action.id])}
              />
            </View>
          ))}
        </View>
        <View style={{ height: BOTTOM_NAV_CLEARANCE }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { padding: SPACING.lg },
  sectionLabel: {
    fontSize: FONT.xs,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: SPACING.md,
    marginLeft: SPACING.xs,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.lg,
  },
  cardWrap: {
    flex: 1,
    minWidth: '45%',
  },
});
