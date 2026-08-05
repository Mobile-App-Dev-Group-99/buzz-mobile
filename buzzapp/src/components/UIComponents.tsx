import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, ViewStyle, TextStyle, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSpring,
  withDelay,
  interpolate,
  Easing,
  cancelAnimation,
  useReducedMotion,
} from 'react-native-reanimated';
import { useTheme, ThemeColors, SPACING, RADIUS, FONT, MOTION, ICON_SIZE, CATEGORY, CategoryKey, shadowStyle, ACCENT } from '../context/ThemeContext';

// ─── Helper: pick Lucide icon by name (typed as any for flexibility) ───
// We use lucide-react-native but the icon names may differ from Ionicons
// This helper maps semantic usage to lucide icon names
import { createLucideIcon } from 'lucide-react-native';
import {
  CheckCircle2, Clock, XCircle, Map, Users, UserPlus, GraduationCap,
  ArrowRightLeft, Bell, BarChart3, Settings, FileText, Camera,
  ChevronRight, ChevronLeft, Eye, EyeOff, Search, ArrowUpCircle,
  ArrowDownCircle, AlertCircle, ScanLine, Home, Grid3X3, PersonStanding,
  School, Fingerprint, Calendar, TrendingUp, Flame, Mail, MessageSquare,
  LogOut, Menu, X, Plus, Minus, Check, CircleDot, Shield, MapPin,
  ClipboardList, UserCheck, Activity, BookOpen, Award, Star, Heart,
  MoreVertical, Trash2,
} from 'lucide-react-native';

// ─── Lucide Icon Map (for backward-compat string-based icon usage) ───
const LUCIDE_MAP: Record<string, any> = {
  'checkmark-circle-outline': CheckCircle2,
  'checkmark-circle': CheckCircle2,
  'time-outline': Clock,
  'time': Clock,
  'close-circle-outline': XCircle,
  'close-circle': XCircle,
  'walk-outline': Map,
  'walk': Map,
  'people-outline': Users,
  'people': Users,
  'person-add-outline': UserPlus,
  'person-add': UserPlus,
  'school-outline': GraduationCap,
  'school': GraduationCap,
  'swap-horizontal-outline': ArrowRightLeft,
  'swap-horizontal': ArrowRightLeft,
  'notifications-outline': Bell,
  'notifications': Bell,
  'stats-chart-outline': BarChart3,
  'stats-chart': BarChart3,
  'settings-outline': Settings,
  'settings': Settings,
  'document-text-outline': FileText,
  'document-text': FileText,
  'camera-outline': Camera,
  'camera': Camera,
  'chevron-forward': ChevronRight,
  'chevron-back': ChevronLeft,
  'eye-outline': Eye,
  'eye': Eye,
  'eye-off-outline': EyeOff,
  'eye-off': EyeOff,
  'search-outline': Search,
  'search': Search,
  'arrow-up-circle-outline': ArrowUpCircle,
  'arrow-up-circle': ArrowUpCircle,
  'arrow-down-circle-outline': ArrowDownCircle,
  'arrow-down-circle': ArrowDownCircle,
  'alert-circle-outline': AlertCircle,
  'alert-circle': AlertCircle,
  'scan-outline': ScanLine,
  'scan': ScanLine,
  'home-outline': Home,
  'home': Home,
  'grid-outline': Grid3X3,
  'grid': Grid3X3,
  'person-outline': PersonStanding,
  'person': PersonStanding,
  'finger-print': Fingerprint,
  'calendar-outline': Calendar,
  'calendar': Calendar,
  'trending-up': TrendingUp,
  'flame': Flame,
  'mail-outline': Mail,
  'mail': Mail,
  'chatbubbles-outline': MessageSquare,
  'chatbubbles': MessageSquare,
  'log-out-outline': LogOut,
  'log-out': LogOut,
  'menu-outline': Menu,
  'menu': Menu,
  'close-outline': X,
  'close': X,
  'add-outline': Plus,
  'add': Plus,
  'remove-outline': Minus,
  'remove': Minus,
  'checkmark-outline': Check,
  'checkmark': Check,
  'radio-button-on-outline': CircleDot,
  'radio-button-on': CircleDot,
  'shield-outline': Shield,
  'shield': Shield,
  'location-outline': MapPin,
  'location': MapPin,
  'clipboard-outline': ClipboardList,
  'clipboard': ClipboardList,
  'person-done-outline': UserCheck,
  'person-done': UserCheck,
  'pulse-outline': Activity,
  'pulse': Activity,
  'book-outline': BookOpen,
  'book': BookOpen,
  'trophy-outline': Award,
  'trophy': Award,
  'star-outline': Star,
  'star': Star,
  'heart-outline': Heart,
  'heart': Heart,
  'more-vertical': MoreVertical,
  'trash-outline': Trash2,
  'trash': Trash2,
  'bar-chart-outline': BarChart3,
  'bar-chart': BarChart3,
  'finger-print-outline': Fingerprint,
  'ellipse-outline': CircleDot,
  'ellipse': CircleDot,
  'arrow-forward': ArrowRightLeft,
};

function resolveIcon(name: string | any): any {
  if (typeof name === 'function' || typeof name === 'object') return name;
  return LUCIDE_MAP[name] || CircleDot;
}

// ─── Animated Icon (3-layer: idle float + ambient glow + tap reaction) ───
export function AnimatedIcon({
  iconName,
  size = ICON_SIZE.icon,
  color,
  category = 'positive',
  containerSize = ICON_SIZE.container,
  containerRadius = ICON_SIZE.containerRadius,
  staggerIndex = 0,
  showGlow = true,
  showFloat = true,
  onPress,
}: {
  iconName: string;
  size?: number;
  color?: string;
  category?: CategoryKey;
  containerSize?: number;
  containerRadius?: number;
  staggerIndex?: number;
  showGlow?: boolean;
  showFloat?: boolean;
  onPress?: () => void;
}) {
  const { colors, reducedMotion } = useTheme();
  const cat = CATEGORY[category];
  const IconComponent = resolveIcon(iconName);

  // Idle float
  const floatY = useSharedValue(0);
  // Ambient glow
  const glowOpacity = useSharedValue(MOTION.ambientGlow.opacityMin as number);
  const glowScale = useSharedValue(MOTION.ambientGlow.scaleMin as number);
  // Tap
  const tapScale = useSharedValue(1);
  const tapRotation = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) return;
    const stagger = staggerIndex * MOTION.staggerIncrement * 1000;

    // Idle float
    const floatAnim = withDelay(
      stagger,
      withRepeat(
        withTiming(MOTION.idleFloat.amplitude, {
          duration: MOTION.idleFloat.duration / 2,
          easing: Easing.inOut(Easing.ease),
        }),
        -1,
        true,
      ),
    );
    floatY.value = floatAnim;

    // Ambient glow
    const glowAnim = withDelay(
      stagger,
      withRepeat(
        withTiming(MOTION.ambientGlow.opacityMax, {
          duration: MOTION.ambientGlow.duration / 2,
          easing: Easing.inOut(Easing.ease),
        }),
        -1,
        true,
      ),
    );
    glowOpacity.value = glowAnim;

    const scaleAnim = withDelay(
      stagger,
      withRepeat(
        withTiming(MOTION.ambientGlow.scaleMax, {
          duration: MOTION.ambientGlow.duration / 2,
          easing: Easing.inOut(Easing.ease),
        }),
        -1,
        true,
      ),
    );
    glowScale.value = scaleAnim;

    return () => {
      cancelAnimation(floatY);
      cancelAnimation(glowOpacity);
      cancelAnimation(glowScale);
    };
  }, [staggerIndex, reducedMotion]);

  const handlePress = () => {
    if (onPress) onPress();
    if (reducedMotion) return;
    tapScale.value = withSpring(MOTION.tapReaction.scaleUp, MOTION.tapReaction.springConfig);
    tapRotation.value = withSpring(MOTION.tapReaction.tilt, MOTION.tapReaction.springConfig);
    tapScale.value = withDelay(150, withSpring(1, MOTION.tapReaction.springConfig));
    tapRotation.value = withDelay(150, withSpring(0, MOTION.tapReaction.springConfig));
  };

  const floatStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -floatY.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
    transform: [{ scale: glowScale.value }],
  }));

  const tapStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: tapScale.value },
      { rotate: `${tapRotation.value}deg` },
    ],
  }));

  const Container = onPress ? Pressable : View;

  return (
    <Container onPress={handlePress} style={{ alignItems: 'center', justifyContent: 'center' }}>
      {showGlow && (
        <Animated.View
          style={[
            {
              position: 'absolute',
              width: containerSize * 1.6,
              height: containerSize * 1.6,
              borderRadius: containerSize * 0.8,
              backgroundColor: cat.glow,
            },
            glowStyle,
          ]}
        />
      )}
      <Animated.View
        style={[
          {
            width: containerSize,
            height: containerSize,
            borderRadius: containerRadius,
            backgroundColor: cat.tintBg,
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1,
          },
          showFloat ? floatStyle : undefined,
          tapStyle,
        ]}
      >
        <IconComponent size={size} color={color || cat.icon} strokeWidth={2.2} />
      </Animated.View>
    </Container>
  );
}

// ─── Glass Card ───
export function GlassCard({
  children,
  style,
  category,
  onPress,
  noPadding = false,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
  category?: CategoryKey;
  onPress?: () => void;
  noPadding?: boolean;
}) {
  const { colors } = useTheme();
  const cat = category ? CATEGORY[category] : null;
  const pressScale = useSharedValue(1);
  const ringOpacity = useSharedValue(0);

  const handlePressIn = () => {
    if (reducedMotion) return;
    pressScale.value = withSpring(MOTION.tapReaction.cardScaleDown, MOTION.tapReaction.springConfig);
    ringOpacity.value = withTiming(1, { duration: 100 });
  };

  const handlePressOut = () => {
    if (reducedMotion) return;
    pressScale.value = withSpring(1, MOTION.tapReaction.springConfig);
    ringOpacity.value = withTiming(0, { duration: 300 });
  };

  const { reducedMotion } = useTheme();

  const scaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pressScale.value }],
  }));

  const ringStyle = useAnimatedStyle(() => ({
    opacity: ringOpacity.value,
  }));

  const Wrap: any = onPress ? Pressable : View;

  return (
    <Wrap
      onPress={onPress}
      onPressIn={onPress ? handlePressIn : undefined}
      onPressOut={onPress ? handlePressOut : undefined}
      style={[scaleStyle]}
    >
      <View
        style={[
          {
            backgroundColor: colors.glassBg,
            borderRadius: RADIUS.card,
            borderWidth: 1,
            borderColor: colors.glassBorder,
            padding: noPadding ? 0 : SPACING.lg,
            overflow: 'hidden',
          },
          shadowStyle(colors, 'md'),
          style,
        ]}
      >
        {cat && (
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              {
                borderRadius: RADIUS.card,
                borderWidth: 2,
                borderColor: cat.ring,
              },
              ringStyle,
            ]}
          />
        )}
        {children}
      </View>
    </Wrap>
  );
}

// ─── Stat Tile (animated icon + count-up number + label) ───
export function StatTile({
  label,
  value,
  subtitle,
  iconName,
  category = 'positive',
  staggerIndex = 0,
}: {
  label: string;
  value: number;
  subtitle?: string;
  iconName: string;
  category?: CategoryKey;
  staggerIndex?: number;
}) {
  const { colors, reducedMotion } = useTheme();
  const cat = CATEGORY[category];
  const displayValue = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion || typeof value !== 'number') {
      displayValue.value = value;
      return;
    }
    const delay = staggerIndex * MOTION.countUp.staggerDelay;
    displayValue.value = withDelay(
      delay,
      withTiming(value, {
        duration: MOTION.countUp.duration,
        easing: Easing.out(Easing.cubic),
      }),
    );
  }, [value, staggerIndex, reducedMotion]);

  const animatedTextStyle = useAnimatedStyle(() => ({
    opacity: 1,
  }));

  const numericValue = typeof value === 'number' ? value : parseInt(String(value), 10) || 0;

  return (
    <GlassCard category={category} style={{ minHeight: 128 }}>
      <AnimatedIcon
        iconName={iconName}
        category={category}
        staggerIndex={staggerIndex}
        containerSize={ICON_SIZE.small.container}
        containerRadius={ICON_SIZE.small.containerRadius}
        size={ICON_SIZE.small.icon}
        showGlow={true}
      />
      <Text style={[statStyles.label, { color: colors.labelMuted }]}>{label}</Text>
      <Animated.View style={animatedTextStyle}>
        <Text style={[statStyles.value, { color: colors.textPrimary }]}>
          {numericValue}
        </Text>
      </Animated.View>
      {subtitle && <Text style={[statStyles.sub, { color: colors.textSecondary }]}>{subtitle}</Text>}
    </GlassCard>
  );
}

const statStyles = StyleSheet.create({
  label: {
    fontSize: FONT.cardLabel,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: SPACING.md,
    marginBottom: SPACING.xs,
  },
  value: {
    fontSize: FONT.hero,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    letterSpacing: -1,
  },
  sub: {
    fontSize: FONT.xs,
    marginTop: SPACING.xs,
  },
});

// ─── Category Badge (pulsing dot + tinted pill) ───
export function CategoryBadge({
  category,
  label,
  showPulse = true,
  size = 'md',
}: {
  category: CategoryKey;
  label: string;
  showPulse?: boolean;
  size?: 'sm' | 'md' | 'lg';
}) {
  const cat = CATEGORY[category];
  const pulseOpacity = useSharedValue(0.6);
  const { reducedMotion } = useTheme();

  useEffect(() => {
    if (reducedMotion || !showPulse) return;
    pulseOpacity.value = withRepeat(
      withTiming(1, {
        duration: MOTION.statusPulse.duration / 2,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      true,
    );
    return () => cancelAnimation(pulseOpacity);
  }, [showPulse, reducedMotion]);

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: pulseOpacity.value,
  }));

  const sizes = {
    sm: { px: 8, py: 3, dot: 5, text: 9 },
    md: { px: 10, py: 4, dot: 6, text: FONT.xs },
    lg: { px: 14, py: 5, dot: 7, text: FONT.sm },
  };
  const s = sizes[size];

  return (
    <View style={[badgeStyles.pill, { backgroundColor: cat.tintBg, borderColor: cat.ring + '40', paddingHorizontal: s.px, paddingVertical: s.py }]}>
      <Animated.View
        style={[
          badgeStyles.dot,
          { width: s.dot, height: s.dot, borderRadius: s.dot / 2, backgroundColor: cat.icon },
          pulseStyle,
        ]}
      />
      <Text style={[badgeStyles.text, { color: cat.icon, fontSize: s.text }]}>{label}</Text>
    </View>
  );
}

const badgeStyles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  dot: {},
  text: {
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
});

// ─── Aurora Background Blobs ───
export function AuroraBackground({ style }: { style?: ViewStyle }) {
  const { colors } = useTheme();
  const pulse1 = useSharedValue(0.8);
  const pulse2 = useSharedValue(0.9);
  const pulse3 = useSharedValue(0.7);
  const { reducedMotion } = useTheme();

  useEffect(() => {
    if (reducedMotion) return;
    pulse1.value = withRepeat(
      withTiming(1, { duration: 4000, easing: Easing.inOut(Easing.ease) }),
      -1, true,
    );
    pulse2.value = withRepeat(
      withTiming(1, { duration: 5000, easing: Easing.inOut(Easing.ease) }),
      -1, true,
    );
    pulse3.value = withRepeat(
      withTiming(1, { duration: 3500, easing: Easing.inOut(Easing.ease) }),
      -1, true,
    );
    return () => {
      cancelAnimation(pulse1);
      cancelAnimation(pulse2);
      cancelAnimation(pulse3);
    };
  }, [reducedMotion]);

  const s1 = useAnimatedStyle(() => ({ opacity: pulse1.value }));
  const s2 = useAnimatedStyle(() => ({ opacity: pulse2.value }));
  const s3 = useAnimatedStyle(() => ({ opacity: pulse3.value }));

  return (
    <View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }, style]} pointerEvents="none">
      <Animated.View style={[auroraStyles.blob1, { backgroundColor: colors.auroraBlob1 }, s1]} />
      <Animated.View style={[auroraStyles.blob2, { backgroundColor: colors.auroraBlob2 }, s2]} />
      <Animated.View style={[auroraStyles.blob3, { backgroundColor: colors.auroraBlob3 }, s3]} />
    </View>
  );
}

const auroraStyles = StyleSheet.create({
  blob1: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    top: -60,
    right: -80,
  },
  blob2: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    bottom: 100,
    left: -70,
  },
  blob3: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    top: 200,
    right: -40,
  },
});

// ─── CountUp Text ───
export function CountUpText({
  value,
  style,
  staggerIndex = 0,
}: {
  value: number;
  style?: TextStyle;
  staggerIndex?: number;
}) {
  const { reducedMotion } = useTheme();
  const displayValue = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) {
      displayValue.value = value;
      return;
    }
    displayValue.value = withDelay(
      staggerIndex * MOTION.countUp.staggerDelay,
      withTiming(value, {
        duration: MOTION.countUp.duration,
        easing: Easing.out(Easing.cubic),
      }),
    );
  }, [value, staggerIndex, reducedMotion]);

  return (
    <Animated.View>
      <Text style={[{ fontVariant: ['tabular-nums'] }, style]}>
        {value}
      </Text>
    </Animated.View>
  );
}

// ─── Screen Header (Light Aurora style) ───
export function ScreenHeader({
  title,
  subtitle,
  greeting,
  rightIcon,
  onRightPress,
  leftIcon,
  onLeftPress,
  rightElement,
}: {
  title: string;
  subtitle?: string;
  greeting?: string;
  rightIcon?: string;
  onRightPress?: () => void;
  leftIcon?: string;
  onLeftPress?: () => void;
  rightElement?: React.ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <View style={hdrStyles.wrap}>
      <View style={hdrStyles.row}>
        {leftIcon && onLeftPress && (
          <TouchableOpacity style={[hdrStyles.iconBtn, { backgroundColor: colors.bgInput }]} onPress={onLeftPress}>
            {(() => { const Ic = resolveIcon(leftIcon); return <Ic size={20} color={colors.textPrimary} />; })()}
          </TouchableOpacity>
        )}
        <View style={hdrStyles.textWrap}>
          {greeting && <Text style={[hdrStyles.greeting, { color: colors.textSecondary }]}>{greeting}</Text>}
          <Text style={[hdrStyles.title, { color: colors.textPrimary }]}>{title}</Text>
          {subtitle && <Text style={[hdrStyles.subtitle, { color: colors.textSecondary }]}>{subtitle}</Text>}
        </View>
        {rightElement || (rightIcon && onRightPress && (
          <TouchableOpacity style={[hdrStyles.iconBtn, { backgroundColor: colors.bgInput }]} onPress={onRightPress}>
            {(() => { const Ic = resolveIcon(rightIcon); return <Ic size={20} color={colors.textPrimary} />; })()}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const hdrStyles = StyleSheet.create({
  wrap: { paddingHorizontal: SPACING.xl, paddingTop: SPACING.xl, paddingBottom: SPACING.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  textWrap: { flex: 1 },
  greeting: { fontSize: FONT.greeting, fontWeight: '500', marginBottom: 2 },
  title: { fontSize: FONT.xxl, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { fontSize: FONT.sm, marginTop: SPACING.xs },
  iconBtn: { width: 44, height: 44, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
});

// ─── Section Header ───
export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  const { colors } = useTheme();
  return (
    <View style={shStyles.row}>
      <Text style={[shStyles.title, { color: colors.labelMuted }]}>{title}</Text>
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
  title: { fontSize: FONT.cardLabel, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1 },
  action: { fontSize: FONT.sm, fontWeight: '500' },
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
  icon?: string;
  fullWidth?: boolean;
}) {
  const { colors } = useTheme();
  const pressScale = useSharedValue(1);

  const handlePressIn = () => {
    pressScale.value = withSpring(0.97, MOTION.tapReaction.springConfig);
  };
  const handlePressOut = () => {
    pressScale.value = withSpring(1, MOTION.tapReaction.springConfig);
  };

  const scaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pressScale.value }],
  }));

  const variants = {
    primary: { bg: colors.dark, text: '#FFFFFF', glow: colors.green },
    secondary: { bg: colors.greenLight, text: colors.green, glow: colors.green },
    outlined: { bg: 'transparent', text: colors.textPrimary, glow: colors.borderInput },
    danger: { bg: colors.redLight, text: colors.red, glow: colors.red },
    text: { bg: 'transparent', text: colors.textPrimary, glow: 'transparent' },
  };
  const v = variants[variant];
  const isOutlined = variant === 'outlined';
  const IconComp = icon ? resolveIcon(icon) : null;

  return (
    <Animated.View style={[fullWidth && { width: '100%' }, scaleStyle]}>
      <TouchableOpacity
        style={[
          btnStyles.base,
          { backgroundColor: v.bg },
          isOutlined && { borderWidth: 1.5, borderColor: colors.borderInput },
          (disabled || loading) && { opacity: 0.5 },
        ]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        activeOpacity={0.7}
      >
        {loading ? (
          <ActivityIndicator color={v.text} size="small" />
        ) : (
          <View style={btnStyles.row}>
            {IconComp && <IconComp size={18} color={v.text} style={{ marginRight: SPACING.sm }} />}
            <Text style={[btnStyles.text, { color: v.text }]}>{title}</Text>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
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

// ─── Icon Badge (for backward compat) ───
export function IconBadge({
  icon,
  tint,
  iconColor,
  size = 56,
  iconSize = 28,
}: {
  icon: string;
  tint?: string;
  iconColor?: string;
  size?: number;
  iconSize?: number;
}) {
  const { colors } = useTheme();
  const IconComp = resolveIcon(icon);
  return (
    <View style={[ibStyles.container, { width: size, height: size, borderRadius: RADIUS.lg, backgroundColor: tint || colors.greenLight }]}>
      <IconComp size={iconSize} color={iconColor || colors.green} />
    </View>
  );
}

const ibStyles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center' },
});

// ─── Action Card (glassmorphic + animated icon) ───
export function ActionCard({
  icon,
  tint,
  iconColor,
  title,
  subtitle,
  onPress,
  ctaIcon = 'arrow-forward',
  category,
  staggerIndex = 0,
}: {
  icon: string;
  tint?: string;
  iconColor?: string;
  title: string;
  subtitle?: string;
  onPress: () => void;
  ctaIcon?: string;
  category?: CategoryKey;
  staggerIndex?: number;
}) {
  const { colors } = useTheme();
  const cat = category ? CATEGORY[category] : null;
  const resolvedCategory = category || 'positive';
  const resolvedTint = tint || (cat ? cat.tintBg : colors.greenLight);
  const resolvedIconColor = iconColor || (cat ? cat.icon : colors.green);
  const CtaIcon = resolveIcon(ctaIcon);

  return (
    <GlassCard category={resolvedCategory} onPress={onPress}>
      <AnimatedIcon
        iconName={icon}
        category={resolvedCategory}
        staggerIndex={staggerIndex}
      />
      <Text style={[cardStyles.title, { color: colors.textPrimary }]}>{title}</Text>
      {subtitle && <Text style={[cardStyles.subtitle, { color: colors.textSecondary }]} numberOfLines={2}>{subtitle}</Text>}
      <View style={[cardStyles.cta, { backgroundColor: resolvedTint }]}>
        <CtaIcon size={18} color={resolvedIconColor} />
      </View>
    </GlassCard>
  );
}

const cardStyles = StyleSheet.create({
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

// ─── Empty State ───
export function EmptyState({ icon, title, subtitle }: { icon: string; title: string; subtitle?: string }) {
  const { colors } = useTheme();
  const IconComp = resolveIcon(icon);
  return (
    <View style={esStyles.wrap}>
      <View style={[esStyles.iconWrap, { backgroundColor: colors.bgInput }]}>
        <IconComp size={32} color={colors.textSecondary} />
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
  icon?: string;
}) {
  const { colors } = useTheme();
  const IconComp = icon ? resolveIcon(icon) : null;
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
      {IconComp && <IconComp size={14} color={active ? '#FFFFFF' : colors.textSecondary} style={{ marginRight: 4 }} />}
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
  iconCategory,
  rightElement,
  onPress,
  last,
}: {
  title: string;
  subtitle?: string;
  icon?: string;
  iconTint?: string;
  iconCategory?: CategoryKey;
  rightElement?: React.ReactNode;
  onPress?: () => void;
  last?: boolean;
}) {
  const { colors } = useTheme();
  const cat = iconCategory ? CATEGORY[iconCategory] : null;
  const Wrap = onPress ? TouchableOpacity : View;
  const IconComp = icon ? resolveIcon(icon) : null;
  return (
    <Wrap style={[liStyles.row, !last && { borderBottomWidth: 1, borderBottomColor: colors.divider }]} onPress={onPress} activeOpacity={0.7}>
      <View style={liStyles.left}>
        {IconComp && (
          <View style={[liStyles.iconWrap, { backgroundColor: (cat ? cat.tintBg : iconTint || colors.greenLight) }]}>
            <IconComp size={20} color={cat ? cat.icon : iconTint || colors.green} />
          </View>
        )}
        <View style={liStyles.textWrap}>
          <Text style={[liStyles.title, { color: colors.textPrimary }]}>{title}</Text>
          {subtitle && <Text style={[liStyles.subtitle, { color: colors.textSecondary }]} numberOfLines={1}>{subtitle}</Text>}
        </View>
      </View>
      {rightElement || (onPress && (() => { const ChevIcon = resolveIcon('chevron-forward'); return <ChevIcon size={18} color={colors.textMuted} />; })())}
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
    <View style={[{ backgroundColor: colors.glassBg, borderRadius: RADIUS.card, borderWidth: 1, borderColor: colors.glassBorder }, shadowStyle(colors, 'md'), style]}>
      {children}
    </View>
  );
}

// ─── Form Input ───
import { TextInput } from 'react-native';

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
  success,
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
  success?: boolean;
}) {
  const { colors } = useTheme();
  const borderColor = error ? CATEGORY.negative.ring : success ? CATEGORY.positive.ring : colors.borderInput;
  return (
    <View style={fiStyles.group}>
      {label && <Text style={[fiStyles.label, { color: colors.labelMuted }]}>{label}</Text>}
      <View style={[fiStyles.inputWrap, { borderColor, backgroundColor: colors.bgInput }, !!rightElement && { paddingRight: 0 }]}>
        <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={colors.textMuted} secureTextEntry={secureTextEntry} keyboardType={keyboardType} autoCapitalize={autoCapitalize} style={[fiStyles.input, { color: colors.textPrimary }]} />
        {rightElement}
      </View>
      {error && <Text style={[fiStyles.error, { color: CATEGORY.negative.icon }]}>{error}</Text>}
    </View>
  );
}

const fiStyles = StyleSheet.create({
  group: { marginBottom: SPACING.lg },
  label: { fontSize: FONT.cardLabel, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1, marginBottom: SPACING.sm },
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
  const EyeIcon = visible ? resolveIcon('eye-off-outline') : resolveIcon('eye-outline');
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
          <EyeIcon size={20} color={colors.textSecondary} />
        </TouchableOpacity>
      }
    />
  );
}

// ─── Toggle Row ───
export function ToggleRow({
  label,
  icon,
  iconTint,
  iconCategory,
  rightElement,
  onPress,
}: {
  label: string;
  icon?: string;
  iconTint?: string;
  iconCategory?: CategoryKey;
  rightElement?: React.ReactNode;
  onPress?: () => void;
}) {
  const { colors } = useTheme();
  const cat = iconCategory ? CATEGORY[iconCategory] : null;
  const Wrap = onPress ? TouchableOpacity : View;
  const IconComp = icon ? resolveIcon(icon) : null;
  return (
    <Wrap style={[trStyles.row]} onPress={onPress} activeOpacity={0.7}>
      <View style={trStyles.left}>
        {IconComp && (
          <View style={[trStyles.iconWrap, { backgroundColor: cat ? cat.tintBg : (iconTint || colors.greenLight) }]}>
            <IconComp size={20} color={cat ? cat.icon : iconTint || colors.green} />
          </View>
        )}
        <Text style={[trStyles.label, { color: colors.textPrimary }]}>{label}</Text>
      </View>
      {rightElement || (() => { const ChevIcon = resolveIcon('chevron-forward'); return <ChevIcon size={18} color={colors.textMuted} />; })()}
    </Wrap>
  );
}

const trStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14 },
  left: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  iconWrap: { width: 36, height: 36, borderRadius: RADIUS.sm, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: FONT.md, fontWeight: '500' },
});

// ─── Badge (legacy compat) ───
export function Badge({ label, color, bg }: { label: string; color: string; bg: string }) {
  return (
    <View style={[legacyBadgeStyles.base, { backgroundColor: bg }]}>
      <Text style={[legacyBadgeStyles.text, { color }]}>{label}</Text>
    </View>
  );
}

const legacyBadgeStyles = StyleSheet.create({
  base: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.pill },
  text: { fontSize: FONT.xs, fontWeight: '600' },
});

// ─── Re-export resolveIcon for use in screens ───
export { resolveIcon };
