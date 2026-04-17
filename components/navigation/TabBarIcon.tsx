import React from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { type IconProps } from '@expo/vector-icons/build/createIconSet';
import { type ComponentProps } from 'react';
import { useColorScheme } from '@/hooks/useColorScheme';

export function TabBarIcon({ style, name, ...rest }: IconProps<ComponentProps<typeof Ionicons>['name']> & { name?: string }) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  return (
    <Ionicons
      size={28}
      name={name}
      style={[{ marginBottom: -3 }, style]}
      accessibilityRole="tab"
      {...rest}
    />
  );
}
