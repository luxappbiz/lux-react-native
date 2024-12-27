import { useState, useEffect, useContext } from 'react';
import { useColorScheme, Text, View, StyleSheet, Pressable } from 'react-native';
import axios from 'axios';
import { UserContext } from '../../app/context/user-context';

import MessageEmojis from '@/components/messages/MessageEmojis';
// import MessageOptions from '@/components/messages/MessageOptions';

export default function Message ({ data, sender_user_id, message, isCurrentUser }) {
  const theme = useColorScheme();
  const _userContext = useContext(UserContext);
  const [showOptions, setShowOptions] = useState(false);
  const [showEmojis, setShowEmojis] = useState(false);
  const [reactions, setReactions] = useState([]);
  const textStyle = isCurrentUser ? styles.currentUserText : styles.otherUserText;

  const emojis = ['❤️', '👍', '👎', '😂', '😀', '😍', '😢', '‼️', '️‍🔥', '🙏'];
  const options = isCurrentUser ? [
    { id: '1', label: 'Edit', value: 'edit' },
    { id: '2', label: 'Delete', value: 'delete' },
    { id: '3', label: 'Copy', value: 'copy' },
  ] : [
    { id: '3', label: 'Copy', value: 'copy' },
    { id: '4', label: 'Mark Unread', value: 'mark_unread' },
  ];

  useEffect(() => {
    try {
      if (data.reactions != null) {
        setReactions(JSON.parse(data.reactions.trim().replace(/\\"/g, '"')));
      }
    } catch (err) {
      console.error('Failed to parse JSON:', err);
    }
  }, []);

  const handleLongPress = () => {
    setShowEmojis(true);
    // setShowOptions(true);
  };

  const closeAll = () => {
    setShowEmojis(false);
    // setShowOptions(false);
  };

  const onEmojiSelect = async (value: string) => {
    const new_reactions = JSON.stringify([
      ...reactions,
      {"user_id": sender_user_id, "emoji": value},
    ]);
    const api_url = process.env.EXPO_PUBLIC_API_BASE_URL + `/wp-json/lux/v1/conversations/${data.conversation_id}/messages/${data.id}`;
    try {
      const res = axios.put(api_url,
        {
          "message": message,
          "reactions": new_reactions,
        },
        {
          headers: {
            'Authorization': 'Basic ' + btoa(_userContext.user.user_login + ":" + _userContext.userApplicationPassword)
          },
        }
      ).then((res) => {
        setReactions((prevItems) => [...prevItems, {
          "user_id": sender_user_id, "emoji": value
        }]);
        setShowEmojis(false);
      }).catch((err) => {
        console.error(err);
        setShowEmojis(false);
      });
    } catch (err) {
      console.error(`On PUT Message ${data.id}:`, err);
    }
  }

  const confirmSelectedOption = async (value: string) => {
    setShowOptions(false);
    if (value == 'delete') {
      const res = await axios.delete(process.env.EXPO_PUBLIC_API_BASE_URL + `/wp-json/lux/v1/conversations/${data.conversation_id}/messages/${data.id}`,
        {
          headers: {
            'Authorization': 'Basic ' + btoa(_userContext.user.user_login + ":" + _userContext.userApplicationPassword)
          },
        }
      );
      console.log('message delete res', res);
      // to do: update conversation state messages use .filter to remove the message.id from array
    }
  }

  return (
    <View style={[
      styles.bubbleContainer, 
      { alignItems: isCurrentUser ? 'flex-end' : 'flex-start' }
    ]}>
      {showEmojis && (
        <MessageEmojis showEmojis={showEmojis} emojis={emojis} handleSelect={onEmojiSelect}/>
      )}
      <Pressable style={[
        (isCurrentUser ? styles.currentUserBubble : styles.otherUserBubble),
        styles.bubble,
      ]} onLongPress={handleLongPress}>
        <Text style={textStyle}>{message}</Text>
        {/*
        <Text style={[
          styles.timestamp,
          (isCurrentUser ? styles.currentUserText : styles.otherUserText),
        ]}>{data.updated_at}</Text>
        */}
        {reactions.length > 0 && (
          <View style={styles.reactions}>
            {reactions.map((reaction, i) => (
              <View style={[
                styles.reaction,
                (isCurrentUser ? styles.currentUserReaction : styles.otherUserReaction),
              ]} key={i}>
                <Text>{reaction.emoji}</Text>
              </View>
            ))}
          </View>
        )}
      </Pressable>
      {/*showOptions && (
        <MessageOptions 
          visible={showOptions} 
          defaultSelected={0} 
          options={options}
          onConfirm={confirmSelectedOption}
          onCancel={() => {
            setShowOptions(false);
          }}
        />
      )*/}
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
    marginLeft: 16,
  },
  otherUserBubble: {
    backgroundColor: '#fff',
    alignSelf: 'flex-start',
    marginRight: 16,
  },
  reactions: {
    flexDirection: 'row',
    columnGap: 4,
    marginTop: 4,
  },
  reaction: {
    padding: 4,
    borderRadius: '50%',
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  currentUserReaction: {
    backgroundColor: 'rgba(255, 255, 255, 0.5)',    
  },
  otherUserReaction: {
    backgroundColor: 'rgba(0, 122, 255, 0.5)',    
  },
  currentUserText: {
    color: 'white',
  },
  otherUserText: {
    color: 'black',
    alignSelf: 'flex-start',
  },
  timestamp: {
    fontSize: 10,
    color: '#888',
    marginTop: 2,
    alignSelf: 'flex-end',
  },
});
