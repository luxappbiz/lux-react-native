import React, { useState, useEffect } from 'react';
import { useColorScheme, View, TextInput, Text, StyleSheet, Image, Alert } from 'react-native';
import { Button } from 'react-native-paper';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as ImagePicker from 'expo-image-picker';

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
      Alert.alert('Error Selecting Image', error?.message || 'An error occurred while selecting the image.');
    }
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)' }
      ]}
      onLayout={(event) => {
        if (onHeightChange) {
          const { height } = event.nativeEvent.layout;
          onHeightChange(height);
        }
      }}
    >
      {(editMessage && editMessage != null) && (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <View style={{ flexDirection: 'column' }}>
            <Text style={{ color: '#007AFF' }}>Editing Message</Text>
            <Text style={{ color: '#007AFF' }}>{editMessage.message}</Text>
          </View>
          <Ionicons 
            name="close-outline" 
            size={16}
            color="#007AFF" 
            onPress={onCancelEditMessage}
            style={{ marginLeft: 8 }}
          />
        </View>
      )}
      <View style={[
        styles.inputContainer,
        { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)' }
      ]}>
        <TextInput
          style={[
            styles.input,
            { 
              color: isDark ? '#fff' : '#000',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'
            },
          ]}
          value={message}
          onChangeText={handleChangeText}
          placeholder="Message..."
          placeholderTextColor={isDark ? '#888' : '#999'}
          multiline={true}
          autoFocus
        />
        {selectedImage ? (
          <View style={{ position: 'relative', justifyContent: 'center', alignItems: 'center' }}>
            <Image
              source={{ uri: selectedImage.uri }}
              style={{ width: 40, height: 40, borderRadius: 4 }}
            />
            <Ionicons
              name="close-circle"
              size={20}
              color="#ff0000"
              style={{ position: 'absolute', top: 0, right: 0 }}
              onPress={() => setSelectedImage(null)}
            />
          </View>
        ) : (
          <Ionicons
            name="image-outline"
            size={40}
            color={isDark ? '#888' : '#999'}
            onPress={handlePickImage}
            style={{ paddingHorizontal: 8 }}
          />
        )}
        {(message.trim().length > 0 || selectedImage || sending) && (
          <Button
            onPress={handleSendMessage}
            disabled={(!message.trim().length && !selectedImage) || sending}
            style={styles.primaryButton}
            mode="outlined"
            textColor="#fff"
          >
            <Ionicons 
              name={sending ? "send" : "send-outline"} 
              size={20} 
              color="#fff" 
            />
          </Button>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'column',
    padding: 8,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 8,
    paddingVertical: 4,
    paddingHorizontal: 6,
    borderRadius: 32,
  },
  input: {
    flex: 1,
    padding: 10,
    borderWidth: 1,
    borderRadius: 32,
    minHeight: 40,
    maxHeight: 120,
    textAlignVertical: 'top',
  },
  primaryButton: {
    backgroundColor: '#00C951',
    borderRadius: 32,
    borderColor: '#00C951',
  },
});

export default CreateMessage;
