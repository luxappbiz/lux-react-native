
import { useEffect, useState, 
  // useLayoutEffect, 
  useContext } from 'react';
import { useColorScheme, StyleSheet, Text, View, FlatList } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/constants/RootStackParamList';
import { ThemeStyles } from '@/constants/Theme';

import { UserContext } from '@/app/context/user-context';
import SkeletonLoader from '@/components/SkeletonLoader';
import Message from '@/components/chats/Message';
import ChatForm from '@/components/chats/ChatForm';

type Props = NativeStackScreenProps<RootStackParamList, 'ChatsScreen'>;

export default function ChatsScreen({route, navigation}:Props) {
  const theme = useColorScheme();
  const [senderUserID, setSenderUserID] = useState(null);
  const [receiverUserID, setReceiverUserID] = useState(route.params.receiver_user_id);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [sending, setSending] = useState(false);
  const [authToken, setAuthToken] = useState(null);
  const userContextVars = useContext(UserContext);

  useEffect(() => {
    setReceiverUserID(route.params.receiver_user_id);
    // getAuthToken();
    setSenderUserID(userContextVars.user.ID);
    setAuthToken(btoa(userContextVars.user.user_login + ":" + userContextVars.userApplicationPassword));
  }, []);

  useEffect(() => {
    if (senderUserID !== null && authToken !== null) {
      console.log('receiverUserID', receiverUserID);
      console.log('senderUserID', senderUserID);
      getChatMessages();
    }
  }, [receiverUserID, senderUserID, authToken]);

  // useLayoutEffect(() => {
  // });

  /*
  const getAuthToken = async () => {
    let _user = await AsyncStorage.getItem('_user');
    const application_password = await AsyncStorage.getItem('_user_application_password');
    if (!_user) {
      return null;
    }
    _user = JSON.parse(_user);
    const userId = _user.ID;
    setSenderUserID(userId);
    setAuthToken(btoa(_user.user_login + ":" + application_password));
  }
  */

  const getChatMessages = async () => {
    try {
      const timeStamp = new Date().getTime();
      const res = await axios.get(process.env.EXPO_PUBLIC_API_BASE_URL + `/wp-json/lux/v1/chats?sender_user_id=${senderUserID}&receiver_user_id=${receiverUserID}`, {
        headers: {
          'Authorization': 'Basic ' + authToken
        }
      })
      if (res.data.success) {
        setMessages(res.data.messages);
      } else {
        console.error('Failed to get messages.', res.data.error);
        setErrorMsg(res.data.error);
      }
      setLoading(false);
    } catch (error) {
      console.error('Catched, failed to get messages.', error);
      setErrorMsg(error);
      setLoading(false);
    }
  }

  const addChatMessage = async (message: string) => {
    setSending(true);
    if (message.trim() === '') return;
    const timeStamp = new Date().getTime()
    try {
      console.log('chat data sending...', {
        'sender_user_id': senderUserID,
        'receiver_user_id': receiverUserID,
        'message': message,
      });
      const res = await axios.post(process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/lux/v1/chats?timestamp=' + timeStamp,
        {
          'sender_user_id': senderUserID,
          'receiver_user_id': receiverUserID,
          'message': message,
        },
        {
          headers: {
            'Authorization': 'Basic ' + authToken
          }
        }
      );
      // console.log(res);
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
      setSending(false);
    } catch (error) {
      console.error(error);
      // setError(error);
      setSending(false);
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
      {(errorMsg != '') && (
        <View>
          <Text style={styles.errorContainer}>{errorMsg}</Text>
        </View>
      )}
      {(messages.length == 0) && (
        <View>
          <Text style={{ padding: 16, textAlign: 'center' }}>No messages yet.</Text>
        </View>
      )}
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
          // inverted // Show newest messages at the bottom
        />
      )}
      <View>
        <ChatForm receiver_user_id={2} onAdd={addChatMessage} sending={sending}/>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  errorContainer: {
    textAlign: 'center',
    padding: 16,
  },
  flatList: {
    padding: 10,
    backgroundColor: '#e5e5e5',
  },
});
