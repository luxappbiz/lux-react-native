import { useState } from 'react';
import { useColorScheme, Text, View, StyleSheet, Pressable } from 'react-native';
import { Menu, MenuOptions, MenuOption, MenuTrigger } from 'react-native-popup-menu';

export default function Message ({ data, sender, message, isCurrentUser }) {
  const theme = useColorScheme();
  const [showOptions, setShowOptions] = useState(false);
  const [showEmojis, setShowEmojis] = useState(false);
  const textStyle = isCurrentUser ? styles.currentUserText : styles.otherUserText;

  const emojis = ['😀', '😂', '😍', '😢', '👍', '🙏'];
  const options = [
    { id: '1', label: 'Edit' },
    { id: '2', label: 'Delete' },
    { id: '3', label: 'Copy' },
  ];

  const handleLongPress = () => {
    setShowOptions(true);
    setShowEmojis(true);
  };

  const closeAll = () => {
    setShowOptions(false);
    setShowEmojis(false);
  };

  return (
    <View style={[styles.bubbleContainer, { alignItems: isCurrentUser ? 'flex-end' : 'flex-start' }]}>
      {showOptions && (
        <Menu opened={true} onBackdropPress={closeAll}>
          <MenuTrigger />
          <MenuOptions>
            {options.map((option) => (
              <MenuOption key={option.id} onSelect={closeAll}>
                <Text>{option.label}</Text>
              </MenuOption>
            ))}
          </MenuOptions>
        </Menu>
      )}
      {/*showEmojis && (
        <Modal 
          transparent={true} 
          visible={showEmojis} 
          onRequestClose={closeAll}
        >
          <Pressable style={styles.emojiBackground} onPress={closeAll}>
            <View style={styles.emojiListContainer}>
              <FlatList
                horizontal
                data={emojis}
                renderItem={({ item }) => (
                  <TouchableOpacity style={styles.emojiItem} onPress={() => { closeAll(); }}>
                    <Text>{item}</Text>
                  </TouchableOpacity>
                )}
                keyExtractor={(item, index) => index.toString()}
              />
            </View>
          </Pressable>
        </Modal>
      )*/}
      <Pressable style={[
        (isCurrentUser ? styles.currentUserBubble : styles.otherUserBubble),
        styles.bubble,
      ]} onLongPress={handleLongPress}>
        <Text style={textStyle}>{message}</Text>
      </Pressable>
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
  },
  otherUserBubble: {
    backgroundColor: '#fff',
    alignSelf: 'flex-start',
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
  emojiBackground: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  emojiListContainer: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  emojiItem: {
    padding: 10,
  },
});
