import {useEffect, useRef} from 'react';
import { View, StyleSheet, Animated } from 'react-native';
// import LinearGradient from 'react-native-linear-gradient'; // Did not work

const SkeletonLoader = ({ width, height, borderRadius = 4, style = {} }) => {
  const shimmerTranslate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const shimmerAnimation = Animated.loop(
      Animated.timing(shimmerTranslate, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      })
    );
    shimmerAnimation.start();

    return () => shimmerAnimation.stop();
  }, [shimmerTranslate]);

  const shimmerInterpolation = shimmerTranslate.interpolate({
    inputRange: [0, 1],
    outputRange: [-150, 150],
  });

  return (
    <View style={[styles.container, { width, height, borderRadius }, style]}>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            transform: [{ translateX: shimmerInterpolation }],
          },
        ]}
      >
        <View style={styles.innerContainer}></View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#e0e0e0',
    overflow: 'hidden',
  },
  innerContainer: {
    height: "100%",
    backgroundColor: '#ddd',    
  },
});

export default SkeletonLoader;
