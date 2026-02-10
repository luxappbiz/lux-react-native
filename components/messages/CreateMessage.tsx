import React, { useState, useEffect } from 'react';
import { useColorScheme, View, TextInput, Text, StyleSheet, Image, Alert, Platform, Pressable } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { BlurView } from 'expo-blur';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface CreateMessageProps {
  handleCreate: (message: string, image?: any) => void;
  sending: boolean;
  defaultMessageStr: string;
  handleUpdate: (message: string) => void;
  editMessage?: { message: string };
  setEditMessage?: (msg: any) => void;
  onHeightChange?: (height: number) => void;
  onMessageChange?: (text: string) => void;
}

const CreateMessage = ({
  handleCreate,
  sending,
  defaultMessageStr,
  handleUpdate,
  editMessage = null,
  setEditMessage,
  onHeightChange,
  onMessageChange
}: CreateMessageProps) => {
  const theme = useColorScheme();
  const isDark = theme === 'dark';
  const insets = useSafeAreaInsets();
  const [message, setMessage] = useState(defaultMessageStr);
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    setMessage(defaultMessageStr);
  }, [defaultMessageStr]);

  const handleChangeText = (text: string) => {
    setMessage(text);
    if (onMessageChange) onMessageChange(text);
  };

  const handleSendMessage = () => {
    if (message.trim() === '' && !selectedImage) return;
    if (editMessage) {
      handleUpdate(message);
    } else {
      handleCreate(message, selectedImage);
    }
    setMessage('');
    setSelectedImage(null);
  };

  const onCancelEditMessage = () => {
    if (setEditMessage) {
      setEditMessage(null);
    }
    setMessage('');
  };

  const handlePickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Error', 'Media library access is required.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
        base64: false,
      });
      if (!result.canceled && result.assets.length > 0) {
        const asset = result.assets[0];
        setSelectedImage({
          uri: asset.uri,
          name: asset.fileName || 'image.jpg',
          type: asset.type || 'image/jpeg',
        });
      }
    } catch (error) {
      console.error('Error selecting image:', error);
      Alert.alert('Error', 'An error occurred while selecting the image.');
    }
  };

  return (
    <BlurView
      intensity={isDark ? 50 : 70}
      tint={isDark ? 'dark' : 'light'}
      style={styles.blurContainer}
    >
      <View
        style={[styles.container, { paddingBottom: Math.max(insets.bottom, 12) }]}
        onLayout={(event) => {
          if (onHeightChange) {
            const { height } = event.nativeEvent.layout;
            onHeightChange(height);
          }
        }}
      >
        {(editMessage && editMessage != null) && (
          <View style={[styles.editBanner, { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.editLabel, { color: isDark ? '#fff' : '#1a1a1a' }]}>Editing Message</Text>
              <Text style={[styles.editText, { color: isDark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.6)' }]} numberOfLines={1}>
                {editMessage.message}
              </Text>
            </View>
            <Pressable onPress={onCancelEditMessage} style={styles.editClose}>
              <Ionicons name="close" size={18} color={isDark ? '#fff' : '#1a1a1a'} />
            </Pressable>
          </View>
        )}
        <View style={[styles.inputContainer, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)' }]}>
          {selectedImage ? (
            <View style={styles.imagePreview}>
              <Image
                source={{ uri: selectedImage.uri }}
                style={styles.previewImage}
              />
              <Pressable
                onPress={() => setSelectedImage(null)}
                style={styles.removeImage}
              >
                <Ionicons name="close-circle" size={20} color="#ef4444" />
              </Pressable>
            </View>
          ) : (
            <Pressable
              onPress={handlePickImage}
              style={[styles.imageButton, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)' }]}
            >
              <Ionicons name="image-outline" size={20} color={isDark ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.5)'} />
            </Pressable>
          )}
          <TextInput
            style={[
              styles.input,
              {
                color: isDark ? '#fff' : '#1a1a1a',
                backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)',
              }
            ]}
            value={message}
            onChangeText={handleChangeText}
            placeholder="Type a message..."
            placeholderTextColor={isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)'}
            multiline={true}
            autoFocus
          />
          {(message.trim().length > 0 || selectedImage || sending) && (
            <Pressable
              onPress={handleSendMessage}
              disabled={(!message.trim().length && !selectedImage) || sending}
              style={[
                styles.sendButton,
                {
                  backgroundColor: isDark ? '#fff' : '#1a1a1a',
                  opacity: (!message.trim().length && !selectedImage) || sending ? 0.5 : 1,
                }
              ]}
            >
              {sending ? (
                <Ionicons name="hourglass-outline" size={18} color={isDark ? '#0a0a0f' : '#fff'} />
              ) : (
                <Ionicons name="send" size={18} color={isDark ? '#0a0a0f' : '#fff'} />
              )}
            </Pressable>
          )}
        </View>
      </View>
    </BlurView>
  );
};

const styles = StyleSheet.create({
  blurContainer: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  container: {
    paddingHorizontal: 12,
    paddingTop: 8,
  },
  editBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    marginBottom: 8,
    gap: 8,
  },
  editLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 2,
  },
  editText: {
    fontSize: 13,
  },
  editClose: {
    padding: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 24,
  },
  imageButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePreview: {
    position: 'relative',
    width: 40,
    height: 40,
    borderRadius: 8,
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  removeImage: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#fff',
    borderRadius: 10,
  },
  input: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    fontSize: 15,
    maxHeight: 100,
    textAlignVertical: 'top',
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default CreateMessage;
