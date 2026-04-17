import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const LoadingSpinner = () => {
  const [spinAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    // Start the animation when the component mounts
    Animated.loop(
      Animated.timing(
        spinAnim,
        {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true, // Improves performance
        }
      )
    ).start();
  }, []);

  // Interpolate rotation from 0 to 360 degrees
  const spin = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg']
  });

  return (
    <View 
      style={styles.container}
      accessible={true}
      accessibilityLabel="Loading"
      accessibilityRole="progressbar"
    >
      <Animated.View style={[styles.loadingIcon, { transform: [{ rotate: spin }] }]}>
        <Ionicons name="sync-outline" size={128} color="#888" />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 64,
  },
  loadingIcon: {
    // You can adjust the size here if needed
  },
});

export default LoadingSpinner;
