import { StyleSheet, Text, View, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme, SPACING, FONT, BOTTOM_NAV_CLEARANCE } from '../../src/context/ThemeContext';
import { ScreenHeader, ActionCard, AuroraBackground } from '../../src/components/UIComponents';
import type { CategoryKey } from '../../src/context/ThemeContext';
import { TabBarAwareScrollView } from '../../src/components/TabBarAwareScrollView';

const SCREEN_MAP: Record<string, string> = {
  student: 'RegisterStudent',
  parent: 'RegisterParent',
  teacher: 'RegisterTeacher',
  assign: 'AssignClass',
  enroll: 'EnrollFingerprint',
};

const ACTIONS = [
  { id: 'student', title: 'Register Student', sub: 'Add new students to the system', icon: 'user-plus', category: 'positive' as CategoryKey },
  { id: 'parent', title: 'Register Parent', sub: 'Add a parent and link to students', icon: 'users', category: 'info' as CategoryKey },
  { id: 'teacher', title: 'Register Teacher', sub: 'Add a teacher account', icon: 'graduation-cap', category: 'warning' as CategoryKey },
  { id: 'assign', title: 'Assign Class', sub: 'Map a teacher to a class', icon: 'arrow-right-left', category: 'negative' as CategoryKey },
  { id: 'enroll', title: 'Enroll Fingerprint', sub: 'Enroll students on the USB scanner', icon: 'finger-print', category: 'info' as CategoryKey },
];

export default function AdminActionsScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<any>();

  return (
    <View style={[styles.root, { backgroundColor: colors.bgApp }]}>
      <AuroraBackground />

      <ScreenHeader
        title="Actions"
        subtitle="Manage your school"
        rightIcon="notifications"
        onRightPress={() => Alert.alert('Notifications', 'No new notifications')}
      />

      <TabBarAwareScrollView contentContainerStyle={styles.body}>
        <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Manage</Text>
        <View style={styles.grid}>
          {ACTIONS.map((action, index) => (
            <View key={action.id} style={styles.cardWrap}>
              <ActionCard
                icon={action.icon}
                title={action.title}
                subtitle={action.sub}
                category={action.category}
                staggerIndex={index}
                onPress={() => navigation.navigate(SCREEN_MAP[action.id])}
              />
            </View>
          ))}
        </View>
        <View style={{ height: BOTTOM_NAV_CLEARANCE }} />
      </TabBarAwareScrollView>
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
