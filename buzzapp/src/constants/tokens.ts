// BuzzApp v2 Design Tokens
// Re-export from ThemeContext for backward compatibility
// All screens should migrate to useTheme() for dark mode support

export { lightColors as COLORS_LIGHT, darkColors as COLORS_DARK } from '../context/ThemeContext';

// Default to light colors for backward compatibility during migration
export const COLORS = {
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
};

export const CARD = {
  borderRadius: 10,
  borderWidth: 1,
  borderColor: COLORS.border,
  backgroundColor: COLORS.white,
};

export const BUTTON = {
  borderRadius: 6,
  backgroundColor: COLORS.green,
};

export const INPUT = {
  borderRadius: 10,
  borderWidth: 1,
  borderColor: COLORS.border,
  backgroundColor: COLORS.gray,
};

export const AVATAR = {
  borderRadius: 8,
};

export const SECTION_LABEL = {
  fontSize: 9,
  fontWeight: '600' as const,
  color: COLORS.textSecondary,
  letterSpacing: 0.6,
  textTransform: 'uppercase' as const,
  paddingBottom: 6,
  borderBottomWidth: 1,
  borderBottomColor: COLORS.border,
  marginBottom: 10,
};
