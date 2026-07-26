import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import * as SecureStore from 'expo-secure-store';

type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeColors {
  green: string;
  greenLight: string;
  greenDark: string;
  dark: string;
  amber: string;
  amberLight: string;
  red: string;
  redLight: string;
  blue: string;
  blueLight: string;
  gray: string;
  white: string;
  textPrimary: string;
  textSecondary: string;
  border: string;
  card: string;
  background: string;
  headerBg: string;
  inputBg: string;
  tabBarBg: string;
  tabBarBorder: string;
  tabActive: string;
  tabInactive: string;
  statusBar: 'light' | 'dark';
  shadow: string;
}

export const lightColors: ThemeColors = {
  green: '#1D9E75',
  greenLight: '#E1F5EE',
  greenDark: '#0F6E56',
  dark: '#1a1a18',
  amber: '#854F0B',
  amberLight: '#FAEEDA',
  red: '#791F1F',
  redLight: '#FCEBEB',
  blue: '#0C447C',
  blueLight: '#E6F1FB',
  gray: '#F7F6F2',
  white: '#ffffff',
  textPrimary: '#1a1a18',
  textSecondary: '#5F5E5A',
  border: '#D8D5CC',
  card: '#ffffff',
  background: '#F7F6F2',
  headerBg: '#1a1a18',
  inputBg: '#F7F6F2',
  tabBarBg: '#ffffff',
  tabBarBorder: '#E8E5DC',
  tabActive: '#1D9E75',
  tabInactive: '#B0AEA6',
  statusBar: 'light',
  shadow: '#000000',
};

export const darkColors: ThemeColors = {
  green: '#22C990',
  greenLight: '#0D3B2E',
  greenDark: '#2EDBA8',
  dark: '#0D0D0C',
  amber: '#D4922A',
  amberLight: '#2A2012',
  red: '#E85555',
  redLight: '#3B1515',
  blue: '#4A9ADE',
  blueLight: '#0F2236',
  gray: '#141413',
  white: '#0D0D0C',
  textPrimary: '#EDECEA',
  textSecondary: '#9A9890',
  border: '#2A2926',
  card: '#1A1918',
  background: '#141413',
  headerBg: '#0D0D0C',
  inputBg: '#1A1918',
  tabBarBg: '#1A1918',
  tabBarBorder: '#2A2926',
  tabActive: '#22C990',
  tabInactive: '#5F5E5A',
  statusBar: 'light',
  shadow: '#000000',
};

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
      if (saved === 'light' || saved === 'dark' || saved === 'system') {
        setModeState(saved);
      }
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
