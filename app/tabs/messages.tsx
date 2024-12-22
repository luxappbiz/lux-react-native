import { useEffect, useState, useContext, useCallback } from 'react';
import { useColorScheme, StyleSheet, Text, ScrollView, View, FlatList, Image, Pressable } from 'react-native';
import { Button } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { UserContext } from '../context/user-context';
import { RefreshControl } from 'react-native-gesture-handler';

// import SkeletonLoader from '@/components/SkeletonLoader';
import ConversationItem from '@/components/messages/ConversationItem';
import Search from '@/components/Search';
import SellerItem from '@/components/messages/SellerItem';

export default function MessagesTab({ navigation }:any) {
  const theme = useColorScheme();
  const {user, userToken, userApplicationPassword} = useContext(UserContext);
  // const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(true);
  const [conversations, setConversations] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchStr, setSearchStr] = useState(null);
  const [showSellers, setShowSellers] = useState(false);
  const [sellers, setSellers] = useState([]);

  // useEffect(() => {
  //   getConversations();
  // }, [user]);

  const onRefresh = useCallback(() => {
    if (userToken) {
      getConversations();      
    }
  }, []);

  useEffect(() => {
    getSellers();
  }, [showSellers]);

  const getConversations = () => {
    const time = new Date().getTime();
    let api_url = process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/lux/v1/conversations?timestamp=' + time + '&user_id=' + user?.ID;
    // let api_url = 'http://localhost:8888/luxapp.biz/wp-json/lux/v1/conversations';
    axios.get(api_url, {
      // headers: {
      //   'Authorization': 'Basic ' + btoa(user?.user_login + ":" + userToken)
      // },
      // params: {
      //   'user_id': user?.ID,
      // }
    }).then((res) => {
      console.log(res.data)
      setConversations(res.data.conversations);
    }).catch((err) => {
      setErrorMsg('Error failed to load conversations.');
    }).finally(() => {
      // setLoading(false);
      setRefreshing(false);
    });
  }

  const handleSearch = () => {
    getSellers();
  }

  const getSellers = () => {
    // setLoading(true);
    setRefreshing(true);
    const time = new Date().getTime();
    // WHY THE HECK IS user.id undefined ??
    let api_url = process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/lux/v1/sellers?timestamp=' + time + '&exclude=' + user?.id;
    if (searchStr) {
      api_url += '&search=' + searchStr;
    }
    axios.get(api_url, {
      // headers: {
      //   'Authorization': 'Basic ' + btoa(user?.user_login + ":" + userToken)
      // }
    }).then((res) => {
      setSellers(res.data.sellers);
    }).catch((err) => {
      alert('Error failed to load members.');
    }).finally(() => {
      // setLoading(false);
      setRefreshing(false);
    });
  }

  const openConversation = (seller_user_id) => {
    navigation.navigate('ConversationScreen', {
      'coversation_id': null,
      'seller_user_id': seller_user_id,
    });
  }

  return (
    <View 
      style={[
        (theme == 'dark' ? { backgroundColor: '#000000' } : { backgroundColor: '#f2f2f2' }),
        {minHeight: '100%'}
      ]}
    >
      {userToken ? (
        <Text style={{ color: '#fff' }}>User id: {user?.id}</Text>
      ) : (
        <Text style={{ color: '#fff' }}>userToken undefined</Text>
      )}
      <View style={{ marginBottom: 16 }}>
        {!showSellers ? (
          <Button onPress={() => {
              setShowSellers(true);
            }}
            icon="plus" mode="outlined"
          >
            New Conversation
          </Button>
        ) : (
          <Button onPress={() => {
              setShowSellers(false);
            }}
            icon="cancel" mode="outlined"
          >
            Cancel Conversation
          </Button>
        )}
      </View>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {showSellers && (
          <>
            <View style={styles.searchContainer}>
              <Search onSearch={handleSearch} searchText={searchStr} setSearchText={setSearchStr} />
            </View>
            {(!refreshing && sellers.length > 0) && (
              <View style={styles.sellersList}>
                {sellers.map((seller, index) => {
                  return (
                    <View key={index} style={{ marginBottom: 16 }}>
                      <SellerItem seller={seller} openConversation={openConversation}/>
                    </View>
                  );
                })}
              </View>
            )}
          </>
        )}
        {(!refreshing && conversations.length > 0) && (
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
        {/*loading && (
          <View>
            {Array.from({ length: 5 }).map((_, index) => (
              <SkeletonLoader key={index} width="100%" height={64} style={styles.skeletonLoaderItem} />
            ))}
          </View>
        )*/}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  skeletonLoaderItem: {
    marginBottom: 16,
  },
  searchContainer: {
    marginBottom: 16,
  },
  sellersList: {
  },
});
