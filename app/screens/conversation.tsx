
import { useState, useLayoutEffect, useEffect, useContext, useCallback, useRef, createRef } from 'react';
import { useColorScheme, StyleSheet, ScrollView, View, Text, FlatList, Clipboard, KeyboardAvoidingView, Platform, Animated, Keyboard, Alert, InteractionManager, Pressable } from 'react-native';
import { IconButton, List } from 'react-native-paper';
import axios from 'axios';
import { UserContext } from '../context/user-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import RBSheet from 'react-native-raw-bottom-sheet';

import Message from '@/components/messages/Message';
import CreateMessage from '@/components/messages/CreateMessage';
import ConfirmModal from '@/components/ConfirmModal';

export default function ConversationScreen({route, navigation }) {
  const theme = useColorScheme();
  const _userContext = useContext(UserContext);
  const [loading, setLoading] = useState(true);
  const [conversationID, setConversationID] = useState(null);
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState([]);
  const [paged, setPaged] = useState(0);
  const [showTimestamp, setShowTimestamp] = useState(false);
  const refMessagesList = useRef(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [focus, setFocus] = useState(0); // to do, replace this with focusedMessage
  const [focusedMessage, setFocusedMessage] = useState(null); // to do, this should replace focus, setFocus
  const [createMessageStr, setCreateMessageStr] = useState('');
  const [editMessage, setEditMessage] = useState(null);
  const keyboardHeight = useRef(new Animated.Value(0)).current;
  const refRBSheet = useRef();
  const [confirmModalShow, setConfirmModalShow] = useState(false);
  const [bottomSheetView, setBottomSheetView] = useState('conversation_options');
  const messageEmojis = ['❤️', '👍', '👎', '😂', '😀', '😍', '😢', '👋', '🙏', '‼️', '💯', '️‍🔥'];
  const messageOptions = [
    { id: '1', label: 'Edit', value: 'edit', icon: 'pencil-outline' },
    { id: '2', label: 'Copy', value: 'copy', icon: 'copy-outline' },
    { id: '3', label: 'Mark Unread', value: 'mark_unread', icon: 'mail-unread-outline' },
    { id: '4', label: 'Delete', value: 'delete', icon: 'trash-outline' },
  ];
  const [focusedMessageReactions, setFocusedMessageReactions] = useState([]);
  const [myFocusedMessageReaction, setMyFocusedMessageReaction] = useState(null);

  useEffect(() => {
    if (route.params.conversation_id == null) {
      // Create Conversation
      createConversation(); // if Conversation already exists it returns Conversation ID
    } else {
      setConversationID(route.params.conversation_id);
    }
  }, []);

  useEffect(() => {
    if (conversationID == null) {
      return;
    }
    getMessages(); // Get Messages & Mark Unread Messages as Read
  }, [conversationID, paged]);

  useEffect(() => {
    if (editMessage == null) {
      setFocusedMessage(null);
    }
  }, [editMessage]);

  useEffect(() => {
    if (focusedMessage == null || focusedMessage.reactions == null) {
      return;
    }
    try {
      setFocusedMessageReactions(JSON.parse(focusedMessage.reactions.trim().replace(/\\"/g, '"')));
    } catch (err) {
      console.error('Failed to parse JSON:', err);
    }
  }, [focusedMessage]);

  useEffect(() => {
    const temp_my_reaction = focusedMessageReactions.find(reaction => reaction.user_id == _userContext.user.ID);
    setMyFocusedMessageReaction(temp_my_reaction ? temp_my_reaction.emoji : null);
  }, [focusedMessageReactions]);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: route.params.conversation ? route.params.conversation?.name : 'Conversation',
      headerRight: () => (
        <Ionicons 
          name='ellipsis-vertical-outline' 
          color={theme == 'dark' ? '#fff' : '#000'} 
          onPress={() => {
            setBottomSheetView('conversation_options');
            refRBSheet?.current?.open();
          }}
          size={20}
          style={{ marginRight: 16 }}
        />
      ),
    });
  }, [navigation]);

  const createConversation = async () => {
    try {
      let api_url = process.env.EXPO_PUBLIC_API_BASE_URL + `/wp-json/lux/v1/conversations`;
      const res = await axios.post(api_url,
        {
          'owner_user_id': _userContext.user.ID,
          "conversation_users": `${_userContext.user.ID},${route.params.seller_user_id}`
        },
        {
          headers: {
            'Authorization': 'Basic ' + btoa(_userContext.user.user_login + ":" + _userContext.userApplicationPassword)
          },          
        }
      );
      if (res.data.conversation_id) {
        setConversationID(res.data.conversation_id);
      } else {
        console.error(res.data);
        setErrorMsg('Failed to create conversation.');
      }
      // setLoading(false);
    } catch (error) {
      console.error(error);
      setErrorMsg(error);
    }
  }

  const getMessages = () => {
    const time = new Date().getTime();
    let api_url = process.env.EXPO_PUBLIC_API_BASE_URL + `/wp-json/lux/v1/conversations/${conversationID}/messages?timestamp=${time}`;
    if (paged) {
      api_url += '&paged=' + paged;
    }
    axios.get(api_url, {
      headers: {
        'Authorization': 'Basic ' + btoa(_userContext.user.user_login + ":" + _userContext.userApplicationPassword)
      },
    }).then((res) => {
      if (res.data.messages) {
        const temp_messages = res.data.messages.reverse();
        if (paged) {
          const _prevItems = [...temp_messages, ...messages];
          setMessages(_prevItems);
        } else {
          setMessages(temp_messages);
          setTimeout(() => {
            refMessagesList.current?.scrollToEnd({ animated: true });
          }, 100); 
        }
      }
      setErrorMsg('');
    }).catch((err) => {
      setErrorMsg('Error failed to get messages.');
    }).finally(() => {
      setLoading(false);
    });
  }

  const onSendMessage = async (new_message: string) => {
    if (conversationID !== null) {
      sendMessage(new_message);
    } else {
      // conversationID is null
      await createConversation();
      sendMessage(new_message);
    }
  }

  function getCurrentDateTime() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0'); // January is 0!
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }

  const sendMessage = useCallback( async (new_message_str: string) => {
    setSending(true);
    if (new_message_str.trim() === '') return;
    try {
      const res = await axios.post(process.env.EXPO_PUBLIC_API_BASE_URL + `/wp-json/lux/v1/conversations/${conversationID}/messages`,
        {
          "conversation_id": conversationID,
          "user_id": _userContext.user.ID,
          "message": new_message_str
        },
        {
          headers: {
            'Authorization': 'Basic ' + btoa(_userContext.user.user_login + ":" + _userContext.userApplicationPassword)
          }          
        }
      );
      if (res.data.message_id) {
        const currentDateTime = getCurrentDateTime();
        const new_message = {
          "id": res.data.message_id,
          "conversation_id": conversationID,
          "user_id": _userContext.user.ID,
          "message": new_message_str,
          "attachment_id": null,
          "reactions": null,
          "updated_at": currentDateTime,
          "created_at": currentDateTime,
        };
        setMessages((prevItems) => [...prevItems, new_message]);
      } else {
        console.error(res.data.error);
        // setError(res.data.error);
      }
      setSending(false);
    } catch (error) {
      console.error(error);
      setErrorMsg('Failed to create message.');
      setSending(false);
    }
  }, [conversationID]);

  const messageSelectOption = async (message_obj: any, selectedValue: any) => {
    if (selectedValue == 'edit') {
      setCreateMessageStr(message_obj.message);
      setEditMessage(message_obj);
    } else if (selectedValue == 'copy') {
      Clipboard.setString(message_obj.message);
      Alert.alert('Copied', 'Copied message.');
      resetFocusedMessage();
    } else if (selectedValue == 'mark_unread') {
      Alert.alert('To do', 'Mark Unread');
    } else if (selectedValue == 'delete') {
      await axios.delete(process.env.EXPO_PUBLIC_API_BASE_URL + `/wp-json/lux/v1/conversations/${message_obj.conversation_id}/messages/${message_obj.id}`,
        {
          headers: {
            'Authorization': 'Basic ' + btoa(_userContext.user.user_login + ":" + _userContext.userApplicationPassword)
          },
        }
      ).then((res) => {
        const new_messages = messages.filter(message => parseInt(message.id) != parseInt(message_obj.id));
        setMessages(new_messages);
        resetFocusedMessage();
      }).catch((err) => {
        console.error(err);
        resetFocusedMessage();
      });
    }
  }

  function resetFocusedMessage() {
    setFocus(0);
    setFocusedMessage(null);
    refRBSheet?.current?.close();
  }

  function onBlockPersonClick() {
    refRBSheet?.current?.close();
    setTimeout(() => {
      setConfirmModalShow(true);
    }, 250);
  }

  const handleBlockUser = async () => {
    let user_id_to_block = null;
    if (route.params.seller_user_id) {
      user_id_to_block = route.params.seller_user_id;
    } else if (route.params.conversation.conversation_user_ids) {
      user_id_to_block = route.params.conversation.conversation_user_ids[1];
    } else {
      return false;
    }
    let api_url = process.env.EXPO_PUBLIC_API_BASE_URL + `/wp-json/lux/v1/sellers/${_userContext.user.ID}/blocked`;
    const res = await axios.put(api_url,
      {
        'user_id_to_block': user_id_to_block,
      },
      {
        headers: {
          'Authorization': 'Basic ' + btoa(_userContext.user.user_login + ":" + _userContext.userApplicationPassword),
          'Content-Type': 'application/json',
        },
      }
    );
    if (res.data.success) {
      navigation.navigate('Messages');
    }
  }

  useEffect(() => {
    const keyboardWillShow = (event) => {
      Animated.parallel([
        Animated.timing(keyboardHeight, {
          duration: event.duration || 300, // Default duration if not provided
          toValue: event.endCoordinates.height,
          useNativeDriver: false, // Cannot use native driver for layout animations
        }),
      ]).start();
      if (refMessagesList.current) {
        setTimeout(()=>{
          refMessagesList.current.scrollToEnd({ animated: true }); // this kinda works, not perfect
        },200)
      }
    };
    const keyboardWillHide = (event) => {
      Animated.parallel([
        Animated.timing(keyboardHeight, {
          duration: event.duration || 300,
          toValue: 0,
          useNativeDriver: false,
        }),
      ]).start();
    };
    const keyboardWillShowSub = Keyboard.addListener('keyboardWillShow', keyboardWillShow);
    const keyboardWillHideSub = Keyboard.addListener('keyboardWillHide', keyboardWillHide);
    return () => {
      keyboardWillShowSub.remove();
      keyboardWillHideSub.remove();
    };
  }, [keyboardHeight]);

  const onScrollMessages = (event) => {
    if (event.nativeEvent.contentOffset.y === 0) {
      if (paged == 0) {
        setPaged(2);
      } else {
        setPaged(count => count + 1);
      }
    }
  };

  const handleShowBottomSheetMessageOptions = () => {
    setBottomSheetView('message_options');
    /*
    setMessageOptions([
      { id: '1', label: 'Edit', value: 'edit', icon: 'pencil-outline' },
      { id: '2', label: 'Copy', value: 'copy', icon: 'copy-outline' },
      { id: '3', label: 'Mark Unread', value: 'mark_unread', icon: 'mail-unread-outline' },
      { id: '4', label: 'Delete', value: 'delete', icon: 'trash-outline' },
    ]);
    */
    refRBSheet?.current?.open();
  };

  const text_color = (theme == 'dark' ? '#fff' : '#000');

  return (
    <Animated.View 
      style={[
        styles.container,
        {
          backgroundColor: (theme == 'dark' ? '#080808' :'#f2f2f2'),
          paddingBottom: keyboardHeight
        }
      ]}
    >
      {loading && (
        <View style={styles.loadingContainer}>
          <Text style={{ color: text_color }}>Loading....</Text>
        </View>
      )}
      {(!loading && messages && messages.length == 0) && (
        <View style={styles.loadingContainer}>
          <Text style={{ color: text_color }}>No messages yet...</Text>
        </View>
      )}
      {(!loading && messages && messages.length > 0) && (
        <FlatList
          ref={refMessagesList}
          data={messages}
          renderItem={({ item }) => {
            if (item.deleted_at) {
              return null; // Skip rendering this item
            }            
            return (
              <Message 
                data={item}
                message={item.message} 
                currentUserID={_userContext.user.ID}
                emojis={messageEmojis}
                // focus={focus}
                // setFocus={setFocus}
                focusedMessage={focusedMessage}
                setFocusedMessage={setFocusedMessage}
                onShowOptions={handleShowBottomSheetMessageOptions}
              />
            );
          }}
          keyExtractor={item => item.id.toString() + (Math.floor(Math.random() * 1000) + 1)}
          contentContainerStyle={styles.messagesList}
          style={styles.messagesContainerList}
          /*
          onContentSizeChange={() => 
            refMessagesList?.current?.scrollToEnd({animated: true})
          }
          onLayout={() => 
            refMessagesList?.current?.scrollToEnd({animated: true})
          }
          */
          onScroll={onScrollMessages}
        />
      )}
      <CreateMessage 
        handleCreate={onSendMessage} 
        sending={sending} 
        defaultMessageStr={createMessageStr} 
        editMessage={editMessage} 
        setEditMessage={setEditMessage}
      />
      <ConfirmModal 
        text="Are you sure you want to block this person? Blocking prevents all messaging between you and them."
        visible={confirmModalShow} 
        onConfirm={async () => {
          setConfirmModalShow(false);
          await handleBlockUser();
        }}
        onCancel={() => {
          setConfirmModalShow(false);
        }}
      />
      <RBSheet
        ref={refRBSheet}
        closeOnDragDown={true}
        closeOnPressMask={true}
        customStyles={{
          wrapper: {
            backgroundColor: "transparent",
          },
          draggableIcon: {
            backgroundColor: "#000",
          },
          container: {
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16,
          },
        }}
        height={256}
        onClose={() => {
          setFocusedMessage(null);
        }}
      >
        <View 
          style={[
            styles.rbContainer, 
            { backgroundColor: (theme == 'dark' ? '#333' : '#fff') }
          ]}
        >
          {bottomSheetView == 'conversation_options' && (
            <List.Section>
              <List.Item
                title={`Block ${route.params.conversation ? route.params.conversation?.name : 'Person'}`}
                left={() => <List.Icon icon="account-cancel" />}
                onPress={onBlockPersonClick}
              />
            </List.Section>
          )}
          {bottomSheetView == 'message_options' && (
            <View style={{ flex: 1 }}>
              <FlatList
                horizontal
                data={messageEmojis}
                renderItem={({ item }) => (
                  <Pressable style={[
                      styles.emojiItem,
                      (myFocusedMessageReaction != null && myFocusedMessageReaction == item ? styles.emojiItemDisabled : styles.emojiItemNotDisabled),
                    ]} 
                    onPress={() => {
                      alert('To do: Set Message Emoji');
                    //   onHandleSelect(item);
                    }} 
                    // disabled={myEmoji == item}
                  >
                    <Text>{item}</Text>
                  </Pressable>
                )}
                keyExtractor={(item, index) => index.toString()}
                contentContainerStyle={styles.emojisList}
              />
              <FlatList
                data={messageOptions}
                renderItem={({ item }) => {
                  if (focusedMessage == null) {
                    return null;
                  }
                  const isCurrentUser = (focusedMessage.user_id == _userContext.user.ID);
                  if (isCurrentUser && item.value == 'mark_unread') {
                    return null;
                  }
                  if (!isCurrentUser && (item.value == 'edit' || item.value == 'delete')) {
                    return null;
                  }
                  return (
                    <Pressable style={styles.sheetMessageOption}
                      onPress={() => {
                        messageSelectOption(focusedMessage, item.value);
                      }}
                    >
                      <Ionicons name={item.icon} style={{ fontSize: 16, color: '#fff' }}/>
                      <Text style={{ color: '#fff' }}>{item.label}</Text>
                    </Pressable>
                  );
                }}
                contentContainerStyle={styles.sheetMessageList}
              />
            </View>
          )}
        </View>
      </RBSheet>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  messagesContainerList: {
    flex: 1,
  },
  messagesList: {
    padding: 16,
  },
  rbContainer: {
    flex: 1,
    padding: 16,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  emojisList: {
    flexDirection: 'row',
    columnGap: 8,
    height: 28,
  },
  emojiItem: {
    padding: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.125)',
    borderRadius: 32,
  },
  emojiItemDisabled: {
    opacity: 0.5,
  },
  sheetMessageList: {
    rowGap: 8,
  },
  sheetMessageOption: {
    flexDirection: 'row',
    columnGap: 8,
    padding: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.125)',
    borderRadius: 32,
  },
});
