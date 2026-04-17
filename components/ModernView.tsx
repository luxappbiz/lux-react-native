import React from 'react';
import { View as RNView, ViewProps, StyleSheet } from 'react-native';
import { useColorScheme } from '@/hooks/useColorScheme';

type VariantType = 'surface' | 'background' | 'card' | 'none';

interface ModernViewProps extends ViewProps {
  variant?: VariantType;
  padding?: number;
  paddingVertical?: number;
  paddingHorizontal?: number;
  margin?: number;
  marginVertical?: number;
  marginHorizontal?: number;
  gap?: number;
  rounded?: 'none' | 'sm' | 'md' | 'lg' | 'full';
  shadow?: boolean;
  children?: React.ReactNode;
  testID?: string;
}

export const ModernView: React.FC<ModernViewProps> = ({
  variant = 'surface',
  padding,
  paddingVertical,
  paddingHorizontal,
  margin,
  marginVertical,
  marginHorizontal,
  gap = 0,
  rounded = 'md',
  shadow = false,
  style,
  children,
  testID,
  ...props
}) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const colors = {
    light: {
      surface: 'rgb(255, 251, 255)',
      background: 'rgb(255, 251, 255)',
      card: 'rgb(255, 251, 255)',
    },
    dark: {
      surface: 'rgb(32, 26, 25)',
      background: 'rgb(32, 26, 25)',
      card: 'rgb(32, 26, 25)',
    },
  };

  const palette = isDark ? colors.dark : colors.light;
  const backgroundColor = variant !== 'none' ? palette[variant] : 'transparent';

  const borderRadiusMap = {
    none: 0,
    sm: 4,
    md: 8,
    lg: 12,
    full: 9999,
  };

  const viewStyle = {
    backgroundColor,
    padding: padding,
    paddingVertical: paddingVertical ?? padding,
    paddingHorizontal: paddingHorizontal ?? padding,
    margin,
    marginVertical,
    marginHorizontal,
    gap,
    borderRadius: borderRadiusMap[rounded],
    ...(shadow && {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    }),
  };

  return (
    <RNView style={[viewStyle, style]} testID={testID} {...props}>
      {children}
    </RNView>
  );
};

export default ModernView;
