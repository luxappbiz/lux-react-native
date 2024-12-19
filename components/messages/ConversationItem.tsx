
import { StyleSheet, View, Text, Image, Pressable } from 'react-native';

export default function ConversationItem({ conversation, navigation }) {
  function viewMessages() {
    navigation.navigate('ConversationScreen', {
      conversation_id: parseInt(conversation.id),
    });
  }

  return (
    <Pressable style={styles.item} onPress={viewMessages}>
      <Image
        style={styles.image}
        source={{ uri: conversation.image.url }}
      />
      <View>
        <Text style={styles.name}>{conversation.name}{/*conversation.created_at*/}</Text>
        <Text style={styles.preview}>Messages Preview</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 8,
    backgroundColor: '#ffffff',
    padding: 8,
    borderRadius: 8,
    borderColor: '#d8d8d8',
    borderWidth: 1,
  },
  image: {
    width: 64,
    height: 64,
    borderRadius: 8,
  },
  name: {
    marginBottom: 4,
  },
  preview: {
    fontSize: 12,
  },
});
