
// import { useState } from 'react';
import { Pressable, View, FlatList, TouchableOpacity, Text, StyleSheet } from 'react-native';

const MessageEmojis = ({ showEmojis, emojis, handleSelect, myEmoji }) => {
  // const theme = useColorScheme();

  function onHandleSelect(value) {
    handleSelect(value);
  }

  return (
    <View style={[
      styles.emojisContainer,
      showEmojis ? {display: 'flex'} : {display: 'none'},
    ]}>
      <View style={styles.emojisList}>
        <FlatList
          horizontal
          data={emojis}
          renderItem={({ item }) => (
            <Pressable style={[
                styles.emojiItem,
                (myEmoji != null && myEmoji == item ? styles.emojiItemDisabled : styles.emojiItemNotDisabled),
              ]} 
              onPress={() => { onHandleSelect(item); }} 
              disabled={myEmoji == item}
            >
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
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    flexDirection: 'row',
    borderRadius: 32,
  },
  emojiItem: {
    padding: 8,
  },
  emojiItemDisabled: {
    opacity: 0.5,
  },
});
