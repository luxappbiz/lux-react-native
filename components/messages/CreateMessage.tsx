import { useState, useEffect } from 'react';
import { useColorScheme, View, TextInput, Text, StyleSheet } from 'react-native';
import { Button } from 'react-native-paper';
import Ionicons from '@expo/vector-icons/Ionicons';

const CreateMessage = ({ handleCreate, sending, handleUpdate, defaultMessageStr, editMessage = null, setEditMessage, onMessageChange }) => {
  const theme = useColorScheme();
  const [message, setMessage] = useState(defaultMessageStr);

  useEffect(() => {
    setMessage(defaultMessageStr);
  }, [defaultMessageStr]);

  const handleSendMessage = () => {
    if (message.trim() === '') return;
    if (editMessage && handleUpdate) {
      handleUpdate(message);
    } else {
      handleCreate(message);
    }
    setMessage('');
  };

  const onCancelEditMessage = () => {
    setEditMessage(null);
    setMessage('');
  }

  const handleMessageChange = (text: string) => {
    setMessage(text);
    if (onMessageChange) {
      onMessageChange(text);
    }
  }

  return (
    <View style={[
      styles.container,
      { backgroundColor: (theme === 'dark' ? '#000' : '#fff') },
    ]}>
      {(editMessage && (editMessage != null)) && (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <View style={{ flexDirection: 'column' }}>
            <Text style={{ color: '#007AFF' }}>Editing Message</Text>
            <Text style={{ color: '#007AFF' }}>{editMessage.message}</Text>
          </View>
          <Ionicons name="close-outline" style={{ fontSize: 16, color: '#007AFF' }} onPress={onCancelEditMessage}/>
        </View>
      )}
      <View style={styles.inputContainer}>
        <TextInput
          style={[
            styles.input,
            { color: (theme === 'dark' ? '#fff' : '#000') },
          ]}
          value={message}
          onChangeText={handleMessageChange}
          placeholder="Start typing..."
          multiline={true}
          autoFocus
        />
        <Button 
          onPress={handleSendMessage} 
          disabled={(!message.trim().length) || sending} 
          style={{ color: (theme === 'dark' ? '#fff' : '#000') }}
          mode="outlined"
        >{editMessage ? 'Update' : (sending ? 'Sending' : 'Send')}</Button>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'column',
    padding: 8,
    paddingBottom: 28,
    borderTopWidth: 1,
    borderTopColor: '#ccc'
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 8,
  },
  input: {
    flex: 1,
    height: 40,
    padding: 10,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 5,
  },
});

export default CreateMessage;
