
import { useColorScheme, StyleSheet, View, Text, Image, Pressable } from 'react-native';

export default function ConversationItem({ conversation, navigation }) {
  const theme = useColorScheme();
  function viewMessages() {
    navigation.navigate('ConversationScreen', {
      conversation_id: parseInt(conversation.id),
    });
  }

  return (
    <Pressable style={[
      styles.item,
      (theme == 'dark' ? { backgroundColor: '#000000' } : { backgroundColor: '#ffffff' }),
    ]} onPress={viewMessages}>
      <Image
        style={styles.image}
        source={{ uri: conversation.image_url }}
      />
      <View>
        <Text style={[
          styles.name,
          { color: (theme == 'dark' ? '#ffffff' : '#000000') }
        ]}>{conversation.name}</Text>
        <Text style={{ color: (theme == 'dark' ? '#ffffff' : '#000000') }}>Updated {conversation.updated_at}</Text>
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
});
