import { type TextProps } from 'react-native';
import ModernText from './ModernText';

export type ThemedTextProps = TextProps & {
  lightColor?: string;
  darkColor?: string;
  type?: 'default' | 'title' | 'defaultSemiBold' | 'subtitle' | 'link';
};

export function ThemedText({
  type = 'default',
  children,
  ...rest
}: ThemedTextProps) {
  // Map old ThemedText types to new ModernText variants
  const getVariantAndWeight = (type: string) => {
    switch (type) {
      case 'title':
        return { variant: 'headlineLarge' as const, weight: 'bold' as const };
      case 'subtitle':
        return { variant: 'headlineSmall' as const, weight: 'bold' as const };
      case 'defaultSemiBold':
        return { variant: 'bodyLarge' as const, weight: 'semibold' as const };
      case 'link':
        return { variant: 'bodyLarge' as const, weight: 'regular' as const, color: 'tertiary' as const };
      case 'default':
      default:
        return { variant: 'bodyLarge' as const, weight: 'regular' as const };
    }
  };

  const { variant, weight, color } = getVariantAndWeight(type);

  return (
    <ModernText
      variant={variant}
      weight={weight}
      color={color}
      {...rest}
    >
      {children}
    </ModernText>
  );
}
