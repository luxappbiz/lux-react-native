
import { StyleSheet, View, Text } from 'react-native';

import Message from '@/components/messages/Message';
import CreateMessage from '@/components/messages/CreateMessage';

export default function ConversationScreen({route, navigation }) {
  const theme = useColorScheme();
  const { user, userToken, isUserLoading } = useContext(UserContext);
  const [loading, setLoading] = useState(true);
  const [conversationID, setConversationID] = useState(null);

  useEffect(() => {
    if (route.params.conversation_id) {
      setConversationID(route.params.conversation_id);
    }
  }, []);

  useEffect(() => {
    getMessages();
  }, [conversationID]);

  const createConversation = async () => {
    try {
      let api_url = process.env.EXPO_PUBLIC_API_BASE_URL + `/wp-json/lux/v1/conversations`;
      // let api_url = `http://localhost:8888/luxapp.biz/wp-json/lux/v1/conversations`;
      const res = await axios.post(api_url,
        {
          'owner_user_id': user?.ID,
          "conversation_users": `${user?.ID},${route.params.receiver_user_id}`
        },
      );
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

  const createMessage = async (message: string) => {
    setSending(true);
    if (message.trim() === '') return;
    try {
      const res = await axios.post(process.env.EXPO_PUBLIC_API_BASE_URL + `/wp-json/lux/v1/conversations/${conversationID}/messages`,
      // const res = await axios.post(`http://localhost:8888/gatsbyoc/wp-json/lux/v1/conversations/${conversationID}/messages`,
        {
          "conversation_id": conversationID,
          "user_id": user?.ID,
          "message": message
        },
        // {
        //   headers: {
        //     'Authorization': 'Basic ' + authToken
        //   }
        // }
      );
      if (res.data.message_id) {
        const currentDateTime = getCurrentDateTime();
        const new_message = {
            "id": res.data.message_id,
            "conversation_id": conversationID,
            "user_id": user?.ID,
            "message": message,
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
  }

  return (
    <View style={styles.container}>
      <Text>Conversation Screen</Text>
      <View>
        <CreateMessage handleSend={createMessage} sending={sending}/>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
});
