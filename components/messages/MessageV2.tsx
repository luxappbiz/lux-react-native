import { useState } from 'react';
import { useColorScheme, Text, View, StyleSheet, Pressable } from 'react-native';

import MessageOptions from '@/components/messages/MessageOptions';

export default function Message ({ data, sender, message, isCurrentUser }) {
  const theme = useColorScheme();
  const [showOptions, setShowOptions] = useState(false);
  const [showEmojis, setShowEmojis] = useState(false);
  const textStyle = isCurrentUser ? styles.currentUserText : styles.otherUserText;

  const emojis = ['😀', '😂', '😍', '😢', '👍', '🙏'];
  const options = isCurrentUser ? [
    { id: '1', label: 'Edit', value: 'edit' },
    { id: '2', label: 'Delete', value: 'delete' },
    { id: '3', label: 'Copy', value: 'copy' },
  ] : [
    { id: '3', label: 'Copy', value: 'copy' },
    { id: '4', label: 'Mark Unread', value: 'mark_unread' },
  ];

  const handleLongPress = () => {
    // setShowEmojis(true);
    setShowOptions(true);
  };

  const closeAll = () => {
    // setShowEmojis(false);
    setShowOptions(false);
  };

  function confirmSelectedOption(value) {
    console.log('do something', value);
  }

  return (
    <View style={[
      styles.bubbleContainer, 
      { alignItems: isCurrentUser ? 'flex-end' : 'flex-start' }
    ]}>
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
      {showOptions && (
        <MessageOptions 
          visible={showOptions} 
          defaultSelected={0} 
          options={options}
          onConfirm={confirmSelectedOption}
          onCancel={() => {
            setShowOptions(false);
          }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  bubbleContainer: {
    flex: 1,
    position: 'relative',
    top: 0,
    marginVertical: 4,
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
