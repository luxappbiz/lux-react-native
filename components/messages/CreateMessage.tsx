import { useState } from 'react';
import { useColorScheme, View, TextInput, Button, StyleSheet } from 'react-native';

const CreateMessage = ({ handleCreate, sending }) => {
  const theme = useColorScheme();
  const [message, setMessage] = useState('');

  const handleSendMessage = () => {
    if (message.trim() === '') return;
    handleCreate(message);
    setMessage('');
  };

  return (
    <View style={[
      styles.container,
      theme === 'dark' ? {backgroundColor: '#000000'} : {backgroundColor: '#ffffff'},
    ]}>
      <TextInput
        style={[
          styles.input,
          theme === 'dark' ? {color: '#ffffff'} : {color: '#000000'},
        ]}
        value={message}
        onChangeText={setMessage}
        placeholder="Start typing..."
        multiline={true}
      />
      <Button 
        title={sending ? 'Sending' : 'Send'} 
        onPress={handleSendMessage} 
        disabled={(!message.trim().length) || sending} 
        style={(theme === 'dark' ? {color: '#ffffff'} : {color: '#000000'})}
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
