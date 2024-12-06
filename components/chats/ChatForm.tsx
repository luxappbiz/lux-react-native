import React, { useState } from 'react';
import { View, TextInput, Button, StyleSheet } from 'react-native';
// import { useDispatch } from 'react-redux';
// import { addMessage } from './store/chatSlice';  // Assume this action is in your Redux store

interface ChatFormProps {
  receiver_user_id: number; // Pass the ID of the person you're chatting with
}

const ChatForm: React.FC<ChatFormProps> = ({ receiver_user_id }) => {
  const [message, setMessage] = useState('');
  // const dispatch = useDispatch();

  const handleSendMessage = () => {
    if (message.trim() === '') return;
    // Dispatch an action to add the message to the store
    // dispatch(addMessage({
    //   id: Date.now().toString(), // A simple way to generate a unique ID
    //   sender: 'Current User', // Replace with actual logic to get the current user
    //   message: message,
    //   timestamp: new Date().toISOString()
    // }));
    setMessage(''); // Clear the input after sending
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        value={message}
        onChangeText={setMessage}
        placeholder="Type your message..."
        multiline={true}
      />
      <Button 
        title="Send" 
        onPress={handleSendMessage} 
        disabled={!message.trim().length} 
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderTopWidth: 1,
    borderTopColor: '#ccc',
    backgroundColor: '#fff',
  },
  input: {
    flex: 1,
    height: 40,
    marginRight: 10,
    padding: 10,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 5,
  },
});

export default ChatForm;
