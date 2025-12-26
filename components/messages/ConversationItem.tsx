import React, { useLayoutEffect, useRef, useState } from 'react';
import { StyleSheet, View, Text, Image, Pressable, useColorScheme } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Swipeable } from 'react-native-gesture-handler';
import { timeAgo } from '@/constants/Utilities';

export default function ConversationItem({ conversation, navigation, onDelete }: { conversation: any, navigation: any, onDelete: any }) {
  const theme = useColorScheme();
  const [isSwipeOpen, setIsSwipeOpen] = useState(false);
  const swipeRef = useRef(null);

  useLayoutEffect(() => {
    if (swipeRef.current) {
      swipeRef.current.close();
    }
  }, []);

  function viewMessages() {
    // If swipe is open, close it first
    if (isSwipeOpen && swipeRef.current) {
      swipeRef.current.close();
      return;
    }
    navigation.navigate('ConversationScreen', {
      conversation_id: parseInt(conversation.id),
      conversation,
    });
  }

  function handleDelete() {
    onDelete?.(parseInt(conversation.id));
    if (swipeRef.current) {
      swipeRef.current.close();
    }
  }

  // Right actions render function
  const renderRightActions = (progress, dragX) => {
    return (
      <View style={styles.rightActionsContainer}>
        <Pressable
          style={styles.rightAction}
          onPress={handleDelete}
          android_ripple={{ color: 'rgba(255,255,255,0.15)' }}
        >
          <Ionicons name="trash-outline" size={24} color="#fff" />
          <Text style={styles.rightActionText}>Delete</Text>
        </Pressable>
      </View>
    );
  };

  return (
    <View style={styles.wrapper}>
      <Swipeable
        ref={swipeRef}
        renderRightActions={renderRightActions}
        onSwipeableOpen={() => setIsSwipeOpen(true)}
        onSwipeableClose={() => setIsSwipeOpen(false)}
        rightThreshold={30}
        overshootRight={false}
        overshootLeft={false}
        containerStyle={styles.swipeContainer}
        friction={2}
        leftThreshold={100000}
      >
        <Pressable
          style={[
            styles.item,
            {
              backgroundColor:
                conversation.messages_unread_count > 0
                  ? (theme === 'dark' ? 'rgba(248, 189, 42, 0.2)' : 'rgba(248, 189, 42, 0.15)')
                  : (theme === 'dark' ? '#1a1a1a' : '#f9f9f9'),
            },
          ]}
          onPress={viewMessages}
          disabled={isSwipeOpen}
        >
          {conversation.participant_images && conversation.participant_images.length > 1 ? (
            <View style={styles.groupAvatarContainer}>
              {conversation.participant_images.slice(0, 3).map((imgUrl, idx) => (
                <Image
                  key={idx}
                  style={[
                    styles.groupAvatar,
                    idx === 0 && styles.groupAvatar1,
                    idx === 1 && styles.groupAvatar2,
                    idx === 2 && styles.groupAvatar3,
                  ]}
                  source={{
                    uri: imgUrl.includes('.svg')
                      ? 'https://api.gnetworkclub.com/wp-content/uploads/2025/07/gnetwork-placeholder-yqQf.webp'
                      : imgUrl,
                  }}
                />
              ))}
            </View>
          ) : (
            <Image
              style={styles.image}
              source={{
                uri: conversation.image_url.includes('.svg')
                  ? 'https://api.gnetworkclub.com/wp-content/uploads/2025/07/gnetwork-placeholder-yqQf.webp'
                  : conversation.image_url,
              }}
            />
          )}
          <View style={styles.itemDetails}>
            <View style={styles.textContent}>
              <Text
                style={[
                  { fontWeight: conversation.messages_unread_count > 0 ? 'bold' : 'normal' },
                  styles.name,
                  { color: theme === 'dark' ? '#fff' : '#000' },
                ]}
              >
                {conversation.name}
                {/* {conversation.participant_images && conversation.participant_images.length > 1 && conversation.participant_count && (
                  <Text style={styles.participantCount}>({conversation.participant_count})</Text>
                )} */}
              </Text>
              <Text
                style={[
                  styles.preview,
                  { fontWeight: conversation.messages_unread_count > 0 ? '500' : 'normal' },
                  { color: conversation.messages_unread_count > 0 ? (theme === 'dark' ? '#fff' : '#333') : (theme === 'dark' ? '#888' : '#999') },
                ]}
                numberOfLines={1}
              >
                {conversation.last_message_preview || 'No messages yet'}
              </Text>
              <Text
                style={[
                  { fontWeight: conversation.messages_unread_count > 0 ? 'bold' : 'normal' },
                  { color: theme === 'dark' ? '#888' : '#999' },
                  styles.timeText,
                ]}
              >
                {timeAgo(conversation.updated_at)}
              </Text>
            </View>
            <View style={styles.rightIndicator}>
              {conversation.messages_unread_count > 0 ? (
                <View 
                  style={[
                    styles.unreadCount, 
                    { opacity: isSwipeOpen ? 0.3 : 1 }
                  ]}
                >
                  <Text style={styles.unreadCountText}>
                    {conversation.messages_unread_count}
                  </Text>
                </View>
              ) : (
                <Ionicons 
                  name="chatbubble-outline" 
                  size={24} 
                  color={isSwipeOpen ? (theme === 'dark' ? '#555' : '#ccc') : (theme === 'dark' ? '#888' : '#bbb')} 
                />
              )}
            </View>
          </View>
        </Pressable>
      </Swipeable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 1, // Small gap to prevent visual overlapping
  },
  swipeContainer: {
    borderRadius: 8,
    overflow: 'hidden',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 12,
    padding: 12,
    borderRadius: 8,
    borderColor: 'rgba(0, 0, 0, 0.08)',
    borderWidth: 1,
  },
  itemDetails: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  textContent: {
    flex: 1,
    paddingRight: 8,
  },
  image: {
    width: 56,
    height: 56,
    borderRadius: 6,
  },
  groupAvatarContainer: {
    width: 56,
    height: 56,
    position: 'relative',
  },
  groupAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    position: 'absolute',
    borderWidth: 2,
    borderColor: '#f9f9f9',
  },
  groupAvatar1: {
    top: 0,
    left: 0,
    zIndex: 3,
  },
  groupAvatar2: {
    bottom: 0,
    right: 0,
    zIndex: 2,
  },
  groupAvatar3: {
    top: 0,
    right: 0,
    zIndex: 1,
  },
  name: {
    marginBottom: 4,
    fontSize: 16,
  },
  participantCount: {
    fontSize: 13,
    color: '#888',
    fontWeight: 'normal',
  },
  preview: {
    fontSize: 13,
    marginBottom: 3,
    lineHeight: 16,
  },
  timeText: {
    fontSize: 12,
  },
  rightIndicator: {
    paddingRight: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadCount: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  unreadCountText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: 'bold',
  },
  // Right actions styling
  rightActionsContainer: {
    flexDirection: 'row',
    alignItems: 'stretch',
    height: '100%',
  },
  rightAction: {
    backgroundColor: '#FF3B30',
    width: 88,
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
  },
  rightActionText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
});
