import React, { useEffect, useState, useContext, useCallback, useLayoutEffect } from 'react';
import { useColorScheme, StyleSheet, Text, ScrollView, View, FlatList, Image, Pressable, KeyboardAvoidingView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { IconButton, Button, Card } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { UserContext } from '../context/user-context';
import { RefreshControl } from 'react-native-gesture-handler';
import { useNavigation, useFocusEffect } from '@react-navigation/native';

// import SkeletonLoader from '@/components/SkeletonLoader';
import ConversationItem from '@/components/messages/ConversationItem';
import Search from '@/components/Search';
import SellerItem from '@/components/messages/SellerItem';
import { useSubscriptionValidator } from '@/hooks/useSubscriptionValidator';
import MembershipScreen from '../screens/membership';

export default function MessagesTab({ navigation }: any) {
  const theme = useColorScheme();
  const _userContext = useContext(UserContext);
  const mainNavigation = useNavigation();
  const { isValid: hasValidSubscription, isChecking, subscriptionData } = useSubscriptionValidator();

  // const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(true);
  const [conversations, setConversations] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchStr, setSearchStr] = useState(null);
  const [showSellers, setShowSellers] = useState(false);
  const [sellers, setSellers] = useState([]);
  const [blocked, setBlocked] = useState([]);

  // Check subscription status when screen focuses
  useFocusEffect(
    useCallback(() => {
      // If no valid subscription, don't load anything
      if (hasValidSubscription === false) {
        setRefreshing(false);
        return;
      }
    }, [hasValidSubscription])
  );

  useEffect(() => {
    // Only fetch conversations if user has valid subscription
    if (hasValidSubscription) {
      getConversations();
      getBlocked();
    } else if (hasValidSubscription === false) {
      // Clear conversations if no subscription
      setConversations([]);
      setRefreshing(false);
    }
  }, [hasValidSubscription]);

  const onRefresh = useCallback(() => {
    if (_userContext.userToken && hasValidSubscription) {
      getConversations();
    } else {
      setRefreshing(false);
    }
  }, [hasValidSubscription]);

  useEffect(() => {
    if (hasValidSubscription) {
      getSellers();
    }
  }, [showSellers, hasValidSubscription]);

  useLayoutEffect(() => {
    navigation.setOptions({
      // title: res.data.name,
      headerRight: () => {
        return hasValidSubscription ? (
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
        ) : null;
      },
    });
  }, [navigation, showSellers, hasValidSubscription]);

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

  // Show loading while checking subscription
  if (isChecking || hasValidSubscription === null) {
    return (
      <View style={[styles.container, styles.centerContent, { backgroundColor: theme === 'dark' ? '#000' : '#f2f2f2' }]}>
        <ActivityIndicator size="large" color={theme === 'dark' ? '#fff' : '#000'} />
      </View>
    );
  }

  // Show MembershipScreen if no valid subscription
  if (hasValidSubscription === false) {
    return <MembershipScreen />;
  }

  return (
    <KeyboardAvoidingView
      behavior="padding"
      enabled
      keyboardVerticalOffset={50}
      style={[
        styles.container,
        (theme == 'dark' ? { backgroundColor: '#000000' } : { backgroundColor: '#f2f2f2' }),
        { flex: 1 }
      ]}
    >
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
                      <SellerItem seller={seller} openConversation={openConversation} />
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
                  <ConversationItem conversation={conversation} navigation={navigation} />
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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