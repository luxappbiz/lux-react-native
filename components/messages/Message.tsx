import { useState, useEffect, useContext } from 'react';
import { useColorScheme, Text, View, StyleSheet, Pressable } from 'react-native';
import axios from 'axios';
import { UserContext } from '../../app/context/user-context';

import MessageEmojis from '@/components/messages/MessageEmojis';
import MessageOptions from '@/components/messages/MessageOptions';

// import { convertDateTimeTo12HourTime } from '@/constants/Utilities';

export default function Message ({ data, message, currentUserID, focus, setFocus, onSelectOption }) {
  const theme = useColorScheme();
  const _userContext = useContext(UserContext);
  const [showOptions, setShowOptions] = useState(false);
  const [showEmojis, setShowEmojis] = useState(false);
  const [reactions, setReactions] = useState([]);
  const [myReaction, setMyReaction] = useState(null);
  const isCurrentUser = data.user_id == currentUserID;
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

  useEffect(() => {
    const temp_my_reaction = reactions.find(reaction => reaction.user_id == currentUserID);
    setMyReaction(temp_my_reaction ? temp_my_reaction.emoji : null);
  }, [reactions]);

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
    let new_reactions = [];
    if (reactions.length == 0) {
      new_reactions = [
        {"user_id": currentUserID, "emoji": this_emoji},
      ];
    } else if (reactions.length > 0) {
      let user_has_existing_reaction = false;
      // Update existing user reaction if exists
      reactions.map((reaction) => {
        if (reaction.user_id == currentUserID) {
          reaction.emoji = this_emoji;
          user_has_existing_reaction = true;
        }
      });
      if (user_has_existing_reaction) {
        new_reactions = reactions
      } else {
        new_reactions = [
          ...reactions,
          {"user_id": currentUserID, "emoji": this_emoji},
        ];
      }
    }
    const api_url = process.env.EXPO_PUBLIC_API_BASE_URL + `/wp-json/lux/v1/conversations/${data.conversation_id}/messages/${data.id}`;
    try {
      axios.put(api_url,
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
        setReactions(new_reactions);
        // setMyReaction(this_emoji);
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
      resetFocus();
    }
  }

  return (
    <View style={[
      // (!showTimestamp ? styles.bubbleContainer : styles.bubbleContainerTimestamp), 
      { alignItems: isCurrentUser ? 'flex-end' : 'flex-start' },
      (reactions.length > 0 ? styles.bubbleHasReaction : styles.bubbleNoReaction),
    ]}>
      {(showEmojis && (focus != 0 && focus == data.id)) && (
        <MessageEmojis showEmojis={showEmojis} emojis={emojis} handleSelect={onEmojiSelect} myEmoji={myReaction}/>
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
      {/*showTimestamp && (
        <View style={styles.timestampContainer}>
          <Text style={[
            styles.timestampText,
            (isCurrentUser ? styles.currentUserText : styles.otherUserText),
            { color: (theme == 'dark' ? '#fff' : '#000') }
          ]}>{convertDateTimeTo12HourTime(data.updated_at)}</Text>
        </View>
      )*/}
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
    marginBottom: 4,
  },
  bubbleContainerTimestamp: {
    flex: 1,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    columnGap: 16,
    marginBottom: 16,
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
  bubbleHasReaction: {
    marginBottom: 24,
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
    position: 'absolute',
    flexDirection: 'row',
    columnGap: 4,
    left: 16,
    bottom: -20,
  },
  reaction: {
    padding: 4,
    borderRadius: '50%',
  },
  currentUserReaction: {
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    backgroundColor: '#fff',
  },
  otherUserReaction: {
    // backgroundColor: 'rgba(0, 122, 255, 0.5)',
    backgroundColor: '#007AFF',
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
