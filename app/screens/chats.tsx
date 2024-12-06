
import { useEffect, useState } from 'react';
import { useColorScheme, StyleSheet, Text, View, FlatList } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
// import { Button, Card, Divider, TextInput } from 'react-native-paper';
import axios from 'axios';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/constants/RootStackParamList';
import { ThemeStyles } from '@/constants/Theme';

import Message from '@/components/chats/Message';
import ChatForm from '@/components/chats/ChatForm';

type Props = NativeStackScreenProps<RootStackParamList, 'ChatsScreen'>;

interface Message {
  id: string;
  sender: string;
  message: string;
  timestamp: string;
}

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
        "sender_full_name": "Justin Estrada",
        "receiver_user_id": 2,
        "message": "Vires in Numeris",
        "reactions": null,
        "updated_at": "2024-12-06 14:55:30",
        "created_at": "2024-12-06 14:55:30",
      },
      {
        "id": 2,
        "sender_user_id": 1,
        "sender_full_name": "Justin Estrada",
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
      <Message 
        sender={item.sender_full_name} 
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
        <ChatForm receiver_user_id={2}/>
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
});
