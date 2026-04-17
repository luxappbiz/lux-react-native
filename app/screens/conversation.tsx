
import { useState, useLayoutEffect, useEffect, useContext, useCallback, useRef, createRef } from 'react';
import { useColorScheme, StyleSheet, ScrollView, View, Text, FlatList, Clipboard, KeyboardAvoidingView, Platform, Animated, Keyboard, Alert, InteractionManager, Pressable, TextInput, NativeSyntheticEvent, NativeScrollEvent } import ModernText from '@/components/ModernText';
from 'react-native';
import { useHeaderHeight } from '@react-navigation/elements';
import { IconButton, List } from 'react-native-paper';
import axios from 'axios';
import { UserContext } from '../context/user-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import RBSheet from 'react-native-raw-bottom-sheet';

import Message from '@/components/messages/Message';
import CreateMessage from '@/components/messages/CreateMessage';
import ConfirmModal from '@/components/ConfirmModal';
import React from 'react';

export default function ConversationScreen({ route, navigation }: { route: any, navigation: any }) {
  const theme = useColorScheme();
  const text_color = theme === 'dark' ? '#fff' : '#000';
  const headerHeight = useHeaderHeight();
  const _userContext = useContext(UserContext);
  const [loading, setLoading] = useState(true);
  const [conversationID, setConversationID] = useState<number | null>(null);
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [paged, setPaged] = useState(0);
  const refMessagesList = useRef<FlatList<any>>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [focusedMessage, setFocusedMessage] = useState<any | null>(null);
  const [messagesLoaded, setMessagesLoaded] = useState(false);
  const [noMoreMessages, setNoMoreMessages] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const scrollOffsetRef = useRef(0);
  const contentHeightRef = useRef(0);
  const viewportHeightRef = useRef(0);
  const prevMessageCountRef = useRef(0);
  const shouldAutoScrollRef = useRef(false);
  const [createMessageStr, setCreateMessageStr] = useState('');
  const [editMessage, setEditMessage] = useState<any | null>(null);
  const keyboardHeight = useRef(new Animated.Value(0)).current;
  const refRBSheet = useRef<any>(null);
  const [confirmModalShow, setConfirmModalShow] = useState(false);
  const [bottomSheetView, setBottomSheetView] = useState<'conversation_options' | 'message_options' | 'emoji_input'>('conversation_options');
  const messageEmojis = ['❤️', '👍', '👎', '😂', '😀', '😍', '😢', '👋', '🙏', '‼️', '💯', '️‍🔥', '+'];
  const messageOptions = [
    { id: '1', label: 'Edit', value: 'edit', icon: 'pencil-outline' },
    { id: '2', label: 'Copy', value: 'copy', icon: 'copy-outline' },
    { id: '3', label: 'Mark Unread', value: 'mark_unread', icon: 'mail-unread-outline' },
    { id: '4', label: 'Delete', value: 'delete', icon: 'trash-outline' },
  ];
  const [focusedMessageReactions, setFocusedMessageReactions] = useState<any[]>([]);
  const [myFocusedMessageReaction, setMyFocusedMessageReaction] = useState<string | null>(null);

  const filterUniqueMessages = useCallback((list: any[]) => {
    const seen = new Set<string>();
    return list.filter((item) => {
      const key = item?.id != null ? String(item.id) : `${item?.user_id || ''}-${item?.created_at || ''}-${item?.updated_at || ''}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, []);

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener('keyboardDidHide', () => setKeyboardVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    if (route.params.conversation_id == null) {
      createConversation();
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
    setFocusedMessage(editMessage);
  }, [editMessage]);

  const messageCount = messages.length;
  useEffect(() => {
    if (shouldAutoScrollRef.current) {
      scrollToEnd(true);
      shouldAutoScrollRef.current = false;
    } else if (isAtBottom && messageCount > prevMessageCountRef.current) {
      scrollToEnd(false);
    }
    prevMessageCountRef.current = messageCount;
  }, [messageCount, isAtBottom]);

  useEffect(() => {
    if (focusedMessage == null) {
      return;
    }
    try {
      if (focusedMessage.reactions) {
        setFocusedMessageReactions(JSON.parse(focusedMessage.reactions.trim().replace(/\\"/g, '"')));
      }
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
      setErrorMsg(String(error));
    }
  }

  const scrollToEnd = (animated = false) => {
    requestAnimationFrame(() => {
      refMessagesList.current?.scrollToEnd({ animated });
    });
  };

  const getMessages = () => {
    const time = new Date().getTime();
    let api_url = process.env.EXPO_PUBLIC_API_BASE_URL + `/wp-json/lux/v1/conversations/${conversationID}/messages?timestamp=${time}`;
    if (paged) {
      api_url += '&page=' + paged;
    }
    axios
      .get(api_url, {
        headers: {
          Authorization: 'Basic ' + btoa(_userContext.user.user_login + ':' + _userContext.userApplicationPassword),
        },
      })
      .then((res) => {
        if (res.data.messages) {
          const fetched = res.data.messages.slice().reverse();
          if (fetched.length === 0) {
            setNoMoreMessages(true);
            return;
          }
          if (paged) {
            setMessages((prev) => filterUniqueMessages([...fetched, ...prev]));
          } else {
            setMessages(filterUniqueMessages(fetched));
            setTimeout(() => {
              refMessagesList.current?.scrollToEnd({ animated: false });
              setIsAtBottom(true);
            }, 50);
          }
        }
        setErrorMsg('');
      })
      .catch(() => {
        setErrorMsg('Error failed to get messages.');
      })
      .finally(() => {
        setLoading(false);
        setMessagesLoaded(true);
      });
  };

  const onSendMessage = async (new_message: string, mediaFile: any = null) => {
    if (conversationID !== null) {
      await sendMessage(new_message, mediaFile);
    } else {
      await createConversation();
      await sendMessage(new_message, mediaFile);
    }
  };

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

  const sendMessage = useCallback(
    async (new_message_str: string, mediaFile: any = null) => {
      if (new_message_str.trim() === '' && !mediaFile) return;
      setSending(true);
      // 1) optimistic "sending" bubble
      const tempId = `temp-${Date.now()}`;
      const currentDateTime = getCurrentDateTime();
      const optimisticMsg = {
        id: tempId,
        conversation_id: conversationID,
        user_id: _userContext.user.ID,
        message: new_message_str,                  
        attachment_id: null,
        image_url: null,
        reactions: null,
        updated_at: currentDateTime,
        created_at: currentDateTime,
        status: 'sending' as const,   
      };
      shouldAutoScrollRef.current = true;
      setMessages((prev) => [...prev, optimisticMsg]);
      try {
        let formData: any;
        if (mediaFile) {
          formData = new FormData();
          formData.append('conversation_id', String(conversationID));
          formData.append('user_id', String(_userContext.user.ID));
          formData.append('message', new_message_str);
          formData.append('media_file', {
            uri: mediaFile.uri,
            name: mediaFile.name,
            type: mediaFile.type,
          } as any);
        } else {
          formData = {
            conversation_id: conversationID,
            user_id: _userContext.user.ID,
            message: new_message_str,
          };
        }
        const headers: any = {
          Authorization: 'Basic ' + btoa(_userContext.user.user_login + ':' + _userContext.userToken),
          ...(mediaFile ? { 'Content-Type': 'multipart/form-data' } : {}),
        };
        const res = await axios.post(
          process.env.EXPO_PUBLIC_API_BASE_URL + `/wp-json/lux/v1/conversations/${conversationID}/messages`,
          formData,
          { headers }
        );
        if (res.data.message_id) {
          const serverMsg = {
            id: res.data.message_id,
            conversation_id: conversationID,
            user_id: _userContext.user.ID,
            message: new_message_str,
            attachment_id: res.data.attachment_id,
            image_url: res.data.attachment_id ? res.data.image_url : null,
            reactions: null,
            updated_at: currentDateTime,
            created_at: currentDateTime,
            status: 'sent' as const,   // <<< NEW
          };
          // 2) replace optimistic with real one
          setMessages((prev) => prev.map((m) => (m.id === tempId ? serverMsg : m)));
        } else {
          throw new Error(res.data?.error || 'Unknown send error');
        }
      } catch (error) {
        console.error(error);
        setErrorMsg('Failed to create message.');
        setMessages((prev) =>
          prev.map((m) => (m.id === tempId ? { ...m, status: 'failed' as const } : m))
        );
      } finally {
        setSending(false);
      }
    },
    [conversationID]
  );


  const onUpdateMessage = async (new_text: string) => {
    if (!editMessage) return;
    const message_obj = editMessage;
    const api_url =
      process.env.EXPO_PUBLIC_API_BASE_URL +
      `/wp-json/lux/v1/conversations/${message_obj.conversation_id}/messages/${message_obj.id}`;
    try {
      const headers = {
        Authorization: 'Basic ' + btoa(_userContext.user.user_login + ':' + _userContext.userApplicationPassword),
      };
      const payload: any = {
        message: new_text,
      };
      if (message_obj.reactions != null) {
        payload.reactions =
          typeof message_obj.reactions === 'string' ? message_obj.reactions : JSON.stringify(message_obj.reactions);
      }
      await axios.put(api_url, payload, { headers });
      const now = new Date().toISOString();
      setMessages((prev) =>
        prev.map((m) => (m.id == message_obj.id ? { ...m, message: new_text, updated_at: now } : m))
      );
      setEditMessage(null);
      setCreateMessageStr('');
      setFocusedMessage(null);
    } catch (err) {
      console.error('Failed to update message:', err);
      Alert.alert('Update failed', 'Could not update the message. Please try again.');
    }
  };

  const messageSelectOption = async (message_obj: any, selectedValue: any) => {
    if (selectedValue == 'edit') {
      setCreateMessageStr(message_obj.message);
      setEditMessage(message_obj);
      refRBSheet?.current?.close();
      return;
    } else if (selectedValue == 'copy') {
      Clipboard.setString(message_obj.message);
      Alert.alert('Copied', 'Copied message.');
      resetFocusedMessage();
    } else if (selectedValue == 'mark_unread') {
      Alert.alert('To do', 'Mark Unread');
    } else if (selectedValue == 'delete') {
      await axios
        .delete(
          process.env.EXPO_PUBLIC_API_BASE_URL +
            `/wp-json/lux/v1/conversations/${message_obj.conversation_id}/messages/${message_obj.id}`,
          {
            headers: {
              Authorization: 'Basic ' + btoa(_userContext.user.user_login + ':' + _userContext.userApplicationPassword),
            },
          }
        )
        .then(() => {
          const new_messages = messages.filter((message) => parseInt(message.id) != parseInt(message_obj.id));
          setMessages(new_messages);
          resetFocusedMessage();
        })
        .catch((err) => {
          console.error(err);
          resetFocusedMessage();
        });
    }
  }

  function resetFocusedMessage() {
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

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
    scrollOffsetRef.current = contentOffset.y;
    contentHeightRef.current = contentSize.height;
    viewportHeightRef.current = layoutMeasurement.height;
    const padding = 20;
    const nearBottom = contentOffset.y + layoutMeasurement.height >= contentSize.height - padding;
    setIsAtBottom(nearBottom);
    if (contentOffset.y <= 0 && !noMoreMessages) {
      if (paged === 0) setPaged(2);
      else setPaged((p) => p + 1);
    }
  };

  const keyExtractor = useCallback((item: any) => `${item.id}-${item.updated_at ?? ''}`, []);

  const handleShowBottomSheetMessageOptions = () => {
    setBottomSheetView('message_options');
    refRBSheet?.current?.open();
  };


  const onEmojiSelect = async (this_emoji: string) => { 
    let new_reactions = [] as any
    const currentUserID = _userContext.user.ID
    const message_obj = focusedMessage
    const reactions = focusedMessageReactions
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
    const api_url = process.env.EXPO_PUBLIC_API_BASE_URL + `/wp-json/lux/v1/conversations/${message_obj.conversation_id}/messages/${message_obj.id}`;
    try {
      axios.put(api_url,
        {
          "message": message_obj.message,
          "reactions": JSON.stringify(new_reactions),
        },
        {
          headers: {
            'Authorization': 'Basic ' + btoa(_userContext.user.user_login + ":" + _userContext.userApplicationPassword)
          },
        }
      ).then((res) => {
        let temp_messages = [...messages]
        for (let i = 0; i < temp_messages.length; i++) {
          const temp_message = temp_messages[i];
          if (temp_message.id == message_obj.id) {
            temp_messages[i].reactions = JSON.stringify(new_reactions)
          }
        }
        setMessages(temp_messages)
      }).catch((err) => {
        console.error(err);
      }).finally(()=>{
        resetFocusedMessage();
      });
    } catch (err) {
      console.error(`On PUT Message ${message_obj.id}:`, err);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? headerHeight : 0}
    >
      <View
        style={[
          styles.container,
          {
            backgroundColor: theme === 'dark' ? '#080808' : '#f2f2f2',
          },
        ]}
      >
        {loading && (
          <View style={styles.loadingContainer}>
            <Text style={{ color: text_color }}>Loading....</Text>
          </View>
        )}
        {!loading && messagesLoaded && messages.length === 0 && (
          <View style={styles.loadingContainer}>
            <Text style={{ color: text_color }}>No messages yet...</Text>
          </View>
        )}
        {!loading && messages.length > 0 && (
          <>
            <FlatList
              ref={refMessagesList}
              data={messages}
              keyExtractor={keyExtractor}
              renderItem={({ item }) => {
                if (item.deleted_at) return null;
                return (
                  <Message
                    data={item}
                    message={item.message}
                    currentUserID={_userContext.user.ID}
                    emojis={messageEmojis}
                    focusedMessage={focusedMessage}
                    setFocusedMessage={setFocusedMessage}
                    setShowOptions={handleShowBottomSheetMessageOptions}
                  />
                );
              }}
              contentContainerStyle={[styles.messagesList, { rowGap: 12 }]}
              style={styles.messagesContainerList}
              keyboardShouldPersistTaps="handled"
              initialNumToRender={20}
              windowSize={10}
              removeClippedSubviews
              onScroll={onScroll}
              scrollEventThrottle={16}
              ListFooterComponent={<View style={{ height: keyboardVisible ? 12 : 4 }} />}
              onContentSizeChange={() => {
                if (isAtBottom) {
                  scrollToEnd(false);
                }
              }}
            />
          </>
        )}
        <CreateMessage
          handleCreate={onSendMessage}
          sending={sending}
          handleUpdate={onUpdateMessage}
          defaultMessageStr={createMessageStr}
          editMessage={editMessage}
          setEditMessage={setEditMessage}
          onMessageChange={(text: string) => setCreateMessageStr(text)}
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
        customStyles={{
          wrapper: { backgroundColor: 'transparent' },
          draggableIcon: { backgroundColor: '#000' },
          container: { borderTopLeftRadius: 16, borderTopRightRadius: 16 },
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
                renderItem={({ item }) => {
                  if (item === '+') {
                    return (
                      <Pressable
                        style={[
                          styles.emojiItem,
                          {
                            backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.125)' : 'rgba(0, 0, 0, 0.125)',
                          },
                        ]}
                        onPress={() => {
                          setBottomSheetView('emoji_input');
                        }}
                      >
                        <Text style={{ fontSize: 20 }}>➕</Text>
                      </Pressable>
                    );
                  }
                  return (
                    <Pressable
                      style={[
                        styles.emojiItem,
                        {
                          backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.125)' : 'rgba(0, 0, 0, 0.125)',
                        },
                        myFocusedMessageReaction != null && myFocusedMessageReaction == item
                          ? styles.emojiItemDisabled
                          : styles.emojiItemNotDisabled,
                      ]}
                      onPress={async () => {
                        await onEmojiSelect(item);
                      }}
                      disabled={myFocusedMessageReaction == item}
                    >
                      <Text style={{ fontSize: 20 }}>{item}</Text>
                    </Pressable>
                  );
                }}
                keyExtractor={(_, index) => index.toString()}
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
                    <Pressable style={[
                        styles.sheetMessageOption,
                        { backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.125)' : 'rgba(0, 0, 0, 0.125)' },
                      ]}
                      onPress={() => {
                        messageSelectOption(focusedMessage, item.value);
                      }}
                    >
                      <Ionicons name={item.icon as any} style={{ fontSize: 16, color: text_color }}/>
                      <Text style={{ color: text_color }}>{item.label}</Text>
                    </Pressable>
                  );
                }}
                contentContainerStyle={styles.sheetMessageList}
              />
            </View>
          )}
          {bottomSheetView === 'emoji_input' && (
            <View style={{ padding: 16 }}>
              <Text style={{ color: text_color, fontSize: 16, marginBottom: 8 }}>Type an emoji:</Text>
              <TextInput
                style={{
                  backgroundColor: theme === 'dark' ? '#222' : '#eee',
                  color: text_color,
                  padding: 12,
                  borderRadius: 8,
                  fontSize: 24,
                }}
                maxLength={2}
                autoFocus
                keyboardType="default"
                onChangeText={(emoji) => setMyFocusedMessageReaction(emoji)}
                value={myFocusedMessageReaction || ''}
              />
              <Pressable
                style={{
                  marginTop: 16,
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  padding: 12,
                  borderRadius: 8,
                  alignItems: 'center',
                }}
                onPress={async () => {
                  if (myFocusedMessageReaction) {
                    await onEmojiSelect(myFocusedMessageReaction);
                  }
                }}
              >
                <Text style={{ color: '#fff', fontWeight: 'bold' }}>Add Reaction</Text>
              </Pressable>
            </View>
          )}
        </View>
      </RBSheet>
      </View>
    </KeyboardAvoidingView>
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
    height: 40,
  },
  emojiItem: {
    padding: 8,
    borderRadius: 32,
  },
  emojiItemNotDisabled: {},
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
    marginBottom: 8,
  },
});
