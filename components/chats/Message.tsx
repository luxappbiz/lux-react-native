
import { Text, View, StyleSheet } from 'react-native';

export default function Message ({ sender, message, isCurrentUser }: { sender: string, message: string, isCurrentUser: boolean }) {
  const textStyle = isCurrentUser ? styles.currentUserText : styles.otherUserText;

  return (
    <View style={[styles.bubbleContainer, { alignItems: isCurrentUser ? 'flex-end' : 'flex-start' }]}>
      <View style={[
        (isCurrentUser ? styles.currentUserBubble : styles.otherUserBubble),
        styles.bubble,
      ]}>
        <Text style={textStyle}>{message}</Text>
      </View>
      <Text style={styles.timestamp}>{sender} - {new Date().toLocaleTimeString().substr(0, 5)}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  bubbleContainer: {
    marginVertical: 5,
  },
  bubble: {
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  currentUserBubble: {
    backgroundColor: '#007AFF',
    alignSelf: 'flex-end',
    marginRight: 10,
  },
  otherUserBubble: {
    backgroundColor: '#f0f0f0',
    alignSelf: 'flex-start',
    marginLeft: 10,
  },
  currentUserText: {
    color: 'white',
  },
  otherUserText: {
    color: 'black',
  },
  timestamp: {
    fontSize: 10,
    color: '#888',
    marginTop: 2,
    alignSelf: 'flex-end',
  },
});
