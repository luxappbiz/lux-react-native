import React, { useState, useEffect } from 'react';
import { Text, View, StyleSheet, Pressable, Image, Modal, Alert, useColorScheme, Platform } from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Button } from 'react-native-paper';
import { BlurView } from 'expo-blur';
import TypingBubble from './TypingBubble';
import { Ionicons } from '@expo/vector-icons';

interface MessageData {
  id: number | string;
  user_id: number | string;
  image_url?: string;
  message: string;
  reactions?: string;
  updated_at?: string;
  status?: 'sending' | 'sent' | 'failed';
}

export default function Message ({
  data,
  message,
  currentUserID,
  emojis,
  focusedMessage,
  setFocusedMessage,
  setShowOptions,
  isTyping: isTypingProp,
  userAvatar,
  currentUserAvatar,
}: {
  data: MessageData;
  message: string;
  currentUserID: number | string;
  emojis?: any;
  focusedMessage: any;
  setFocusedMessage: (message: any) => void;
  setShowOptions: (value: boolean) => void;
  isTyping: boolean;
  userAvatar?: string;
  currentUserAvatar?: string;
}) {
  const theme = useColorScheme();
  const isDark = theme === 'dark';
  const [reactions, setReactions] = useState<{ user_id: number | string; emoji: string }[]>([]);
  const [myReaction, setMyReaction] = useState<string | null>(null);
  const [showImagePreview, setShowImagePreview] = useState(false);
  const [previewImageUri, setPreviewImageUri] = useState<string>('');
  const isCurrentUser = data.user_id == currentUserID;
  const [tempMessage, setTempMessage] = useState('');
  const isTyping = !isCurrentUser && Boolean(isTypingProp);
  const isSending = isCurrentUser && data?.status === 'sending';

  useEffect(() => {
    try {
      if (data.reactions != null) {
        const str = String(data.reactions).trim();
        if (str && str !== 'null' && str !== 'undefined') {
          setReactions(JSON.parse(str.replace(/\\"/g, '"')));
        } else {
          setReactions([]);
        }
      } else {
        setReactions([]);
      }
    } catch (err) {
      console.error('Failed to parse JSON:', err);
    }
  }, [data.reactions]);

  useEffect(() => {
    const temp_my_reaction = reactions.find(reaction => reaction.user_id == currentUserID);
    setMyReaction(temp_my_reaction ? temp_my_reaction.emoji : null);
  }, [reactions]);

  const handleLongPress = () => {
    setFocusedMessage(data);
    setShowOptions(true);
  };

  const handleDownloadImage = async () => {
    if (!previewImageUri) return;
    try {
      const fileName = previewImageUri.split('/').pop();
      if (!fileName || !FileSystem.documentDirectory) {
        Alert.alert('Failed', 'Unable to download image.');
        return;
      }
      const fileUri = FileSystem.documentDirectory + fileName;
      await FileSystem.downloadAsync(previewImageUri, fileUri);
      await Sharing.shareAsync(fileUri);
    } catch (error) {
      console.log(error);
      Alert.alert('Failed', 'Download or share image.');
    }
  };

  const avatarUrl = isCurrentUser ? currentUserAvatar : userAvatar;
  const showAvatar = avatarUrl && avatarUrl.length > 0;

  return (
    <View style={[
      styles.bubbleContainer,
      { alignItems: isCurrentUser ? 'flex-end' : 'flex-start' },
      (reactions.length > 0 ? styles.bubbleHasReaction : styles.bubbleNoReaction),
    ]}>
      <View style={[styles.messageRow, { flexDirection: isCurrentUser ? 'row-reverse' : 'row' }]}>
        {showAvatar && (
          <Image
            source={{ uri: avatarUrl }}
            style={[styles.avatar, isCurrentUser ? styles.avatarRight : styles.avatarLeft]}
          />
        )}
        <View style={{ flex: 1, maxWidth: '75%' }}>
          {data.image_url && (
            <Pressable
              style={[
                styles.imageWrapper,
                { alignSelf: isCurrentUser ? 'flex-end' : 'flex-start' },
              ]}
              onPress={() => {
                if (data.image_url) {
                  setPreviewImageUri(data.image_url);
                  setShowImagePreview(true);
                }
              }}
              onLongPress={() => {
                if (!isTyping) handleLongPress();
              }}
            >
              <Image
                source={{ uri: data.image_url }}
                resizeMode="cover"
                style={styles.messsageImage}
              />
              {reactions.length > 0 && (
                <View style={styles.reactions}>
                  {reactions.map((reaction, i) => (
                    <View
                      style={[
                        styles.reaction,
                        {
                          backgroundColor: isDark ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.9)',
                        }
                      ]}
                      key={i}
                    >
                      <Text style={{ fontSize: 14 }}>{reaction.emoji}</Text>
                    </View>
                  ))}
                </View>
              )}
            </Pressable>
          )}
          {(isTyping || (message ?? '').trim().length > 0) && (
            <Pressable
              style={[
                styles.bubble,
                focusedMessage !== null && (focusedMessage.id === data.id ? styles.bubbleFocused : styles.bubbleNotFocused),
                isCurrentUser ? styles.currentUserBubble : styles.otherUserBubble,
                {
                  backgroundColor: isCurrentUser
                    ? (isDark ? '#fff' : '#1a1a1a')
                    : (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)'),
                }
              ]}
              onLongPress={() => {
                if (!isTyping) handleLongPress();
              }}
            >
              {isTyping ? (
                <TypingBubble dotColor={isCurrentUser ? (isDark ? '#0a0a0f' : '#fff') : '#fff'} size={8} />
              ) : (
                <Text
                  style={[
                    styles.messageText,
                    {
                      color: isCurrentUser ? (isDark ? '#0a0a0f' : '#fff') : (isDark ? '#fff' : '#1a1a1a'),
                      opacity: isSending ? 0.6 : 1,
                    }
                  ]}
                >
                  {message.replace(/\\n/g, '\n')}
                </Text>
              )}
              {reactions.length > 0 && (
                <View style={styles.reactions}>
                  {reactions.map((reaction, i) => (
                    <View
                      style={[
                        styles.reaction,
                        {
                          backgroundColor: isDark ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.9)',
                        }
                      ]}
                      key={i}
                    >
                      <Text style={{ fontSize: 14 }}>{reaction.emoji}</Text>
                    </View>
                  ))}
                </View>
              )}
            </Pressable>
          )}
        </View>
      </View>
      <Modal
        visible={showImagePreview}
        transparent
        animationType="fade"
        onRequestClose={() => setShowImagePreview(false)}
      >
        <BlurView intensity={80} tint="dark" style={styles.modalOverlay}>
          <Image
            source={{ uri: previewImageUri }}
            style={styles.previewImage}
          />
          <View style={styles.modalActions}>
            <Pressable
              onPress={() => setShowImagePreview(false)}
              style={[styles.modalButton, { backgroundColor: 'rgba(255,255,255,0.2)' }]}
            >
              <Ionicons name="close" size={20} color="#fff" />
              <Text style={styles.modalButtonText}>Close</Text>
            </Pressable>
            <Pressable
              onPress={handleDownloadImage}
              style={[styles.modalButton, { backgroundColor: '#fff' }]}
            >
              <Ionicons name="download-outline" size={20} color="#1a1a1a" />
              <Text style={[styles.modalButtonText, { color: '#1a1a1a' }]}>Download</Text>
            </Pressable>
          </View>
        </BlurView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  bubbleContainer: {
    flex: 1,
    marginBottom: 12,
    paddingHorizontal: 12,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'flex-start',
    gap: 8,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  avatarLeft: {
    marginRight: 6,
  },
  avatarRight: {
    marginLeft: 6,
  },
  bubble: {
    position: 'relative',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  bubbleFocused: {
    borderRadius: 20,
    transform: [{ scale: 1.02 }],
  },
  bubbleNotFocused: {
    opacity: 0.5,
  },
  currentUserBubble: {
    alignSelf: 'flex-end',
  },
  otherUserBubble: {
    alignSelf: 'flex-start',
  },
  bubbleHasReaction: {
    marginBottom: 28,
  },
  bubbleNoReaction: {
    marginBottom: 0,
  },
  messsageImage: {
    height: 200,
    width: 200,
    borderRadius: 18,
    marginBottom: 4,
  },
  imageWrapper: {
    marginBottom: 4,
  },
  reactions: {
    position: 'absolute',
    flexDirection: 'row',
    columnGap: 4,
    left: 14,
    bottom: -22,
    zIndex: 2,
  },
  reaction: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewImage: {
    width: '90%',
    height: '70%',
    resizeMode: 'contain',
    borderRadius: 12,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  modalButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
});
