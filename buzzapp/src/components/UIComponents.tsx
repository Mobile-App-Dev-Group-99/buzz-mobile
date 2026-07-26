import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, ViewStyle, TextStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, ThemeColors, SPACING, RADIUS, FONT, shadowStyle, ACCENT } from '../context/ThemeContext';

// ─── Icon Badge (tinted circle + icon) ───
export function IconBadge({
  icon,
  tint,
  iconColor,
  size = 56,
  iconSize = 28,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  tint?: string;
  iconColor?: string;
  size?: number;
  iconSize?: number;
}) {
  const { colors } = useTheme();
  return (
    <View style={[ibStyles.container, { width: size, height: size, borderRadius: RADIUS.lg, backgroundColor: tint || colors.greenLight }]}>
      <Ionicons name={icon} size={iconSize} color={iconColor || colors.green} />
    </View>
  );
}

const ibStyles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center' },
});

// ─── Action Card (Section 1 pattern) ───
export function ActionCard({
  icon,
  tint,
  iconColor,
  title,
  subtitle,
  onPress,
  ctaIcon = 'arrow-forward',
}: {
  icon: keyof typeof Ionicons.glyphMap;
  tint?: string;
  iconColor?: string;
  title: string;
  subtitle?: string;
  onPress: () => void;
  ctaIcon?: keyof typeof Ionicons.glyphMap;
}) {
  const { colors } = useTheme();
  return (
    <TouchableOpacity
      style={[cardStyles.card, shadowStyle(colors, 'sm')]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <IconBadge icon={icon} tint={tint} iconColor={iconColor} />
      <Text style={[cardStyles.title, { color: colors.textPrimary }]}>{title}</Text>
      {subtitle && <Text style={[cardStyles.subtitle, { color: colors.textSecondary }]} numberOfLines={2}>{subtitle}</Text>}
      <View style={[cardStyles.cta, { backgroundColor: tint || colors.greenLight }]}>
        <Ionicons name={ctaIcon} size={18} color={iconColor || colors.green} />
      </View>
    </TouchableOpacity>
  );
}

const cardStyles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.xxl,
    padding: SPACING.xl,
  },
  title: { fontSize: FONT.lg, fontWeight: '700', marginTop: SPACING.md },
  subtitle: { fontSize: FONT.sm, marginTop: SPACING.xs, lineHeight: 18 },
  cta: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-end',
    marginTop: SPACING.md,
  },
});

// ─── Stat Card ───
export function StatCard({
  label,
  value,
  subtitle,
  icon,
  accentColor,
}: {
  label: string;
  value: string | number;
  subtitle?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  accentColor?: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={[statStyles.card, { backgroundColor: colors.bgCard, borderColor: colors.borderCard }, shadowStyle(colors, 'sm')]}>
      <View style={statStyles.row}>
        {icon && (
          <View style={[statStyles.iconWrap, { backgroundColor: accentColor ? accentColor + '18' : colors.greenLight }]}>
            <Ionicons name={icon} size={18} color={accentColor || colors.green} />
          </View>
        )}
        <Text style={[statStyles.label, { color: colors.textSecondary }]}>{label}</Text>
      </View>
      <Text style={[statStyles.value, { color: colors.textPrimary }]}>{value}</Text>
      {subtitle && <Text style={[statStyles.sub, { color: colors.textSecondary }]}>{subtitle}</Text>}
    </View>
  );
}

const statStyles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.xxl,
    padding: SPACING.xl,
    borderWidth: 1,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.md },
  iconWrap: { width: 32, height: 32, borderRadius: RADIUS.sm, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: FONT.xs, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  value: { fontSize: 32, fontWeight: '700', letterSpacing: -1 },
  sub: { fontSize: FONT.xs, marginTop: SPACING.xs },
});

// ─── Primary Button ───
export function PrimaryButton({
  title,
  onPress,
  loading,
  disabled,
  variant = 'primary',
  icon,
  fullWidth = true,
}: {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'outlined' | 'danger' | 'text';
  icon?: keyof typeof Ionicons.glyphMap;
  fullWidth?: boolean;
}) {
  const { colors } = useTheme();
  const variants = {
    primary: { bg: colors.dark, text: '#FFFFFF' },
    secondary: { bg: colors.greenLight, text: colors.green },
    outlined: { bg: 'transparent', text: colors.textPrimary },
    danger: { bg: colors.redLight, text: colors.red },
    text: { bg: 'transparent', text: colors.textPrimary },
  };
  const v = variants[variant];
  const isOutlined = variant === 'outlined';
  return (
    <TouchableOpacity
      style={[
        btnStyles.base,
        fullWidth && { width: '100%' },
        { backgroundColor: v.bg },
        isOutlined && { borderWidth: 1.5, borderColor: colors.borderInput },
        (disabled || loading) && { opacity: 0.5 },
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator color={v.text} size="small" />
      ) : (
        <View style={btnStyles.row}>
          {icon && <Ionicons name={icon} size={18} color={v.text} style={{ marginRight: SPACING.sm }} />}
          <Text style={[btnStyles.text, { color: v.text }]}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const btnStyles = StyleSheet.create({
  base: {
    height: 52,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  text: { fontSize: FONT.md, fontWeight: '600' },
});

// ─── Section Header ───
export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  const { colors } = useTheme();
  return (
    <View style={shStyles.row}>
      <Text style={[shStyles.title, { color: colors.textPrimary }]}>{title}</Text>
      {action && onAction && (
        <TouchableOpacity onPress={onAction}>
          <Text style={[shStyles.action, { color: colors.textSecondary }]}>{action}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const shStyles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.lg },
  title: { fontSize: 18, fontWeight: '700' },
  action: { fontSize: FONT.sm, fontWeight: '500' },
});

// ─── Screen Header ───
export function ScreenHeader({
  title,
  subtitle,
  rightIcon,
  onRightPress,
  leftIcon,
  onLeftPress,
}: {
  title: string;
  subtitle?: string;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  onRightPress?: () => void;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  onLeftPress?: () => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={hdrStyles.wrap}>
      <View style={hdrStyles.row}>
        {leftIcon && onLeftPress && (
          <TouchableOpacity style={[hdrStyles.iconBtn, { backgroundColor: colors.bgInput }]} onPress={onLeftPress}>
            <Ionicons name={leftIcon} size={20} color={colors.textPrimary} />
          </TouchableOpacity>
        )}
        <View style={hdrStyles.textWrap}>
          <Text style={[hdrStyles.title, { color: colors.textPrimary }]}>{title}</Text>
          {subtitle && <Text style={[hdrStyles.subtitle, { color: colors.textSecondary }]}>{subtitle}</Text>}
        </View>
        {rightIcon && onRightPress && (
          <TouchableOpacity style={[hdrStyles.iconBtn, { backgroundColor: colors.bgInput }]} onPress={onRightPress}>
            <Ionicons name={rightIcon} size={20} color={colors.textPrimary} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const hdrStyles = StyleSheet.create({
  wrap: { paddingHorizontal: SPACING.xl, paddingTop: SPACING.xl, paddingBottom: SPACING.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  textWrap: { flex: 1 },
  title: { fontSize: FONT.title, fontWeight: '700', letterSpacing: -0.5 },
  subtitle: { fontSize: FONT.sm, marginTop: SPACING.xs },
  iconBtn: { width: 44, height: 44, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
});

// ─── Empty State ───
export function EmptyState({ icon, title, subtitle }: { icon: keyof typeof Ionicons.glyphMap; title: string; subtitle?: string }) {
  const { colors } = useTheme();
  return (
    <View style={esStyles.wrap}>
      <View style={[esStyles.iconWrap, { backgroundColor: colors.bgInput }]}>
        <Ionicons name={icon} size={32} color={colors.textSecondary} />
      </View>
      <Text style={[esStyles.title, { color: colors.textPrimary }]}>{title}</Text>
      {subtitle && <Text style={[esStyles.sub, { color: colors.textSecondary }]}>{subtitle}</Text>}
    </View>
  );
}

const esStyles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingVertical: 60 },
  iconWrap: { width: 64, height: 64, borderRadius: RADIUS.xl, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.lg },
  title: { fontSize: FONT.lg, fontWeight: '600', marginBottom: SPACING.sm },
  sub: { fontSize: FONT.sm, textAlign: 'center', lineHeight: 20, paddingHorizontal: 40 },
});

// ─── Chip ───
export function Chip({
  label,
  active,
  onPress,
  icon,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  const { colors } = useTheme();
  return (
    <TouchableOpacity
      style={[
        chipStyles.base,
        {
          backgroundColor: active ? colors.dark : colors.bgInput,
          borderColor: active ? colors.dark : colors.borderCard,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {icon && <Ionicons name={icon} size={14} color={active ? '#FFFFFF' : colors.textSecondary} style={{ marginRight: 4 }} />}
      <Text style={[chipStyles.label, { color: active ? '#FFFFFF' : colors.textSecondary }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const chipStyles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  label: { fontSize: FONT.xs, fontWeight: '600' },
});

// ─── Avatar ───
export function Avatar({ name, size = 40, color }: { name: string; size?: number; color?: string }) {
  const { colors } = useTheme();
  const initials = name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  return (
    <View style={[avatarStyles.base, { width: size, height: size, borderRadius: size / 2, backgroundColor: color || colors.greenLight }]}>
      <Text style={[avatarStyles.text, { fontSize: size * 0.38, color: color || colors.green }]}>{initials}</Text>
    </View>
  );
}

const avatarStyles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
  text: { fontWeight: '700' },
});

// ─── List Item ───
export function ListItem({
  title,
  subtitle,
  icon,
  iconTint,
  rightElement,
  onPress,
  last,
}: {
  title: string;
  subtitle?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  iconTint?: string;
  rightElement?: React.ReactNode;
  onPress?: () => void;
  last?: boolean;
}) {
  const { colors } = useTheme();
  const Wrap = onPress ? TouchableOpacity : View;
  return (
    <Wrap style={[liStyles.row, !last && { borderBottomWidth: 1, borderBottomColor: colors.divider }]} onPress={onPress} activeOpacity={0.7}>
      <View style={liStyles.left}>
        {icon && (
          <View style={[liStyles.iconWrap, { backgroundColor: (iconTint || colors.greenLight) + '20' }]}>
            <Ionicons name={icon} size={20} color={iconTint || colors.green} />
          </View>
        )}
        <View style={liStyles.textWrap}>
          <Text style={[liStyles.title, { color: colors.textPrimary }]}>{title}</Text>
          {subtitle && <Text style={[liStyles.subtitle, { color: colors.textSecondary }]} numberOfLines={1}>{subtitle}</Text>}
        </View>
      </View>
      {rightElement || (onPress && <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />)}
    </Wrap>
  );
}

const liStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14 },
  left: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: SPACING.md },
  iconWrap: { width: 40, height: 40, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  textWrap: { flex: 1 },
  title: { fontSize: FONT.md, fontWeight: '500' },
  subtitle: { fontSize: FONT.sm, marginTop: 2 },
});

// ─── Card wrapper ───
export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const { colors } = useTheme();
  return (
    <View style={[{ backgroundColor: colors.bgCard, borderRadius: RADIUS.xxl, borderWidth: 1, borderColor: colors.borderCard }, shadowStyle(colors, 'sm'), style]}>
      {children}
    </View>
  );
}

// ─── Form Input ───
export function FormInput({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  keyboardType,
  autoCapitalize,
  error,
  rightElement,
}: {
  label?: string;
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: any;
  autoCapitalize?: any;
  error?: string;
  rightElement?: React.ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <View style={fiStyles.group}>
      {label && <Text style={[fiStyles.label, { color: colors.textSecondary }]}>{label}</Text>}
      <View style={[fiStyles.inputWrap, { borderColor: error ? colors.red : colors.borderInput, backgroundColor: colors.bgInput }, !!rightElement && { paddingRight: 0 }]}>
        <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={colors.textMuted} secureTextEntry={secureTextEntry} keyboardType={keyboardType} autoCapitalize={autoCapitalize} style={[fiStyles.input, { color: colors.textPrimary }]} />
        {rightElement}
      </View>
      {error && <Text style={[fiStyles.error, { color: colors.red }]}>{error}</Text>}
    </View>
  );
}

// Simple TextInput wrapper
import { TextInput } from 'react-native';

const fiStyles = StyleSheet.create({
  group: { marginBottom: SPACING.lg },
  label: { fontSize: FONT.xs, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.4, marginBottom: SPACING.sm },
  inputWrap: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderRadius: RADIUS.md, paddingHorizontal: SPACING.lg, height: 52 },
  input: { flex: 1, fontSize: FONT.md },
  error: { fontSize: FONT.xs, marginTop: SPACING.xs, fontWeight: '500' },
});

// ─── Password Input ───
export function PasswordInput({
  label,
  value,
  onChangeText,
  placeholder,
  error,
}: {
  label?: string;
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
  error?: string;
}) {
  const { colors } = useTheme();
  const [visible, setVisible] = React.useState(false);
  return (
    <FormInput
      label={label}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      secureTextEntry={!visible}
      error={error}
      rightElement={
        <TouchableOpacity onPress={() => setVisible(!visible)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} style={{ paddingHorizontal: SPACING.md }}>
          <Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.textSecondary} />
        </TouchableOpacity>
      }
    />
  );
}

// ─── Toggle Row (for settings) ───
export function ToggleRow({
  label,
  icon,
  iconTint,
  rightElement,
  onPress,
}: {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  iconTint?: string;
  rightElement?: React.ReactNode;
  onPress?: () => void;
}) {
  const { colors } = useTheme();
  const Wrap = onPress ? TouchableOpacity : View;
  return (
    <Wrap style={[trStyles.row]} onPress={onPress} activeOpacity={0.7}>
      <View style={trStyles.left}>
        {icon && (
          <View style={[trStyles.iconWrap, { backgroundColor: (iconTint || colors.greenLight) + '20' }]}>
            <Ionicons name={icon} size={20} color={iconTint || colors.green} />
          </View>
        )}
        <Text style={[trStyles.label, { color: colors.textPrimary }]}>{label}</Text>
      </View>
      {rightElement || <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />}
    </Wrap>
  );
}

const trStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14 },
  left: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  iconWrap: { width: 36, height: 36, borderRadius: RADIUS.sm, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: FONT.md, fontWeight: '500' },
});

// ─── Badge ───
export function Badge({ label, color, bg }: { label: string; color: string; bg: string }) {
  return (
    <View style={[badgeStyles.base, { backgroundColor: bg }]}>
      <Text style={[badgeStyles.text, { color }]}>{label}</Text>
    </View>
  );
}

const badgeStyles = StyleSheet.create({
  base: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.pill },
  text: { fontSize: FONT.xs, fontWeight: '600' },
});
