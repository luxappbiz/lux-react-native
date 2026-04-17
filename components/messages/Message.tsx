import React, { useState, useEffect } from 'react';
import { Text, View, StyleSheet, Pressable, Image, Modal, Alert, useColorScheme } from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import TypingBubble from './TypingBubble';
import { ModernButton } from '@/components/ModernButton';
import { LIGHT_THEME, DARK_THEME } from '@/constants/Colors';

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
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const themeColors = isDark ? DARK_THEME : LIGHT_THEME;
  const [reactions, setReactions] = useState<{ user_id: number | string; emoji: string }[]>([]);
  const [myReaction, setMyReaction] = useState<string | null>(null);
  const [showImagePreview, setShowImagePreview] = useState(false);
  const [previewImageUri, setPreviewImageUri] = useState<string>('');
  const isCurrentUser = data.user_id == currentUserID;
  const textStyle = isCurrentUser ? styles.currentUserText : styles.otherUserText;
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
      // Show the native share/save dialog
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
        <View style={{ flex: 1 }}>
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
                        isCurrentUser ? styles.currentUserReaction : styles.otherUserReaction,
                      ]}
                      key={i}
                    >
                      <Text>{reaction.emoji}</Text>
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
              ]}
              onLongPress={() => {
                if (!isTyping) handleLongPress();  
              }}
            >
              {isTyping ? (
                <TypingBubble dotColor="#fff" size={10} />
              ) : (
                <Text
                  style={[
                    { fontSize: 18, lineHeight: 24, opacity: isSending ? 0.5 : 1 },
                    textStyle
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
                        isCurrentUser ? styles.currentUserReaction : styles.otherUserReaction,
                      ]}
                      key={i}
                    >
                      <Text>{reaction.emoji}</Text>
                    </View>
                  ))}
                </View>
              )}
              <View style={isCurrentUser ? styles.tailRight : styles.tailLeft} />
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
        <View
          style={[
            styles.modalOverlay,
            {
              backgroundColor: isDark
                ? 'rgba(0, 0, 0, 0.85)'
                : 'rgba(0, 0, 0, 0.6)',
            },
          ]}
        >
          <Image 
            source={{ uri: previewImageUri }}
            style={{ width: '90%', height: '70%', resizeMode: 'contain' }}
          />
          <View style={styles.modalButtonContainer}>
            <ModernButton
              label="Close"
              onPress={() => setShowImagePreview(false)}
              variant="outline"
              size="medium"
            />
            <ModernButton
              label="Download"
              onPress={handleDownloadImage}
              variant="primary"
              size="medium"
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  bubbleContainer: {
    flex: 1,
    marginBottom: 8,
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
  },
  avatarLeft: {
    marginRight: 4,
  },
  avatarRight: {
    marginLeft: 4,
  },
  bubble: {
    position: 'relative',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  bubbleFocused: {
    borderRadius: 20,
  },
  bubbleNotFocused: {
    opacity: 0.5,
  },
  currentUserBubble: {
    backgroundColor: '#9C27B0',
    alignSelf: 'flex-end',
    marginLeft: 16,
  },
  otherUserBubble: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignSelf: 'flex-start',
    marginRight: 16,
  },
  bubbleHasReaction: {
    marginBottom: 24,
  },
  bubbleNoReaction: {
    marginBottom: 0,
  },
  isGNetworkBubble: {
    padding: 0,
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  linkPreviewImage: {
    height: 80,
    width: 256,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  messsageImage: {
    height: 96,
    width: 96,
    borderRadius: 20,
    objectFit: 'contain',
    marginBottom: 4,
  },
  imageWrapper: {
    marginBottom: 4,
  },
  tailRight: {
    position: 'absolute',
    right: 10,
    bottom: -6,
    width: 0,
    height: 0,
    borderTopWidth: 8,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#9C27B0',
  },
  tailLeft: {
    position: 'absolute',
    left: 10,
    bottom: -6,
    width: 0,
    height: 0,
    borderTopWidth: 8,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#212121',
  },
  reactions: {
    position: 'absolute',
    flexDirection: 'row',
    columnGap: 4,
    left: 16,
    bottom: -20,
    zIndex: 2,
  },
  reaction: {
    padding: 4,
    borderRadius: 50,
  },
  currentUserReaction: {
    backgroundColor: '#212121',
  },
  otherUserReaction: {
    backgroundColor: '#9C27B0',
  },
  currentUserText: {
    color: 'white',
  },
  otherUserText: {
    color: '#fff',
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
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalButtonContainer: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
    marginTop: 16,
  }
});
