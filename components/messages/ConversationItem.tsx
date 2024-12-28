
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

  return (
    <Pressable style={[
      styles.item,
      (theme == 'dark' ? { backgroundColor: '#000000' } : { backgroundColor: '#ffffff' }),
      { borderWidth: (conversation.messages_unread_count > 0 ? 2 : 1 ) },
    ]} onPress={viewMessages}>
      <Image
        style={styles.image}
        source={{ uri: conversation.image_url }}
      />
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View>
          <Text style={[
            { fontWeight: (conversation.messages_unread_count > 0 ? 'bold' : 'normal' ) },
            styles.name,
            { color: (theme == 'dark' ? '#ffffff' : '#000000') }
          ]}>{conversation.name}</Text>
          <Text style={[
            { fontWeight: (conversation.messages_unread_count > 0 ? 'bold' : 'normal' ) },
            { color: (theme == 'dark' ? '#ffffff' : '#000000') }
          ]}>{conversation.updated_at}</Text>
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
  image: {
    width: 64,
    height: 64,
    borderRadius: 8,
  },
  name: {
    marginBottom: 4,
  },
});
