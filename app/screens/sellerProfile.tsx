import React, { useCallback, useEffect, useState, useLayoutEffect, useContext } from 'react';
import { RootStackParamList } from '@/constants/RootStackParamList';
import { ProductCardStyles } from '@/constants/RootStyles';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import axios from 'axios';
import { StyleSheet, ScrollView, Pressable, View } from 'react-native';
import { ActivityIndicator, IconButton } from 'react-native-paper';

import ProfileProductCard from '@/components/ProfileProductCard';
import SkeletonLoader from '@/components/SkeletonLoader';
import { RefreshControl } from 'react-native-gesture-handler';
import { UserContext } from '../context/user-context';
import ModernText from '@/components/ModernText';

type Props = NativeStackScreenProps<RootStackParamList, 'SellerProfileScreen'>;

export default function SellerProfileScreen({route, navigation}:Props) {
  const [user, setUser] = useState({}) as any;
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(true);
  const _userContext = useContext(UserContext);

  useEffect(() => {
    getUser();
  }, [])

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => {
        return (
          <IconButton
            icon="message"
            onPress={() => {
              navigation.navigate('ChatsScreen', {receiver_user_id: parseInt(route.params.id)});
            }}
          />
        );
      },
    });
  }, [navigation]);

  const onRefresh = useCallback(() => {
    setRefreshing(true)
    getUser();
  }, []);

  const getUser = () => {
    setLoading(true)
    axios.get(process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/wp/v2/users/' + route.params.id, {
      headers: {
        'Authorization': 'Basic ' + btoa(_userContext?.user?.user_login + ":" + _userContext?.userApplicationPassword)
      },
    }).then((res) => {
      setUser(res.data);
      navigation.setOptions({ title: res.data.name });
    }).catch((err) => {
      console.log(err)
      alert('Error!! Please check your internet connection and try again.');
    })
    .finally(() => {
      setLoading(false);
      setRefreshing(false);
    });
  }

  return (
    <View>
      <ScrollView 
        style={styles.productsList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        {loading && (
          <>
            {[...Array(4)].map((_, index) => (
              <SkeletonLoader key={index} width="100%" height={64} style={styles.skeletonLoaderItem} />
            ))}
          </>
        )}
        {!loading && (
          <>
            <View style={styles.sellerInfo}>
              <ModernText variant="headlineSmall" weight="bold" color="onSurface">{user.name}</ModernText>
              {(user && user.info) && (
                <ModernText variant="bodySmall" color="secondary">{user.info.email}</ModernText>
              )}
            </View>
            <View style={styles.sellerTabs}>
              <View style={styles.sellerTab}>
                <ModernText variant="titleSmall" weight="bold" align="center">{user.products?.length}</ModernText>
                <ModernText variant="labelSmall" color="secondary" align="center">listed</ModernText>
              </View>
            </View>
            {user.products && user.products.map((product:any, i:any)=>{
              return (
                <Pressable style={styles.productItem} onPress={() => {
                    navigation.navigate('SingleProductScreen', {id: parseInt(product.id)})
                  }
                } key={i}>
                  <ProfileProductCard product={product} />
                </Pressable>
              );
            })}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  // sellerContainer: {
  //   backgroundColor: "#ffffff",
  // },
  sellerInfo: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 8,
    marginVertical: 16,
    marginHorizontal: 8,
  },
  sellerName: {
    textAlign: "center",
    fontSize: 24,
    marginBottom: 8,
  },
  sellerEmail: {
    textAlign: "center",
    color: "gray",
  },
  sellerTabs: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderTopWidth: 1,
    borderTopColor: 'gray',
    borderBottomWidth: 1,
    borderBottomColor: 'gray',
    marginBottom: 8,
  },
  sellerTab: {
    textAlign: "center",
    padding: 8,
  },
  sellerTabValue: {
    textAlign: "center",
    fontWeight: "bold",
  },
  sellerTabLabel: {
    textAlign: "center",
    color: "gray",
  },
  productsList: {
    marginVertical: 8,
    marginHorizontal: 8,
  },
  productItem: {
    ...ProductCardStyles.card,
    marginBottom: 16,
  },
  skeletonLoaderItem: {
    marginBottom: 16,
  },
});
