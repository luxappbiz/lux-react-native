import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Animated, useColorScheme, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';

const LoadingSpinner = () => {
  const theme = useColorScheme();
  const isDark = theme === 'dark';
  const [spinAnim] = useState(new Animated.Value(0));
  const [pulseAnim] = useState(new Animated.Value(0.8));

  useEffect(() => {
    Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      })
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.8,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const spin = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg']
  });

  return (
    <View style={styles.container}>
      <BlurView
        intensity={isDark ? 30 : 50}
        tint={isDark ? 'dark' : 'light'}
        style={[
          styles.glassContainer,
          {
            backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.7)',
            borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.06)',
          }
        ]}
      >
        <Animated.View style={[
          styles.loadingIcon,
          { transform: [{ rotate: spin }, { scale: pulseAnim }] }
        ]}>
          <Ionicons
            name="sync-outline"
            size={48}
            color={isDark ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.4)'}
          />
        </Animated.View>
        <Text style={[
          styles.loadingText,
          { color: isDark ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.4)' }
        ]}>
          Loading...
        </Text>
      </BlurView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 48,
  },
  glassContainer: {
    padding: 32,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  loadingIcon: {
    marginBottom: 12,
  },
  loadingText: {
    fontSize: 14,
    fontWeight: '500',
  },
});

export default LoadingSpinner;
