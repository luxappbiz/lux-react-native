

import { useEffect, useState, useContext } from 'react';
import { useColorScheme, StyleSheet, Text, View, FlatList } from 'react-native';
import { Button } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { UserContext } from '../context/user-context';

import SkeletonLoader from '@/components/SkeletonLoader';
import ConversationItem from '@/components/messages/ConversationItem';

export default function MessagesTab({ navigation }:any) {
  const theme = useColorScheme();
  const {user, setUser, userToken, setUserToken, userApplicationPassword, setUserApplicationPassword} = useContext(UserContext);
  const [loading, setLoading] = useState(true);
  const [conversations, setConversations] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [showSellers, setShowSellers] = useState(false);
  const [sellers, setSellers] = useState([]);

  useEffect(() => {
    getConversations();
  }, []);

  useEffect(() => {
    getSellers();
  }, [showSellers]);

  const getConversations = () => {
    const time = new Date().getTime();
    let api_url = process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/lux/v1/conversations?timestamp=' + time;
    // let api_url = 'http://localhost:8888/luxapp.biz/wp-json/lux/v1/conversations';
    axios.get(api_url, {
      // headers: {
      //   'Authorization': 'Basic ' + btoa(user?.user_login + ":" + userToken)
      // },
      params: {
        'user_id': user?.ID,
      }
    }).then((res) => {
      console.log(res.data)
      setConversations(res.data.conversations);
    }).catch((err) => {
      setErrorMsg('Error failed to load conversations.');
    }).finally(() => {
      setLoading(false);
    });
  }

  const getSellers = () => {
    setLoading(true);
    const time = new Date().getTime();
    let api_url = process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/lux/v1/sellers?timestamp=' + time;
    // if (searchStr) {
    //   api_url += '&search=' + searchStr;
    // }
    axios.get(api_url, {
        // headers: {
        //   'Authorization': 'Basic ' + btoa(user?.user_login + ":" + userToken)
        // }
    }).then((res) => {
      setSellers(res.data.sellers);
    }).catch((err) => {
      alert('Error failed to load members.');
    }).finally(() => {
      setLoading(false);
    });
  }

  return (
    <View 
      style={[
        (theme == 'dark' ? { backgroundColor: '#000000' } : { backgroundColor: '#f2f2f2' }),
        {minHeight: '100%'}
      ]}>
      <View style={{ padding: 16, textAlign: 'center' }}>
        <Button onPress={() => {
            setShowMembers(true);
          }}
          icon="plus" mode="outlined"
        >
          Create Conversation
        </Button>
      </View>
      {loading && (
        <View style={{ padding: 16 }}>
          {Array.from({ length: 5 }).map((_, index) => (
            <SkeletonLoader key={index} width="100%" height={64} style={styles.skeletonLoaderItem} />
          ))}
        </View>
      )}
      {(!loading && sellers.length > 0) && (
        <View style={styles.sellersList}>
          {sellers.map((seller, index) => {
            return (
              <View key={index} style={{ marginBottom: 16 }}>
                <View style={styles.seller}>
                  <Image
                    style={styles.sellerImage}
                    source={{ uri: seller.image.url }}
                  />
                  <View style={styles.sellerBody}>
                    <View style={styles.sellerBodyInner}>
                      <Text style={styles.sellerName}>{seller.name}</Text>
                    </View>
                    <Pressable onPress={() => {
                      console.log('Navigate to ConversationScreen')
                    }}>
                      <Ionicons name="chatbubbles-outline" size={24} color="#888" />
                    </Pressable>
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      )}
      {(!loading && conversations.length > 0) && (
        <View style={styles.conversationList}>
          {conversations.map((conversation, index) => {
            return (
              <View key={index} style={{ marginBottom: 16 }}>
                <ConversationItem conversation={conversation} navigation={navigation}/>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  skeletonLoaderItem: {
    marginBottom: 16,
  },
  seller: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 8,
    borderColor: '#d8d8d8',
    borderWidth: 1,
  },
  sellerImage: {
    width: 64,
    height: 64,
    padding: 8,
    borderRadius: '50%',
  },
  sellerBody: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  sellerName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});