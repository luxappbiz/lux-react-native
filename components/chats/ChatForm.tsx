import { useState } from 'react';
import { View, TextInput, Button, StyleSheet } from 'react-native';

const ChatForm: React.FC<ChatFormProps> = ({ onAdd, sending }) => {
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
        placeholder="Start typing..."
        multiline={true}
      />
      <Button 
        title={sending ? 'Sending' : 'Send'} 
        onPress={handleSendMessage} 
        disabled={(!message.trim().length) || sending} 
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 8,
    paddingHorizontal: 8,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderTopColor: '#ccc',
    backgroundColor: '#fff',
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

export default ChatForm;
