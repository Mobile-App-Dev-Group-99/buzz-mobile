import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useColorScheme, Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

export type ThemeMode = 'light' | 'dark' | 'system';

// ─── 4-way Category Mapping (Section 1 — locked, never invent new ad hoc colors) ───
export const CATEGORY = {
  positive: {
    tintBg: '#E1F3E9',
    glow: 'rgba(34,197,94,0.35)',
    ring: '#22C55E',
    icon: '#16A34A',
  },
  warning: {
    tintBg: '#FCECDA',
    glow: 'rgba(245,158,11,0.35)',
    ring: '#F59E0B',
    icon: '#D97706',
  },
  negative: {
    tintBg: '#FBE3E3',
    glow: 'rgba(239,68,68,0.30)',
    ring: '#EF4444',
    icon: '#DC2626',
  },
  info: {
    tintBg: '#E3ECFB',
    glow: 'rgba(59,130,246,0.32)',
    ring: '#3B82F6',
    icon: '#2563EB',
  },
} as const;

export type CategoryKey = keyof typeof CATEGORY;

// ─── Accent family tints (legacy compat + extended) ───
export const ACCENT = {
  green:  { tint: CATEGORY.positive.tintBg, color: CATEGORY.positive.icon },
  blue:   { tint: CATEGORY.info.tintBg, color: CATEGORY.info.icon },
  orange: { tint: CATEGORY.warning.tintBg, color: CATEGORY.warning.icon },
  red:    { tint: CATEGORY.negative.tintBg, color: CATEGORY.negative.icon },
  amber:  { tint: CATEGORY.warning.tintBg, color: CATEGORY.warning.icon },
  purple: { tint: '#ECE7FB', color: '#6E56CF' },
  teal:   { tint: '#D5F5F0', color: '#0D9488' },
};

// ─── Full color token set ───
export interface ThemeColors {
  bgApp: string;
  bgScreenSurface: string;
  bgCard: string;
  bgCardBorder: string;
  bgInput: string;
  bgHeader: string;
  bgTabBar: string;

  textPrimary: string;
  textSecondary: string;
  textInverse: string;
  textMuted: string;
  labelMuted: string;

  borderCard: string;
  borderInput: string;
  borderSubtle: string;

  green: string;
  greenLight: string;
  greenDark: string;
  amber: string;
  amberLight: string;
  red: string;
  redLight: string;
  blue: string;
  blueLight: string;
  purple: string;
  purpleLight: string;
  orange: string;
  orangeLight: string;

  navActiveBg: string;
  navActiveText: string;
  navInactive: string;
  navIndicator: string;

  statusBar: 'light' | 'dark';
  shadow: string;
  overlay: string;
  divider: string;
  white: string;
  dark: string;

  // Aurora blobs
  auroraBlob1: string;
  auroraBlob2: string;
  auroraBlob3: string;

  // Glass
  glassBg: string;
  glassBorder: string;
  glassBlur: number;
}

export const lightColors: ThemeColors = {
  bgApp: '#E9EAEF',
  bgScreenSurface: '#F6F7FB',
  bgCard: 'rgba(255,255,255,0.85)',
  bgCardBorder: 'rgba(255,255,255,0.9)',
  bgInput: '#F0F1F5',
  bgHeader: '#F6F7FB',
  bgTabBar: 'rgba(255,255,255,0.85)',

  textPrimary: '#1A1D29',
  textSecondary: '#8A8D98',
  textInverse: '#FFFFFF',
  textMuted: '#B0B3BC',
  labelMuted: '#9497A3',

  borderCard: 'rgba(255,255,255,0.9)',
  borderInput: '#D5D8E0',
  borderSubtle: '#F0F1F4',

  green: '#16A34A',
  greenLight: '#E1F3E9',
  greenDark: '#15803D',
  amber: '#D97706',
  amberLight: '#FCECDA',
  red: '#DC2626',
  redLight: '#FBE3E3',
  blue: '#2563EB',
  blueLight: '#E3ECFB',
  purple: '#6E56CF',
  purpleLight: '#ECE7FB',
  orange: '#D97706',
  orangeLight: '#FCECDA',

  navActiveBg: '#16A34A',
  navActiveText: '#FFFFFF',
  navInactive: '#A6A9B2',
  navIndicator: '#16A34A',

  statusBar: 'dark',
  shadow: '#1A1D29',
  overlay: 'rgba(0,0,0,0.4)',
  divider: '#EEF0F3',
  white: '#FFFFFF',
  dark: '#1A1D29',

  auroraBlob1: 'rgba(34,197,94,0.12)',
  auroraBlob2: 'rgba(59,130,246,0.14)',
  auroraBlob3: 'rgba(245,158,11,0.10)',

  glassBg: 'rgba(255,255,255,0.85)',
  glassBorder: 'rgba(255,255,255,0.9)',
  glassBlur: 14,
};

export const darkColors: ThemeColors = {
  bgApp: '#0F1117',
  bgScreenSurface: '#161822',
  bgCard: 'rgba(30,32,44,0.90)',
  bgCardBorder: 'rgba(50,52,68,0.6)',
  bgInput: '#1E2030',
  bgHeader: '#0F1117',
  bgTabBar: 'rgba(30,32,44,0.90)',

  textPrimary: '#F0F1F4',
  textSecondary: '#8A8D98',
  textInverse: '#0F1117',
  textMuted: '#555766',
  labelMuted: '#6B6E7E',

  borderCard: 'rgba(50,52,68,0.6)',
  borderInput: '#2E3038',
  borderSubtle: '#1E2028',

  green: '#3DB86E',
  greenLight: '#162B1E',
  greenDark: '#5FD98E',
  amber: '#F59E0B',
  amberLight: '#2D2206',
  red: '#EF6B6B',
  redLight: '#2D1414',
  blue: '#5B9BF5',
  blueLight: '#131D33',
  purple: '#8B72E8',
  purpleLight: '#1C1733',
  orange: '#F0A040',
  orangeLight: '#2D2010',

  navActiveBg: '#16A34A',
  navActiveText: '#FFFFFF',
  navInactive: '#555766',
  navIndicator: '#16A34A',

  statusBar: 'light',
  shadow: '#000000',
  overlay: 'rgba(0,0,0,0.6)',
  divider: '#262830',
  white: '#1A1C25',
  dark: '#F0F1F4',

  auroraBlob1: 'rgba(34,197,94,0.18)',
  auroraBlob2: 'rgba(59,130,246,0.20)',
  auroraBlob3: 'rgba(245,158,11,0.15)',

  glassBg: 'rgba(30,32,44,0.90)',
  glassBorder: 'rgba(50,52,68,0.6)',
  glassBlur: 14,
};

// ─── Spacing scale ───
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  section: 40,
} as const;

// ─── Border radius ───
export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 22,
  card: 22,
  pill: 999,
} as const;

// ─── Typography ───
export const FONT = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 26,
  title: 28,
  hero: 33,
  eyebrow: 13,
  greeting: 13,
  cardLabel: 10.5,
  navLabel: 10.5,
} as const;

// ─── Icon sizing ───
export const ICON_SIZE = {
  container: 42,
  containerRadius: 13,
  icon: 20,
  small: {
    container: 36,
    containerRadius: 10,
    icon: 18,
  },
  tiny: {
    container: 32,
    containerRadius: 8,
    icon: 16,
  },
} as const;

// ─── Bottom nav clearance ───
export const BOTTOM_NAV_CLEARANCE = 100;

// ─── Motion / Animation timing constants ───
export const MOTION = {
  idleFloat: {
    amplitude: 3,
    duration: 2600,
  },
  ambientGlow: {
    opacityMin: 0.5,
    opacityMax: 0.9,
    scaleMin: 1,
    scaleMax: 1.15,
    duration: 3200,
  },
  tapReaction: {
    scaleUp: 1.25,
    tilt: -8,
    cardScaleDown: 0.97,
    ringOpacity: 0x55,
    duration: 500,
    springConfig: { damping: 12, stiffness: 180, mass: 0.8 },
  },
  countUp: {
    duration: 800,
    staggerDelay: 120,
  },
  staggerIncrement: 0.25,
  statusPulse: {
    duration: 1500,
  },
} as const;

// ─── Glass shadows ───
export function glassShadow(colors: ThemeColors, categoryGlow?: string) {
  if (Platform.OS === 'android') {
    return { elevation: 4 };
  }
  return {
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
    shadowColor: categoryGlow || colors.shadow,
  };
}

// ─── Legacy shadow helper (for backward compat) ───
export function shadowStyle(colors: ThemeColors, elevation: 'sm' | 'md' | 'lg' = 'md') {
  if (Platform.OS === 'android') {
    return { elevation: elevation === 'sm' ? 2 : elevation === 'md' ? 4 : 8 };
  }
  const configs: Record<string, { shadowOpacity: number; shadowRadius: number; shadowOffset: { width: number; height: number } }> = {
    sm: { shadowOpacity: 0.04, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } },
    md: { shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
    lg: { shadowOpacity: 0.08, shadowRadius: 20, shadowOffset: { width: 0, height: 6 } },
  };
  return { ...configs[elevation], shadowColor: colors.shadow };
}

// ─── Context ───
interface ThemeContextType {
  colors: ThemeColors;
  mode: ThemeMode;
  isDark: boolean;
  setMode: (mode: ThemeMode) => void;
  reducedMotion: boolean;
}

const ThemeContext = createContext<ThemeContextType>({
  colors: lightColors,
  mode: 'system',
  isDark: false,
  setMode: () => {},
  reducedMotion: false,
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('system');
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    (async () => {
      const saved = await SecureStore.getItemAsync('theme_mode');
      if (saved === 'light' || saved === 'dark' || saved === 'system') setModeState(saved);
    })();
  }, []);

  const setMode = (newMode: ThemeMode) => {
    setModeState(newMode);
    SecureStore.setItemAsync('theme_mode', newMode);
  };

  const isDark = mode === 'system' ? systemScheme === 'dark' : mode === 'dark';
  const colors = isDark ? darkColors : lightColors;

  return (
    <ThemeContext.Provider value={{ colors, mode, isDark, setMode, reducedMotion }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
