import React, { useEffect, useState, useContext, useCallback, useLayoutEffect } from 'react';
import { useColorScheme, StyleSheet, Text, View, KeyboardAvoidingView, ActivityIndicator, FlatList, Alert, Platform } from 'react-native';
import { IconButton, Button, Card } from 'react-native-paper';
import axios from 'axios';
import { UserContext } from '../context/user-context';
import { RefreshControl } from 'react-native-gesture-handler';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ConversationItem from '@/components/messages/ConversationItem';
import Search from '@/components/Search';
import SellerItem from '@/components/messages/SellerItem';
import { useSubscriptionValidator } from '@/hooks/useSubscriptionValidator';
import MembershipScreen from '../screens/membership';

export default function MessagesTab({ navigation }: any) {
  const theme = useColorScheme();
  const insets = useSafeAreaInsets();
  const tabBarHeight = Platform.OS === 'ios' ? 88 : 64;
  const bottomPadding = tabBarHeight + insets.bottom + 40;
  const _userContext = useContext(UserContext);
  const { isValid: hasValidSubscription, isChecking, subscriptionData } = useSubscriptionValidator();
  const skipSubscriptionCheck = process.env.EXPO_PUBLIC_SKIP_SUBSCRIPTION_CHECK === 'true';

  const [refreshing, setRefreshing] = useState(true);
  const [conversations, setConversations] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchStr, setSearchStr] = useState(null);
  const [showSellers, setShowSellers] = useState(false);
  const [sellers, setSellers] = useState([]);
  const [blocked, setBlocked] = useState([]);

  useFocusEffect(
    useCallback(() => {
      if (hasValidSubscription === false) {
        setRefreshing(false);
        return;
      }
    }, [hasValidSubscription])
  );

  useEffect(() => {
    if (hasValidSubscription) {
      getConversations();
      getBlocked();
    } else if (hasValidSubscription === false) {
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
      headerRight: () => {
        return hasValidSubscription ? (
          <IconButton
            icon="pencil"
            color="white"
            onPress={() => {
              navigation.navigate('NewConversationScreen');
            }}
          />
        ) : null;
      },
    });
  }, [navigation, hasValidSubscription]);

  const getConversations = () => {
    const time = new Date().getTime();
    let api_url = process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/lux/v1/conversations?timestamp=' + time + '&user_id=' + _userContext.user.ID;
    axios.get(api_url, {
      headers: {
        'Authorization': 'Basic ' + btoa(_userContext.user.user_login + ":" + _userContext.userApplicationPassword)
      },
    }).then((res) => {
      setConversations(res.data.conversations);
      if (res.data.conversations.length == 0) {
        setShowSellers(true);
      }
    }).catch((err) => {
      setErrorMsg('Error failed to load conversations.');
    }).finally(() => {
      setRefreshing(false);
    });
  }

  const handleSearch = () => {
    getSellers();
  }

  const getSellers = () => {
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
      alert('Error: Failed to get blocked users.');
    });
  }
  const handleSoftDelete = async (conversationId: any) => {
    if (!_userContext || !_userContext.user) return;
    Alert.alert(
      'Delete conversation?',
      'Are you sure you want to delete this conversation?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const previousConversations = conversations;
            // Optimistic UI
            setConversations(prevList =>
              prevList.filter(c => parseInt(c.id) !== parseInt(String(conversationId)))
            );
            try {
              const url = `${process.env.EXPO_PUBLIC_API_BASE_URL}/wp-json/lux/v1/conversations/${conversationId}`;
              const response = await axios.delete(url, {
                headers: {
                  Authorization: 'Basic ' + btoa(_userContext.user.user_login + ':' + _userContext.userToken),
                },
              });
              console.log('Delete success:', response.data);
            } catch (e) {
              console.error('Delete error:', e);
              setConversations(previousConversations); // rollback UI
              Alert.alert('Error', 'Could not delete the conversation. Please try again.');
            }
          },
        },
      ]
    );
  };

  if (isChecking || hasValidSubscription === null) {
    return (
      <View style={[styles.container, styles.centerContent, { backgroundColor: theme === 'dark' ? '#000' : '#f2f2f2' }]}>
        <ActivityIndicator size="large" color={theme === 'dark' ? '#fff' : '#000'} />
      </View>
    );
  }

  if (hasValidSubscription === false && !skipSubscriptionCheck) {
    return <MembershipScreen />;
  }

  const filteredConversations = conversations.filter(conversation => 
    !blocked.includes(conversation.conversation_user_ids[1])
  );

  const renderSellerItem = ({ item, index }: any) => (
    <View style={{ marginBottom: 16 }}>
      <SellerItem seller={item} openConversation={openConversation} />
    </View>
  );

  const renderConversationItem = ({ item }: any) => (
    <View style={{ marginBottom: 8 }}>
      <ConversationItem conversation={item} navigation={navigation} onDelete={handleSoftDelete}/>
    </View>
  );

  const renderListHeader = () => (
    showSellers && (
      <View style={styles.searchContainer}>
        <Search onSearch={handleSearch} searchText={searchStr} setSearchText={setSearchStr} />
      </View>
    )
  );

  const renderListFooter = () => (
    <View style={{ height: bottomPadding }} />
  );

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
      <FlatList
        data={showSellers ? sellers : filteredConversations}
        renderItem={showSellers ? renderSellerItem : renderConversationItem}
        keyExtractor={(item, index) => index.toString()}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListHeaderComponent={renderListHeader}
        ListFooterComponent={renderListFooter}
        contentContainerStyle={{
          paddingHorizontal: 12,
          ...(filteredConversations.length === 0 && sellers.length === 0 && !refreshing ? { flexGrow: 1 } : {})
        }}
        style={{ flex: 1 }}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    padding: 16,
    marginBottom: 16,
  },
});