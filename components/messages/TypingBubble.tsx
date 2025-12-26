import { useEffect, useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import { Animated } from 'react-native';

const TypingBubble = ({ dotColor = '#fff', size = 12 }) => {
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animate each dot with a staggered delay and looping sequence
    const createDotAnim = (dot, delay) =>
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(dot, { toValue: 1, duration: 350, useNativeDriver: true }),
        Animated.timing(dot, { toValue: 0, duration: 350, useNativeDriver: true }),
      ]);

    const loop = Animated.loop(
      Animated.stagger(200, [
        createDotAnim(dot1, 0),
        createDotAnim(dot2, 0),
        createDotAnim(dot3, 0),
      ])
    );

    loop.start();
    return () => loop.stop();
  }, [dot1, dot2, dot3]);

  return (
    <View style={{ position: 'relative', alignSelf: 'flex-start' }}>
      {/* Main Bubble */}
      <View style={[styles.bubble, { backgroundColor: "#9C27B0" }]}>
        <Animated.View style={[
          styles.dot,
          {
            opacity: dot1.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }),
            backgroundColor: dotColor,
            width: size,
            height: size
          }
        ]} />
        <Animated.View style={[
          styles.dot,
          {
            opacity: dot2.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1] }),
            backgroundColor: dotColor,
            width: size,
            height: size
          }
        ]} />
        <Animated.View style={[
          styles.dot,
          {
            opacity: dot3.interpolate({ inputRange: [0, 1], outputRange: [0.1, 1] }),
            backgroundColor: dotColor,
            width: size,
            height: size
          }
        ]} />
      </View>
      {/* Bubble Tail */}
      <View style={[styles.bubbleTail, { borderTopColor: "#9C27B0" }]} />
    </View>
  );
};

const styles = StyleSheet.create({
  bubble: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: "#9C27B0"
  },
  bubbleTail: {
    position: 'absolute',
    right: 10,
    bottom: -6,
    width: 0,
    height: 0,
    borderTopWidth: 8,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#9C27B0',
  },
  dot: {
    borderRadius: 50,
    marginHorizontal: 3,
  },
});

export default TypingBubble;
