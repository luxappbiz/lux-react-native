import { type ViewProps } from 'react-native';
import ModernView from './ModernView';

export type ThemedViewProps = ViewProps & {
  lightColor?: string;
  darkColor?: string;
};

export function ThemedView({ lightColor, darkColor, ...otherProps }: ThemedViewProps) {
  return <ModernView variant="background" {...otherProps} />;
}
