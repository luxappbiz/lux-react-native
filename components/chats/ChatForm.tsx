import { useState } from 'react';
import { View, TextInput, Button, StyleSheet } from 'react-native';

const ChatForm: React.FC<ChatFormProps> = ({ onAdd }) => {
  const [message, setMessage] = useState('');
  // const dispatch = useDispatch();

  const handleSendMessage = () => {
    if (message.trim() === '') return;
    onAdd(message);
    setMessage('');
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
