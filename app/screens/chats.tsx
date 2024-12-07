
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

export default function ChatsScreen({route, navigation}:Props) {
  const theme = useColorScheme();
  // const [chats, setChats] = useState({});
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    console.log('receiver_user_id', route.params.id)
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

  const addChatMessage = async (receiver_user_id: number, message: string) => {
    const timeStamp = new Date().getTime()
    try {
      const res = await axios.post(process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/lux/v1/chats?timestamp=' + timeStamp,
        {
          'receiver_user_id': receiver_user_id,
          'message': message,
        },
        {
          headers: {
            'Authorization': 'Basic ' + await getAuthToken()
          }
        }
      );
      console.log(res);
      if (res.data.success) {
        setMessages([
          ...messages,
          // new message goes here
        ]);
      } else {
        console.error(res.data.error);
        // setError(res.data.error);
      }
    } catch (error) {
      console.error(error);
      // setError(error);
    }
  }

  if (loading) {
    return (
      <View style={{ padding: 10 }}>
        <Text style={{ textAlign: "center" }}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {(messages.length > 0) && (
        <FlatList
          data={messages}
          renderItem={({item}) => {
            return (
              <Message 
                sender={item.sender_full_name} 
                message={item.message} 
                isCurrentUser={true}
              />
            );
          }}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={styles.flatList}
          inverted // Show newest messages at the bottom
        />
      )}
      <View>
        <ChatForm receiver_user_id={2} onAdd={addChatMessage}/>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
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
  flatList: {
    padding: 10,
    backgroundColor: '#e5e5e5',
  },
});
