/**
 * Color system following Material Design 3 specifications
 * Supports both light and dark themes automatically
 */

const tintColorLight = '#0a7ea4';
const tintColorDark = '#fff';

// Material Design 3 Light Theme
const LIGHT_THEME = {
  primary: 'rgb(0, 0, 0)',
  onPrimary: 'rgb(255, 255, 255)',
  primaryContainer: 'rgb(255, 218, 213)',
  onPrimaryContainer: 'rgb(65, 0, 1)',
  
  secondary: 'rgb(121, 89, 0)',
  onSecondary: 'rgb(255, 255, 255)',
  secondaryContainer: 'rgb(255, 223, 160)',
  onSecondaryContainer: 'rgb(38, 26, 0)',
  
  tertiary: 'rgb(0, 104, 116)',
  onTertiary: 'rgb(255, 255, 255)',
  tertiaryContainer: 'rgb(151, 240, 255)',
  onTertiaryContainer: 'rgb(0, 31, 36)',
  
  error: 'rgb(186, 26, 26)',
  onError: 'rgb(255, 255, 255)',
  errorContainer: 'rgb(255, 218, 214)',
  onErrorContainer: 'rgb(65, 0, 2)',
  
  background: 'rgb(255, 251, 255)',
  onBackground: 'rgb(32, 26, 25)',
  
  surface: 'rgb(255, 251, 255)',
  onSurface: 'rgb(32, 26, 25)',
  surfaceVariant: 'rgb(245, 221, 218)',
  onSurfaceVariant: 'rgb(83, 67, 65)',
  
  outline: 'rgb(133, 115, 112)',
  outlineVariant: 'rgb(216, 194, 190)',
  
  shadow: 'rgb(0, 0, 0)',
  scrim: 'rgb(0, 0, 0)',
  
  inverseSurface: 'rgb(54, 47, 46)',
  inverseOnSurface: 'rgb(251, 238, 236)',
  inversePrimary: 'rgb(255, 180, 169)',
};

// Material Design 3 Dark Theme
const DARK_THEME = {
  primary: 'rgb(255, 255, 255)',
  onPrimary: 'rgb(0, 0, 0)',
  primaryContainer: 'rgb(147, 0, 4)',
  onPrimaryContainer: 'rgb(255, 218, 213)',
  
  secondary: 'rgb(248, 189, 42)',
  onSecondary: 'rgb(64, 45, 0)',
  secondaryContainer: 'rgb(92, 67, 0)',
  onSecondaryContainer: 'rgb(255, 223, 160)',
  
  tertiary: 'rgb(79, 216, 235)',
  onTertiary: 'rgb(0, 54, 61)',
  tertiaryContainer: 'rgb(0, 79, 88)',
  onTertiaryContainer: 'rgb(151, 240, 255)',
  
  error: 'rgb(255, 180, 171)',
  onError: 'rgb(105, 0, 5)',
  errorContainer: 'rgb(147, 0, 10)',
  onErrorContainer: 'rgb(255, 180, 171)',
  
  background: 'rgb(32, 26, 25)',
  onBackground: 'rgb(237, 224, 222)',
  
  surface: 'rgb(32, 26, 25)',
  onSurface: 'rgb(237, 224, 222)',
  surfaceVariant: 'rgb(83, 67, 65)',
  onSurfaceVariant: 'rgb(216, 194, 190)',
  
  outline: 'rgb(160, 140, 137)',
  outlineVariant: 'rgb(83, 67, 65)',
  
  shadow: 'rgb(0, 0, 0)',
  scrim: 'rgb(0, 0, 0)',
  
  inverseSurface: 'rgb(237, 224, 222)',
  inverseOnSurface: 'rgb(54, 47, 46)',
  inversePrimary: 'rgb(192, 0, 7)',
};

// Legacy color exports for compatibility
export const Colors = {
  light: {
    text: '#11181C',
    background: '#fff',
    tint: tintColorLight,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: '#ECEDEE',
    background: '#151718',
    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorDark,
  },
};

// Export Material Design 3 themes for use with React Native Paper
export const MD3_THEMES = {
  light: LIGHT_THEME,
  dark: DARK_THEME,
};

// Direct exports for theme usage
export { LIGHT_THEME, DARK_THEME };

// Helper to get current theme colors based on color scheme
export const getThemeColors = (colorScheme: 'light' | 'dark' | null) => {
  return colorScheme === 'dark' ? DARK_THEME : LIGHT_THEME;
};

