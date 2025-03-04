import { useEffect, useState, useContext, useCallback, useLayoutEffect } from 'react';
import { useColorScheme, StyleSheet, Text, ScrollView, View, FlatList, Image, Pressable, KeyboardAvoidingView } from 'react-native';
import { Alert, Platform } from 'react-native';
import { IconButton } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { UserContext } from '../context/user-context';
import { RefreshControl } from 'react-native-gesture-handler';

// import SkeletonLoader from '@/components/SkeletonLoader';
import ConversationItem from '@/components/messages/ConversationItem';
import Search from '@/components/Search';
import SellerItem from '@/components/messages/SellerItem';
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async() => {
    return {
      shouldPlaySound: false,
      shouldSetBadge: false,
      shouldShowAlert: true,
    };
  }
});

export default function MessagesTab({ navigation }:any) {
  const theme = useColorScheme();
  const _userContext = useContext(UserContext);
  // const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(true);
  const [conversations, setConversations] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchStr, setSearchStr] = useState(null);
  const [showSellers, setShowSellers] = useState(false);
  const [sellers, setSellers] = useState([]);
  const [blocked, setBlocked] = useState([]);

  // Push Notifications
  useEffect(() => {
    // Note, im getting this warning, may need to move Notifications elsewher
      // ERROR  Warning: Do not call Hooks inside useEffect(...), useMemo(...), or other built-in Hooks. You can only call Hooks at the top level of your React function. For more information, see https://reactjs.org/link/rules-of-hooks
    async function configurePushNotifications() {
      console.log('configurePushNotifications');
      const { status } = await Notifications.getPermissionsAsync();
      let finalStatus = status;
      if (finalStatus !== 'granted') {
        // ask permission
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      if (finalStatus !== 'granted') {
        Alert.alert('Permission Required', 'Push notifications need the appropriate permissions.');
        return;
      }
      // else permission granted
      const pushTokenData = await Notifications.getExpoPushTokenAsync();
      console.log('pushTokenData', pushTokenData);
      if (Platform.OS === 'android') {
        Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.DEFAULT
        });
      }
    }
    configurePushNotifications();
  }, []);

  useEffect(() => {
    getConversations();
    getBlocked();
  }, []);

  const onRefresh = useCallback(() => {
    if (_userContext.userToken) {
      getConversations();
    }
  }, []);

  useEffect(() => {
    getSellers();
  }, [showSellers]);

  useLayoutEffect(() => {
    navigation.setOptions({
      // title: res.data.name,
      headerRight: () => {
        return (
          <IconButton
            icon={!showSellers ? 'pencil' : 'cancel'}
            color="white"
            onPress={() => {
              if (!showSellers) {
                setShowSellers(true);
              } else {
                setShowSellers(false);
                setRefreshing(false);
              }
            }}
          />
        );
      },
    });
  }, [navigation, showSellers]);

  const getConversations = () => {
    const time = new Date().getTime();
    let api_url = process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/lux/v1/conversations?timestamp=' + time + '&user_id=' + _userContext.user.ID;
    axios.get(api_url, {
      headers: {
        'Authorization': 'Basic ' + btoa(_userContext.user.user_login + ":" + _userContext.userApplicationPassword)
      },
    }).then((res) => {
      // console.log(res.data);
      setConversations(res.data.conversations);
      if (res.data.conversations.length == 0) {
        setShowSellers(true);
      }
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
    let api_url = process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/lux/v1/sellers?timestamp=' + time + '&exclude=' + _userContext.user.ID;
    if (searchStr) {
      api_url += '&search=' + searchStr;
    }
    axios.get(api_url, {
      headers: {
        'Authorization': 'Basic ' + btoa(_userContext.user.user_login + ":" + _userContext.userApplicationPassword)
      }
    }).then((res) => {
      setSellers(res.data.sellers);
    }).catch((err) => {
      Alert.alert('Error', 'Failed to load members.');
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

  const getBlocked = () => {
    const time = new Date().getTime();
    let api_url = process.env.EXPO_PUBLIC_API_BASE_URL + `/wp-json/lux/v1/sellers/${_userContext.user.ID}/blocked?timestamp=` + time;
    axios.get(api_url, {
      headers: {
        'Authorization': 'Basic ' + btoa(_userContext.user.user_login + ":" + _userContext.userApplicationPassword),
      }
    }).then((res) => {
      const blocked_str = res.data.blocked;
      if (blocked_str) {
        const blocked_ar_str = blocked_str.split(',');
        const blocked_ar_number = blocked_ar_str.map(Number);
        setBlocked(blocked_ar_number);        
      }
    }).catch((err) => {
      Alert.alert('Error', 'Failed to get blocked users.');
    });
  }

  return (
    <KeyboardAvoidingView 
      behavior="padding" 
      enabled   
      keyboardVerticalOffset={50}
      style={[
        styles.container,
        (theme == 'dark' ? { backgroundColor: '#000000' } : { backgroundColor: '#f2f2f2' }),
        {flex: 1}
      ]}
    >
      {/*<View style={{ marginBottom: 16 }}>
        {!showSellers ? (
          <Button onPress={() => {
              setShowSellers(true);
            }}
            icon="plus" mode="outlined"
            style={{ backgroundColor: '#fff' }}
          >
            New Conversation
          </Button>
        ) : (
          <Button onPress={() => {
              setShowSellers(false);
            }}
            icon="cancel" mode="outlined"
            style={{ backgroundColor: '#fff' }}
          >
            Cancel Conversation
          </Button>
        )}
      </View>*/}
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
        {(!refreshing && !showSellers && conversations.length > 0) && (
          <View style={styles.conversationList}>
            {conversations.map((conversation, index) => {
              // Skip Blocked User Conversations
              if (Array.isArray(blocked) && blocked.length > 0 && blocked.includes(conversation.conversation_user_ids[1])) {
                return null
              }
              return (
                <View key={index} style={{ marginBottom: 8 }}>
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
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  skeletonLoaderItem: {
    marginBottom: 16,
  },
  searchContainer: {
    marginBottom: 16,
  },
  sellersList: {
  },
});
