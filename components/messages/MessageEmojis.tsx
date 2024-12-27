
// import { useState } from 'react';
import { Pressable, View, FlatList, TouchableOpacity, Text, StyleSheet } from 'react-native';

const MessageEmojis = ({ emojis, closeAll }) => {
  // const theme = useColorScheme();

  function handleSelect(value) {
    console.log('closeAll - do something', value);
    closeAll();
  }

  return (
    <View style={styles.emojisContainer}>
      <View style={styles.emojisList}>
        <FlatList
          horizontal
          data={emojis}
          renderItem={({ item }) => (
            <Pressable style={styles.emojiItem} onPress={() => { handleSelect(item); }}>
              <Text>{item}</Text>
            </Pressable>
          )}
          keyExtractor={(item, index) => index.toString()}
        />
      </View>
    </View>
  );
}

export default MessageEmojis;

const styles = StyleSheet.create({
  emojisContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    marginBottom: 2,
  },
  emojisList: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    borderRadius: 32,
  },
  emojiItem: {
    padding: 8,
  },
});
