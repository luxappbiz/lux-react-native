
import { useEffect, useState } from 'react';
import { useColorScheme, StyleSheet, Text, View, FlatList } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
// import { Button, Card, Divider, TextInput } from 'react-native-paper';
import axios from 'axios';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/constants/RootStackParamList';
import { ThemeStyles } from '@/constants/Theme';

type Props = NativeStackScreenProps<RootStackParamList, 'ChatsScreen'>;

interface Message {
  id: string;
  sender: string;
  message: string;
  timestamp: string;
}

const ChatBubble = ({ sender, message, isCurrentUser }: { sender: string, message: string, isCurrentUser: boolean }) => {
  const textStyle = isCurrentUser ? styles.currentUserText : styles.otherUserText;

  return (
    <View style={[styles.bubbleContainer, { alignItems: isCurrentUser ? 'flex-end' : 'flex-start' }]}>
      <View style={[
        (isCurrentUser ? styles.currentUserBubble : styles.otherUserBubble),
        styles.bubble,
      ]}>
        <Text style={textStyle}>{message}</Text>
      </View>
      <Text style={styles.timestamp}>{sender} - {new Date().toLocaleTimeString().substr(0, 5)}</Text>
    </View>
  );
};

export default function ChatsScreen({route, navigation}:Props) {
  const theme = useColorScheme();
  // const [chats, setChats] = useState({});
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadChats();
  }, []);

  async function loadChats() {
    let _user = await AsyncStorage.getItem('_user');
    // console.log('loadUserData _user', _user);
    if (!_user) {
      return;
    }
    _user = JSON.parse(_user)
    const userId = _user.ID;
    setMessages([
      {
        "id": 1,
        "sender_user_id": 1,
        "receiver_user_id": 2,
        "message": "Vires in Numeris",
        "reactions": null,
        "updated_at": "2024-12-06 14:55:30",
        "created_at": "2024-12-06 14:55:30",
      },
      {
        "id": 2,
        "sender_user_id": 1,
        "receiver_user_id": 2,
        "message": "Die with memories not dreams",
        "reactions": null,
        "updated_at": "2024-12-06 14:55:30",
        "created_at": "2024-12-06 14:55:30",
      }
    ]);
    await setLoading(false);
  }

  if (loading) {
    return (
      <View style={{ padding: 10 }}>
        <Text style={{ textAlign: "center" }}>Loading...</Text>
      </View>
    )  
  }

  const renderItem = ({ item }: { item: Message }) => {
    const isCurrentUser = item.sender === 'Current User'; // Replace 'Current User' with logic to determine if it's the current user
    return (
      <ChatBubble 
        sender="Justin Estrada" 
        message={item.message} 
        isCurrentUser={true}
      />
    );
  };

  return (
    <View style={styles.container}>
      {messages.length && (
        <View>
          <FlatList
            data={messages}
            renderItem={renderItem}
            keyExtractor={item => item.id}
            contentContainerStyle={styles.flatList}
            inverted // To show newest messages at the bottom
          />
        </View>
      )}
      <View>
        <Text>Create Chat Message Form</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
  },
  flatList: {
    padding: 10,
    backgroundColor: '#e5e5e5',
  },
  bubbleContainer: {
    marginVertical: 5,
  },
  bubble: {
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  currentUserBubble: {
    backgroundColor: '#007AFF',
    alignSelf: 'flex-end',
    marginRight: 10,
  },
  otherUserBubble: {
    backgroundColor: '#f0f0f0',
    alignSelf: 'flex-start',
    marginLeft: 10,
  },
  currentUserText: {
    color: 'white',
  },
  otherUserText: {
    color: 'black',
  },
  timestamp: {
    fontSize: 10,
    color: '#888',
    marginTop: 2,
    alignSelf: 'flex-end',
  },
});
