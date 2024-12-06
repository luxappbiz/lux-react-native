import { useState } from 'react';
import { Video, AVPlaybackStatus } from 'expo-av';
import { View, StyleSheet } from 'react-native';

const VideoPlayer = ({ videoUrl }) => {
  const [status, setStatus] = useState<AVPlaybackStatus>();

  return (
    <View style={styles.container}>
      <Video
        source={{ uri: videoUrl }}
        style={styles.video}
        useNativeControls
        resizeMode="contain"
        isLooping
        onPlaybackStatusUpdate={status => setStatus(() => status)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  video: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
});

export default VideoPlayer;