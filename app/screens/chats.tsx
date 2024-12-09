
import { useEffect, useState } from 'react';
import { useColorScheme, StyleSheet, Text, View, FlatList } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
// import { Button, Card, Divider, TextInput } from 'react-native-paper';
import axios from 'axios';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/constants/RootStackParamList';
import { ThemeStyles } from '@/constants/Theme';

import SkeletonLoader from '@/components/SkeletonLoader';
import Message from '@/components/chats/Message';
import ChatForm from '@/components/chats/ChatForm';

type Props = NativeStackScreenProps<RootStackParamList, 'ChatsScreen'>;

export default function ChatsScreen({route, navigation}:Props) {
  const theme = useColorScheme();
  const [senderUserID, setSenderUserID] = useState(1);
  const [receiverUserID, setReceiverUserID] = useState(2);
  // const [chats, setChats] = useState({});
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log('receiver_user_id', route.params.receiver_user_id);
    // setReceiverUserID(route.params.receiver_user_id); // Live
    setReceiverUserID(2); // Test
    getChatMessages();
  }, []);

  const getAuthToken = async () => {
    let _user = await AsyncStorage.getItem('_user');
    const application_password = await AsyncStorage.getItem('_user_application_password');
    if (!_user) {
      return null;
    }
    _user = JSON.parse(_user)
    return btoa(_user.user_login + ":" + application_password)
  }

  const getChatMessages = async () => {
    let _user = await AsyncStorage.getItem('_user');
    const application_password = await AsyncStorage.getItem('_user_application_password');
    if (!_user) {
      return;
    }
    _user = JSON.parse(_user);
    const userId = _user.ID;
    await setReceiverUserID(2); // Test
    // setSenderUserID(userId); // Live
    await setSenderUserID(1); // Test
    try {
      // console.log('getChatMessages', userId, route.params.receiver_user_id);
      const timeStamp = new Date().getTime();
      // const res = await axios.get(process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/lux/v1/chats?timestamp=' + timeStamp, { // Live
      // const res = await axios.get('http://localhost:8888/luxapp.biz/wp-json/lux/v1/chats', { // Test
      //   data: {
      //     // 'sender_user_id': userId,
      //     // 'receiver_user_id': route.params.receiver_user_id
      //     'sender_user_id': 1,
      //     'receiver_user_id': 2
      //   },
      // Hard coded Sender User ID & Receiver User ID for testing
      const sender_user_id = 1;
      const receiver_user_id = 2;
      const res = await axios.get(process.env.EXPO_PUBLIC_API_BASE_URL + `/wp-json/lux/v1/chats?sender_user_id=${senderUserID}&receiver_user_id=${receiverUserID}`, { // LIVE
      // const res = await axios.get(`http://localhost:8888/luxapp.biz/wp-json/lux/v1/chats?sender_user_id=${senderUserID}&receiver_user_id=${receiverUserID}`, { // Test
        headers: {
          'Authorization': 'Basic ' + btoa(_user.user_login + ":" + application_password)
        }
      })
      if (res.data.success) {
        setMessages(res.data.messages);
        setLoading(false);
      } else {
        console.error(res.data.error);
        // setError(res.data.error);
      }
    } catch (error) {
      console.error(error);
      // setError(error);
    }
  }

  const addChatMessage = async (message: string) => {
    if (message.trim() === '') return;
    const timeStamp = new Date().getTime()
    try {
      console.log('chat data sending...', {
          'sender_user_id': senderUserID,
          'receiver_user_id': receiverUserID,
          'message': message,
        })
      const res = await axios.post(process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/lux/v1/chats?timestamp=' + timeStamp, // LIVE
      // const res = await axios.post('http://localhost:8888/luxapp.biz/wp-json/lux/v1/chats?timestamp=' + timeStamp, // TEST
        {
          'sender_user_id': senderUserID,
          'receiver_user_id': receiverUserID,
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
          {
            "id": res.data.message_id,
            "sender_user_id": senderUserID,
            "sender_full_name": "Senders Full Name",
            "receiver_user_id": receiverUserID,
            "message": message,
            "reactions": null,
            "updated_at": "now",
            "created_at": "now",            
          }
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
      <View style={{ padding: 16 }}>
        {Array.from({ length: 5 }).map((_, index) => (
          <SkeletonLoader key={index} width="100%" height={64} style={[
            styles.skeletonLoaderItem,
            { marginBottom: 16 }
          ]} />
        ))}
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
                data={item}
                sender={item.sender_first_name + ' ' + item.sender_last_name} 
                message={item.message} 
                isCurrentUser={senderUserID == item.sender_user_id}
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
