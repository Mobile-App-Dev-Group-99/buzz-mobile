import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';

function makeStyles(colors: any) {
  return StyleSheet.create({
    card: {
      backgroundColor: colors.card,
      borderRadius: 10,
      padding: 20,
      borderWidth: 1,
      borderColor: colors.border,
    },
    section: {
      fontSize: 9,
      fontWeight: '700',
      color: colors.textSecondary,
      letterSpacing: 0.6,
      textTransform: 'uppercase',
      marginBottom: 8,
      marginTop: 8,
    },
    errorBox: { backgroundColor: colors.redLight, borderRadius: 10, padding: 12, marginBottom: 14 },
    errorText: { fontSize: 12, color: colors.red, fontWeight: '500' },
    successBox: { backgroundColor: colors.greenLight, borderRadius: 16, padding: 24, alignItems: 'center', marginTop: 20 },
    successTitle: { fontSize: 18, fontWeight: '700', color: colors.greenDark, marginBottom: 8 },
    successSub: { fontSize: 13, color: colors.greenDark, textAlign: 'center' },
    empty: { alignItems: 'center', paddingTop: 60 },
    emptyIcon: { fontSize: 36, marginBottom: 12 },
    emptyTitle: { fontSize: 16, fontWeight: '600', color: colors.textPrimary, marginBottom: 6 },
    emptySub: { fontSize: 13, color: colors.textSecondary, textAlign: 'center' },
  });
}

export function Card({ children, style }: { children: React.ReactNode; style?: any }) {
  const { colors } = useTheme();
  const s = makeStyles(colors);
  return <View style={[s.card, style]}>{children}</View>;
}

export function SectionLabel({ children }: { children: string }) {
  const { colors } = useTheme();
  const s = makeStyles(colors);
  return <Text style={s.section}>{children}</Text>;
}

export function ErrorBox({ message }: { message: string }) {
  const { colors } = useTheme();
  const s = makeStyles(colors);
  return (
    <View style={s.errorBox}>
      <Text style={s.errorText}>{message}</Text>
    </View>
  );
}

export function SuccessBox({ title, subtitle }: { title: string; subtitle?: string }) {
  const { colors } = useTheme();
  const s = makeStyles(colors);
  return (
    <View style={s.successBox}>
      <Text style={s.successTitle}>{title}</Text>
      {subtitle && <Text style={s.successSub}>{subtitle}</Text>}
    </View>
  );
}

export function EmptyState({ icon, title, subtitle }: { icon?: string; title: string; subtitle?: string }) {
  const { colors } = useTheme();
  const s = makeStyles(colors);
  return (
    <View style={s.empty}>
      {icon && <Text style={s.emptyIcon}>{icon}</Text>}
      <Text style={s.emptyTitle}>{title}</Text>
      {subtitle && <Text style={s.emptySub}>{subtitle}</Text>}
    </View>
  );
}
