
import { useState, useEffect, useContext, useCallback } from 'react';
import { useColorScheme, StyleSheet, ScrollView, View, Text, FlatList } from 'react-native';
import axios from 'axios';
import { UserContext } from '../context/user-context';

import Message from '@/components/messages/Message';
import CreateMessage from '@/components/messages/CreateMessage';

export default function ConversationScreen({route, navigation }) {
  const theme = useColorScheme();
  const { user, userToken, isUserLoading } = useContext(UserContext);
  const [loading, setLoading] = useState(true);
  const [conversationID, setConversationID] = useState(null);
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    console.log('ConversationScreen route params', route.params)
    if (route.params.conversation_id == null) {
      // To Do: Check if previous conversations exist
        // setConversationID();
    } else {
      setConversationID(route.params.conversation_id);
    }
  }, []);

  useEffect(() => {
    if (conversationID == null) {
      return
    }
    getMessages();
  }, [conversationID]);

  const createConversation = async () => {
    try {
      let api_url = process.env.EXPO_PUBLIC_API_BASE_URL + `/wp-json/lux/v1/conversations`;
      // let api_url = `http://localhost:8888/luxapp.biz/wp-json/lux/v1/conversations`;
      const res = await axios.post(api_url,
        {
          'owner_user_id': user?.ID,
          "conversation_users": `${user?.ID},${route.params.seller_user_id}`
        },
      );
      console.log('Create Conversation res', res.data)
      if (res.data.conversation_id) {
        setConversationID(res.data.conversation_id);
      } else {
        console.error(res.data);
        setErrorMsg('Failed to create conversation.');
      }
      setLoading(false);
    } catch (error) {
      console.error(error);
      setErrorMsg(error);
    }
  }

  const getMessages = () => {
    const time = new Date().getTime();
    let api_url = process.env.EXPO_PUBLIC_API_BASE_URL + `/wp-json/lux/v1/conversations/${conversationID}/messages?timestamp=` + time;
    // let api_url = `http://localhost:8888/luxapp.biz/wp-json/lux/v1/conversations/${conversationID}/messages?timestamp=` + time;
    axios.get(api_url, {
      headers: {
        // 'Authorization': 'Basic ' + process.env.EXPO_PUBLIC_WOOCOMMERCE_AUTH_CODE
        // 'Authorization': 'Basic ' + btoa(process.env.EXPO_PUBLIC_WOOCOMMERCE_CONSUMER_KEY + ":" + process.env.EXPO_PUBLIC_WOOCOMMERCE_CONSUMER_SECRET),
        // 'Content-Type': 'application/json',
      },
      // params: {
      //   'owner_user_id': 1,
      // }
    }).then((res) => {
      // console.log(res.data);
      setMessages(res.data.messages);
      setErrorMsg('');
    }).catch((err) => {
      setErrorMsg('Error failed to get messages.');
    }).finally(() => {
      setLoading(false);
    });
  }

  const onSendMessage = async (new_message: string) => {
    if (conversationID !== null) {
      sendMessage(new_message);
    } else {
      // conversationID is null
      await createConversation();
      sendMessage(new_message);
    }
  }

  function getCurrentDateTime() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0'); // January is 0!
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }

  const sendMessage = useCallback( async (new_message_str: string) => {
    setSending(true);
    if (new_message_str.trim() === '') return;
    try {
      const res = await axios.post(process.env.EXPO_PUBLIC_API_BASE_URL + `/wp-json/lux/v1/conversations/${conversationID}/messages`,
      // const res = await axios.post(`http://localhost:8888/luxapp.biz/wp-json/lux/v1/conversations/${conversationID}/messages`,
        {
          "conversation_id": conversationID,
          "user_id": user?.ID,
          "message": new_message_str
        },
        // {
        //   headers: {
        //     'Authorization': 'Basic ' + authToken
        //   }
        // }
      );
      console.log('test 3 send message res', res);
      if (res.data.message_id) {
        const currentDateTime = getCurrentDateTime();
        const new_message = {
            "id": res.data.message_id,
            "conversation_id": conversationID,
            "user_id": user?.ID,
            "message": new_message_str,
            "attachment_id": null,
            "reactions": null,
            "updated_at": currentDateTime,
            "created_at": currentDateTime,            
          }
        setMessages([
          ...messages,
          new_message
        ]);
      } else {
        console.error(res.data.error);
        // setError(res.data.error);
      }
      setSending(false);
    } catch (error) {
      console.error(error);
      setErrorMsg('Failed to create message.');
      setSending(false);
    }
  }, [conversationID]);

  return (
    <View style={(theme == 'dark' ? { backgroundColor: '#080808' } : { backgroundColor: '#f2f2f2' })}>
      <Text>Conversation ID: {conversationID}</Text>
      {(messages.length > 0) && (
        <FlatList
          data={messages}
          renderItem={({ item }) => {
            return (
              <Message 
                data={item}
                sender={item.user_id} 
                message={item.message} 
                isCurrentUser={user?.ID == item.user_id}
              />
            );
          }}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={styles.messagesList}
          // inverted // Show newest messages at the bottom
        />
      )}
      {sending && (
        <Text>Sending....</Text>
      )}
      <ScrollView>
        <CreateMessage handleCreate={onSendMessage} sending={sending}/>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  messagesList: {
    padding: 16,
  },
});
