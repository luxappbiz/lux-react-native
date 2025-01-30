
import { useColorScheme, StyleSheet, View, Text, Image, Pressable } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

export default function ConversationItem({ conversation, navigation }) {
  const theme = useColorScheme();
  function viewMessages() {
    navigation.navigate('ConversationScreen', {
      conversation_id: parseInt(conversation.id),
      conversation: conversation,
    });
  }
  function timeAgo(dateString) {
    const now = new Date();
    const date = new Date(dateString);
    // Calculate the difference in milliseconds
    const diffMs = now - date;
    const diffSecs = Math.round(diffMs / 1000);
    const diffMins = Math.round(diffSecs / 60);
    const diffHours = Math.round(diffMins / 60);
    const diffDays = Math.round(diffHours / 24);
    if (diffMins < 1) {
      return 'Now';
      // return `${diffSecs}s ago`;
    } else if (diffHours < 1) {
      return `${diffMins}m ago`;
    } else if (diffDays < 1) {
      return `${diffHours}hr ago`;
    } else {
      const days = Math.floor(diffDays);
      const remainingHours = diffHours % 24;
      if (remainingHours > 0) {
        return `${days}d ${remainingHours}hr ago`;
      } else {
        return `${days}d ago`;
      }
    }
  }
  const text_color = (theme == 'dark' ? '#fff' : '#000');
  const font_weight = (conversation.messages_unread_count > 0 ? 'bold' : 'normal');
  return (
    <Pressable style={[
      styles.item,
      {
        backgroundColor: (theme == 'dark' ? '#000' : '#fff'),
        borderWidth: (conversation.messages_unread_count > 0 ? 2 : 1 ),
      },
    ]} onPress={viewMessages}>
      <Image
        style={styles.image}
        source={{ uri: conversation.image_url }}
      />
      <View style={styles.itemDetails}>
        <View>
          <Text style={[
            {
              fontWeight: font_weight,
              color: text_color,
            },
            styles.name,
          ]}>{conversation.name}</Text>
          <Text style={{
            fontWeight: font_weight,
            color: text_color,
          }}>{timeAgo(conversation.updated_at)}</Text>
        </View>
        {conversation.messages_unread_count > 0 && (
          <View>
            <Ionicons name="ellipse" style={{ fontSize: 16, color: '#007AFF' }}/>
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 8,
    padding: 8,
    borderRadius: 8,
    borderColor: '#d8d8d8',
  },
  itemDetails: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  image: {
    width: 64,
    height: 64,
    borderRadius: 8,
  },
  name: {
    marginBottom: 4,
  },
});
