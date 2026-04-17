import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle, TextStyle, ActivityIndicator, View } from 'react-native';
import { useColorScheme } from '@/hooks/useColorScheme';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'outline' | 'error';
type ButtonSize = 'small' | 'medium' | 'large';

interface ModernButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: string;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
}

export const ModernButton: React.FC<ModernButtonProps> = ({
  label,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  fullWidth = false,
  style,
  textStyle,
  icon,
  accessibilityLabel,
  accessibilityHint,
  testID,
}) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  // Color palette
  const colors = {
    light: {
      primary: { bg: 'rgb(0, 0, 0)', text: 'rgb(255, 255, 255)' },
      secondary: { bg: 'rgb(255, 223, 160)', text: 'rgb(121, 89, 0)' },
      tertiary: { bg: 'rgb(151, 240, 255)', text: 'rgb(0, 104, 116)' },
      outline: { bg: 'transparent', text: 'rgb(0, 0, 0)', border: 'rgb(133, 115, 112)' },
      error: { bg: 'rgb(186, 26, 26)', text: 'rgb(255, 255, 255)' },
      disabled: { bg: 'rgba(0, 0, 0, 0.12)', text: 'rgba(0, 0, 0, 0.38)' },
    },
    dark: {
      primary: { bg: 'rgb(255, 255, 255)', text: 'rgb(0, 0, 0)' },
      secondary: { bg: 'rgb(92, 67, 0)', text: 'rgb(248, 189, 42)' },
      tertiary: { bg: 'rgb(0, 79, 88)', text: 'rgb(79, 216, 235)' },
      outline: { bg: 'transparent', text: 'rgb(255, 255, 255)', border: 'rgb(160, 140, 137)' },
      error: { bg: 'rgb(147, 0, 10)', text: 'rgb(255, 180, 171)' },
      disabled: { bg: 'rgba(255, 255, 255, 0.12)', text: 'rgba(255, 255, 255, 0.38)' },
    },
  };

  const palette = isDark ? colors.dark : colors.light;
  const variantColor = palette[variant] || palette.primary;

  const sizeStyles = {
    small: { paddingVertical: 8, paddingHorizontal: 12, fontSize: 12 },
    medium: { paddingVertical: 12, paddingHorizontal: 16, fontSize: 14 },
    large: { paddingVertical: 16, paddingHorizontal: 24, fontSize: 16 },
  };

  const buttonSize = sizeStyles[size];

  const buttonStyle: ViewStyle = {
    backgroundColor: disabled ? variantColor.bg : variantColor.bg,
    opacity: disabled ? 0.6 : 1,
    borderRadius: 8,
    paddingVertical: buttonSize.paddingVertical,
    paddingHorizontal: buttonSize.paddingHorizontal,
    width: fullWidth ? '100%' : 'auto',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    ...(variant === 'outline' && { borderWidth: 1, borderColor: variantColor.border }),
    ...style,
  };

  const textColor = disabled
    ? palette.disabled.text
    : variant === 'outline'
      ? variantColor.text
      : variantColor.text;

  const textStl: TextStyle = {
    color: textColor,
    fontSize: buttonSize.fontSize,
    fontWeight: '600',
    ...textStyle,
  };

  return (
    <TouchableOpacity
      style={buttonStyle}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={disabled ? 1 : 0.7}
      accessibilityLabel={accessibilityLabel || label}
      accessibilityHint={accessibilityHint}
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading }}
      testID={testID}
    >
      {loading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          {icon && (
            <MaterialCommunityIcons 
              name={icon} 
              size={buttonSize.fontSize + 4} 
              color={textColor}
            />
          )}
          <Text style={textStl}>{label}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

export default ModernButton;
