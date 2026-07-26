import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useColorScheme, Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

type ThemeMode = 'light' | 'dark' | 'system';

// ─── Accent family tints (from Section 1 spec) ───
export const ACCENT = {
  green:  { tint: '#E1F3E9', color: '#2E9E5B' },
  blue:   { tint: '#E3ECFB', color: '#3E7BEE' },
  orange: { tint: '#FCECDA', color: '#E08A2C' },
  purple: { tint: '#ECE7FB', color: '#6E56CF' },
  red:    { tint: '#FDE8E8', color: '#D94848' },
  amber:  { tint: '#FEF3CD', color: '#D97706' },
  teal:   { tint: '#D5F5F0', color: '#0D9488' },
};

// ─── Full color token set ───
export interface ThemeColors {
  // Core palette
  bgApp: string;
  bgCard: string;
  bgInput: string;
  bgHeader: string;
  bgTabBar: string;
  bgTabBarFloating: string;

  // Text
  textPrimary: string;
  textSecondary: string;
  textInverse: string;
  textMuted: string;

  // Borders
  borderCard: string;
  borderInput: string;
  borderSubtle: string;

  // Accent colors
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

  // Navigation
  navActiveBg: string;
  navActiveText: string;
  navInactive: string;
  navIndicator: string;

  // Status bar
  statusBar: 'light' | 'dark';

  // Semantic
  shadow: string;
  overlay: string;
  divider: string;
  white: string;
  dark: string;
}

export const lightColors: ThemeColors = {
  bgApp: '#F5F6F8',
  bgCard: '#FFFFFF',
  bgInput: '#F5F6F8',
  bgHeader: '#1A1D29',
  bgTabBar: '#FFFFFF',
  bgTabBarFloating: '#FFFFFF',

  textPrimary: '#1A1D29',
  textSecondary: '#8A8D98',
  textInverse: '#FFFFFF',
  textMuted: '#B0B3BC',

  borderCard: '#EEF0F3',
  borderInput: '#D5D8E0',
  borderSubtle: '#F0F1F4',

  green: '#2E9E5B',
  greenLight: '#E1F3E9',
  greenDark: '#1A7A3E',
  amber: '#D97706',
  amberLight: '#FEF3CD',
  red: '#D94848',
  redLight: '#FDE8E8',
  blue: '#3E7BEE',
  blueLight: '#E3ECFB',
  purple: '#6E56CF',
  purpleLight: '#ECE7FB',
  orange: '#E08A2C',
  orangeLight: '#FCECDA',

  navActiveBg: '#1A1D29',
  navActiveText: '#FFFFFF',
  navInactive: '#A6A9B2',
  navIndicator: '#1A1D29',

  statusBar: 'light',
  shadow: '#1A1D29',
  overlay: 'rgba(0,0,0,0.4)',
  divider: '#EEF0F3',
  white: '#FFFFFF',
  dark: '#1A1D29',
};

export const darkColors: ThemeColors = {
  bgApp: '#0F1117',
  bgCard: '#1A1C25',
  bgInput: '#1A1C25',
  bgHeader: '#0F1117',
  bgTabBar: '#1A1C25',
  bgTabBarFloating: '#1A1C25',

  textPrimary: '#F0F1F4',
  textSecondary: '#8A8D98',
  textInverse: '#0F1117',
  textMuted: '#555766',

  borderCard: '#262830',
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

  navActiveBg: '#F0F1F4',
  navActiveText: '#0F1117',
  navInactive: '#555766',
  navIndicator: '#F0F1F4',

  statusBar: 'light',
  shadow: '#000000',
  overlay: 'rgba(0,0,0,0.6)',
  divider: '#262830',
  white: '#1A1C25',
  dark: '#F0F1F4',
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
  xxl: 24,
  pill: 999,
} as const;

// ─── Font sizes ───
export const FONT = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  title: 28,
  hero: 32,
} as const;

// ─── Bottom nav clearance (for scrollable screens) ───
export const BOTTOM_NAV_CLEARANCE = 100;

// ─── Shadows ───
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

interface ThemeContextType {
  colors: ThemeColors;
  mode: ThemeMode;
  isDark: boolean;
  setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  colors: lightColors,
  mode: 'system',
  isDark: false,
  setMode: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('system');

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
    <ThemeContext.Provider value={{ colors, mode, isDark, setMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
