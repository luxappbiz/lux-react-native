import { useState, useEffect, useContext } from 'react';
import { useColorScheme, Text, View, StyleSheet, Pressable } from 'react-native';
import axios from 'axios';
import { UserContext } from '../../app/context/user-context';

import MessageEmojis from '@/components/messages/MessageEmojis';
import MessageOptions from '@/components/messages/MessageOptions';

import { convertDateTimeTo12HourTime } from '@/constants/Utilities';

export default function Message ({ data, sender_user_id, message, isCurrentUser, showTimestamp, focus, setFocus, onSelectOption }) {
  const theme = useColorScheme();
  const _userContext = useContext(UserContext);
  const [showOptions, setShowOptions] = useState(false);
  const [showEmojis, setShowEmojis] = useState(false);
  const [reactions, setReactions] = useState([]);
  const textStyle = isCurrentUser ? styles.currentUserText : styles.otherUserText;

  const emojis = ['❤️', '👍', '👎', '😂', '😀', '😍', '😢', '👋', '🙏', '‼️', '💯', '️‍🔥'];
  const options = isCurrentUser ? [
    // { id: '1', label: 'Edit', value: 'edit' },
    { id: '2', label: 'Delete', value: 'delete' },
    { id: '3', label: 'Copy', value: 'copy' },
  ] : [
    { id: '3', label: 'Copy', value: 'copy' },
    // { id: '4', label: 'Mark Unread', value: 'mark_unread' },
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
    setFocus(data.id);
    setShowEmojis(true);
    setShowOptions(true);
  };

  const resetFocus = () => {
    setShowEmojis(false);
    setShowOptions(false);
    setFocus(0);
  };

  const onEmojiSelect = async (this_emoji: string) => {
    let reaction_exists = false;
    let new_reactions = [];
    if (reactions.length > 0) {
      new_reactions = reactions.map((reaction) => {
        if (reaction.user_id == sender_user_id) {
          reaction_exists = true;
          return {
            'user_id': sender_user_id,
            'emoji': this_emoji
          };
        }
        return reaction;
      });
    }
    if (!reaction_exists) {
      new_reactions = [
        ...reactions,
        {"user_id": sender_user_id, "emoji": this_emoji},
      ];
    }
    const api_url = process.env.EXPO_PUBLIC_API_BASE_URL + `/wp-json/lux/v1/conversations/${data.conversation_id}/messages/${data.id}`;
    try {
      const res = axios.put(api_url,
        {
          "message": message,
          "reactions": JSON.stringify(new_reactions),
        },
        {
          headers: {
            'Authorization': 'Basic ' + btoa(_userContext.user.user_login + ":" + _userContext.userApplicationPassword)
          },
        }
      ).then((res) => {
        // setReactions((prevItems) => [...prevItems, {
        //   "user_id": sender_user_id, "emoji": this_emoji
        // }]);
        setReactions(new_reactions);
        resetFocus();
      }).catch((err) => {
        console.error(err);
        resetFocus();
      });
    } catch (err) {
      console.error(`On PUT Message ${data.id}:`, err);
    }
  }

  const selectOption = (value: string) => {
    onSelectOption(data, value);
    if (value == 'edit') {
      setShowEmojis(false);
      setShowOptions(false);
    } else if (value == 'delete') {
      console.log('delete');
      /*
      await axios.delete(process.env.EXPO_PUBLIC_API_BASE_URL + `/wp-json/lux/v1/conversations/${data.conversation_id}/messages/${data.id}`,
        {
          headers: {
            'Authorization': 'Basic ' + btoa(_userContext.user.user_login + ":" + _userContext.userApplicationPassword)
          },
        }
      ).then((res) => {
        console.log('message delete res', res);
      }).catch((err) => {
        console.error(err);
      });
      */
      // to do: update conversation state messages use .filter to remove the message.id from array
      resetFocus();
    }
  }

  return (
    <View style={[
      (!showTimestamp ? styles.bubbleContainer : styles.bubbleContainerTimestamp), 
      { alignItems: isCurrentUser ? 'flex-end' : 'flex-start' },
    ]}>
      {(showEmojis && (focus != 0 && focus == data.id)) && (
        <MessageEmojis showEmojis={showEmojis} emojis={emojis} handleSelect={onEmojiSelect}/>
      )}
      <Pressable style={[
        styles.bubble,
        focus !== 0 && (focus === data.id ? styles.bubbleFocused : styles.bubbleNotFocused),
        isCurrentUser ? styles.currentUserBubble : styles.otherUserBubble,
      ]} onLongPress={handleLongPress}>
        <Text style={textStyle}>{message}</Text>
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
        <View style={isCurrentUser ? styles.tailRight : styles.tailLeft} />
      </Pressable>
      {showTimestamp && (
        <View style={styles.timestampContainer}>
          <Text style={[
            styles.timestampText,
            (isCurrentUser ? styles.currentUserText : styles.otherUserText),
            { color: (theme == 'dark' ? '#fff' : '#000') }
          ]}>{convertDateTimeTo12HourTime(data.updated_at)}</Text>
        </View>
      )}
      {(showOptions && (focus != 0 && focus == data.id)) && (
        <MessageOptions 
          show={showOptions} 
          options={options}
          onSelect={selectOption}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  bubbleContainer: {
    flex: 1,
    marginVertical: 4,
  },
  bubbleContainerTimestamp: {
    flex: 1,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    columnGap: 16,
    marginVertical: 4,
  },
  bubble: {
    position: 'relative',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  bubbleFocused: {
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  bubbleNotFocused: {
    opacity: 0.5,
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
  tailRight: {
    position: 'absolute',
    width: 0,
    height: 0,
    borderTopWidth: 16,
    borderTopColor: '#007AFF',
    borderLeftWidth: 16,
    borderLeftColor: 'transparent',
    right: 0,
    bottom: 0,
  },
  tailLeft: {
    position: 'absolute',
    width: 0,
    height: 0,
    borderTopWidth: 16,
    borderTopColor: '#fff',
    borderRightWidth: 16,
    borderRightColor: 'transparent',
    left: 0,
    bottom: 0,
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
  timestampContainer: {
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  timestampText: {
    fontSize: 10,
    color: '#888',
  },
});
