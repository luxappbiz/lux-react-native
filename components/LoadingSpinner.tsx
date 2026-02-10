import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Animated, useColorScheme } from 'react-native';

const LoadingSpinner = () => {
  const theme = useColorScheme();
  const isDark = theme === 'dark';

  const [shimmerAnims] = useState([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]);

  useEffect(() => {
    shimmerAnims.forEach((anim, index) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(index * 150),
          Animated.timing(anim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    });
  }, []);

  const renderSkeletonCard = (index: number) => {
    const opacity = shimmerAnims[index % 3].interpolate({
      inputRange: [0, 1],
      outputRange: [0.3, 0.7],
    });

    const baseColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)';
    const shimmerColor = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';

    return (
      <View
        key={index}
        style={[
          styles.skeletonCard,
          { backgroundColor: isDark ? '#16161e' : '#fff' }
        ]}
      >
        <Animated.View style={[
          styles.skeletonImage,
          { backgroundColor: baseColor, opacity: Animated.add(0.5, Animated.multiply(opacity, 0.5)) }
        ]} />
        <View style={styles.skeletonBody}>
          <Animated.View style={[
            styles.skeletonTitle,
            { backgroundColor: shimmerColor, opacity }
          ]} />
          <Animated.View style={[
            styles.skeletonTitleShort,
            { backgroundColor: shimmerColor, opacity }
          ]} />
          <View style={styles.skeletonFooter}>
            <Animated.View style={[
              styles.skeletonAvatar,
              { backgroundColor: shimmerColor, opacity }
            ]} />
            <Animated.View style={[
              styles.skeletonName,
              { backgroundColor: shimmerColor, opacity }
            ]} />
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {[0, 1, 2].map(renderSkeletonCard)}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 16,
  },
  skeletonCard: {
    borderRadius: 18,
    overflow: 'hidden',
  },
  skeletonImage: {
    width: '100%',
    height: 220,
  },
  skeletonBody: {
    padding: 14,
  },
  skeletonTitle: {
    height: 14,
    borderRadius: 7,
    width: '75%',
    marginBottom: 10,
  },
  skeletonTitleShort: {
    height: 14,
    borderRadius: 7,
    width: '45%',
    marginBottom: 14,
  },
  skeletonFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  skeletonAvatar: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  skeletonName: {
    width: 80,
    height: 10,
    borderRadius: 5,
  },
});

export default LoadingSpinner;
