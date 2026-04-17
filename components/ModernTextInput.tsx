import React, { useState } from 'react';
import { View, TextInput as RNTextInput, Text, ViewStyle, TextStyle, Pressable } from 'react-native';
import { useColorScheme } from '@/hooks/useColorScheme';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

interface ModernTextInputProps {
  label?: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  secureTextEntry?: boolean;
  editable?: boolean;
  multiline?: boolean;
  numberOfLines?: number;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  error?: string;
  helper?: string;
  icon?: string;
  rightIcon?: string;
  onRightIconPress?: () => void;
  containerStyle?: ViewStyle;
  disabled?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  autoCorrect?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
}

export const ModernTextInput: React.FC<ModernTextInputProps> = ({
  label,
  placeholder,
  value,
  onChangeText,
  secureTextEntry = false,
  editable = true,
  multiline = false,
  numberOfLines = 1,
  keyboardType = 'default',
  error,
  helper,
  icon,
  rightIcon,
  onRightIconPress,
  containerStyle,
  disabled = false,
  autoCapitalize = 'sentences',
  autoCorrect = true,
  accessibilityLabel,
  accessibilityHint,
  testID,
}) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [isFocused, setIsFocused] = useState(false);

  const colors = {
    light: {
      text: 'rgb(32, 26, 25)',
      placeholder: 'rgba(83, 67, 65, 0.6)',
      background: 'rgb(245, 221, 218)',
      border: 'rgb(133, 115, 112)',
      focused: 'rgb(0, 0, 0)',
      error: 'rgb(186, 26, 26)',
    },
    dark: {
      text: 'rgb(237, 224, 222)',
      placeholder: 'rgba(216, 194, 190, 0.6)',
      background: 'rgb(83, 67, 65)',
      border: 'rgb(160, 140, 137)',
      focused: 'rgb(255, 255, 255)',
      error: 'rgb(255, 180, 171)',
    },
  };

  const palette = isDark ? colors.dark : colors.light;
  const hasError = !!error;

  return (
    <View style={containerStyle}>
      {label && (
        <Text
          style={{
            fontSize: 14,
            fontWeight: '600',
            color: palette.text,
            marginBottom: 8,
          }}
        >
          {label}
        </Text>
      )}

      <View
        style={{
          flexDirection: 'row',
          alignItems: multiline ? 'flex-start' : 'center',
          backgroundColor: disabled ? `${palette.background}80` : palette.background,
          borderRadius: 8,
          borderWidth: 1,
          borderColor: hasError
            ? palette.error
            : isFocused
              ? palette.focused
              : palette.border,
          paddingHorizontal: 12,
          paddingVertical: multiline ? 12 : 0,
          opacity: disabled ? 0.6 : 1,
        }}
      >
        {icon && (
          <MaterialCommunityIcons
            name={icon}
            size={20}
            color={palette.text}
            style={{ marginRight: 8 }}
          />
        )}

        <RNTextInput
          style={{
            flex: 1,
            fontSize: 14,
            color: palette.text,
            paddingVertical: multiline ? 0 : 12,
            paddingHorizontal: 0,
          }}
          placeholder={placeholder}
          placeholderTextColor={palette.placeholder}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          secureTextEntry={secureTextEntry}
          editable={editable && !disabled}
          multiline={multiline}
          numberOfLines={numberOfLines}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          accessibilityLabel={accessibilityLabel || label || placeholder}
          accessibilityHint={accessibilityHint || (error && `Error: ${error}`)}
          accessibilityRole="text"
          accessibilityState={{ disabled: disabled || !editable }}
          testID={testID}
        />

        {rightIcon && (
          <Pressable 
            onPress={onRightIconPress} 
            style={{ padding: 4 }}
            accessibilityLabel="Toggle password visibility"
            accessibilityRole="button"
            testID="toggle-password"
          >
            <MaterialCommunityIcons
              name={rightIcon}
              size={20}
              color={palette.text}
            />
          </Pressable>
        )}
      </View>

      {hasError && (
        <Text
          style={{
            fontSize: 12,
            color: palette.error,
            marginTop: 6,
          }}
        >
          {error}
        </Text>
      )}

      {helper && !hasError && (
        <Text
          style={{
            fontSize: 12,
            color: palette.placeholder,
            marginTop: 6,
          }}
        >
          {helper}
        </Text>
      )}
    </View>
  );
};

export default ModernTextInput;
