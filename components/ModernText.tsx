import React from 'react';
import { Text as RNText, TextProps, StyleSheet } from 'react-native';
import { useColorScheme } from '@/hooks/useColorScheme';

type TextVariant = 'displayLarge' | 'displayMedium' | 'displaySmall' | 'headlineLarge' | 'headlineMedium' | 'headlineSmall' | 'titleLarge' | 'titleMedium' | 'titleSmall' | 'bodyLarge' | 'bodyMedium' | 'bodySmall' | 'labelLarge' | 'labelMedium' | 'labelSmall';
type TextAlign = 'left' | 'center' | 'right' | 'justify';

interface ModernTextProps extends TextProps {
  variant?: TextVariant;
  weight?: 'light' | 'regular' | 'medium' | 'semibold' | 'bold';
  color?: 'primary' | 'secondary' | 'tertiary' | 'error' | 'onBackground' | 'onSurface' | 'custom';
  customColor?: string;
  align?: TextAlign;
  lineHeight?: number;
  children: React.ReactNode;
  accessibilityRole?: 'header' | 'text';
}

export const ModernText: React.FC<ModernTextProps> = ({
  variant = 'bodyMedium',
  weight = 'regular',
  color = 'onSurface',
  customColor,
  align = 'left',
  lineHeight,
  style,
  children,
  accessibilityRole,
  ...props
}) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  // Material Design 3 type scale
  const typeScale = {
    displayLarge: { fontSize: 57, lineHeight: 64 },
    displayMedium: { fontSize: 45, lineHeight: 52 },
    displaySmall: { fontSize: 36, lineHeight: 44 },
    headlineLarge: { fontSize: 32, lineHeight: 40 },
    headlineMedium: { fontSize: 28, lineHeight: 36 },
    headlineSmall: { fontSize: 24, lineHeight: 32 },
    titleLarge: { fontSize: 22, lineHeight: 28 },
    titleMedium: { fontSize: 16, lineHeight: 24 },
    titleSmall: { fontSize: 14, lineHeight: 20 },
    bodyLarge: { fontSize: 16, lineHeight: 24 },
    bodyMedium: { fontSize: 14, lineHeight: 20 },
    bodySmall: { fontSize: 12, lineHeight: 16 },
    labelLarge: { fontSize: 14, lineHeight: 20 },
    labelMedium: { fontSize: 12, lineHeight: 16 },
    labelSmall: { fontSize: 11, lineHeight: 16 },
  };

  const fontWeights = {
    light: '300',
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  } as const;

  const colorPalette = {
    light: {
      primary: 'rgb(0, 0, 0)',
      secondary: 'rgb(121, 89, 0)',
      tertiary: 'rgb(0, 104, 116)',
      error: 'rgb(186, 26, 26)',
      onBackground: 'rgb(32, 26, 25)',
      onSurface: 'rgb(32, 26, 25)',
    },
    dark: {
      primary: 'rgb(255, 255, 255)',
      secondary: 'rgb(248, 189, 42)',
      tertiary: 'rgb(79, 216, 235)',
      error: 'rgb(255, 180, 171)',
      onBackground: 'rgb(237, 224, 222)',
      onSurface: 'rgb(237, 224, 222)',
    },
  };

  const palette = isDark ? colorPalette.dark : colorPalette.light;
  const scale = typeScale[variant];

  const textColor = customColor ? customColor : palette[color as keyof typeof palette] || palette.onSurface;

  const textStyle = {
    fontSize: scale.fontSize,
    lineHeight: lineHeight || scale.lineHeight,
    fontWeight: fontWeights[weight],
    color: textColor,
    textAlign: align as any,
  };

  return (
    <RNText 
      style={[textStyle, style]} 
      accessibilityRole={accessibilityRole}
      {...props}
    >
      {children}
    </RNText>
  );
};

export default ModernText;
