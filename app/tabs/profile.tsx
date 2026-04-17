import React, { useCallback, useEffect, useState, useLayoutEffect, useContext, useRef } from 'react';
import { StyleSheet, ScrollView, Pressable, View, useColorScheme, KeyboardAvoidingView, Platform, Keyboard, Animated, Alert, Image, Dimensions } from 'react-native';
import { UserContext } from '../context/user-context';
import { RootStackParamList } from '@/constants/RootStackParamList';
import { ProductCardStyles } from '@/constants/RootStyles';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import axios from 'axios';
import { ActivityIndicator, Button, IconButton } from 'react-native-paper';
import ProfileProductCard from '@/components/ProfileProductCard';
import SkeletonLoader from '@/components/SkeletonLoader';
import ConfirmModal from '@/components/ConfirmModal';
import { RefreshControl } from 'react-native-gesture-handler';
import { breakpoints } from '@/constants/Utilities';
import LoadingSpinner from '@/components/LoadingSpinner';
import ModernText from '@/components/ModernText';
import ModernButton from '@/components/ModernButton';
import ModernView from '@/components/ModernView';
import { LIGHT_THEME, DARK_THEME } from '@/constants/Colors';

const { width } = Dimensions.get('window');

interface Product {
  id: number;
  title: string;
  title_formatted?: string;
  price: string;
  sale_price: string;
  status: string;
  stock_status: string;
  link?: string;
  gallery_image_urls: string[];
}

export default function ProfileTab({navigation}:any) {
  const theme = useColorScheme();
  const [loading, setLoading] = useState(true);
  // const [refreshing, setRefreshing] = useState(false);
  const {user, userApplicationPassword} = useContext(UserContext);
  const [userProfile, setUserProfile] = useState({});
  const [avatarURL, setAvatarURL] = useState({});
  const [sellerName, setSellerName] = useState('');
  const [confirmModalShow, setConfirmModalShow] = useState(false);
  const [productIDToDelete, setProductIDToDelete] = useState(null);
  const [inReviewCount, setInReviewCount] = useState(0);
  const [soldCount, setSoldCount] = useState(0);
  const [listingStatus, setListingStatus] = useState('all');

  // const onRefresh = useCallback(() => {
  //   setRefreshing(true);
    // getUser(); // to do use the UserContext / UserProvider to replace this
  // }, []);

  useEffect(() => {
    loadUserData();
    navigationOptions();
  }, []);

  useEffect(() => {
    setSellerName(user?.display_name)
  }, [user])

  async function loadUserData() {
    if (!user) {
      return;
    }
    const userId = user.ID;
    const time = new Date().getTime();
    axios.get(process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/wp/v2/users/me?timestamp=' + time, {
      headers: {
        'Authorization': 'Basic ' + btoa(user.user_login + ":" + userApplicationPassword)
      },
    }).then((res) => {
      if (res.data) {
        setUserProfile(res.data);
        if (res.data.mpp_avatar && !res.data.mpp_avatar.error_data) {
          setAvatarURL(res.data.mpp_avatar.full);
        }
        console.log('products', res.data.products);
        if (res.data.products.length > 0) {
          let in_review_count = 0;
          let sold_count = 0;
          res.data.products.forEach((product: Product) => {
            if (product.status == 'pending') {
              in_review_count++;              
            }
            if (product.stock_status == 'outofstock') {
              sold_count++;
            }
          });
          setInReviewCount(in_review_count);
          setSoldCount(sold_count);
        }
      }
    }).catch(err => {
      console.error(err);
      Alert.alert('Error', 'Failed to fetch user data.');
    }).finally(() => {
      setLoading(false);
    });
  }

  const handleDeleteProduct = async (product_id: any) => {
    setLoading(true);
    axios.delete(process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/wc/v3/products/' + product_id, {
      headers: {
        'Authorization': 'Basic ' + btoa(user.user_login + ":" + userApplicationPassword)
      },
    }).then(() => {
      loadUserData();
    }).catch((err) => {
      console.error(err);
    });
  }

  function navigationOptions() {
    navigation.setOptions({
      title: 'Profile',
      headerRight: () => {
        return (
          <IconButton
            icon={'pencil'}
            onPress={() => {
              navigation.navigate('EditProfile')
            }}
          />
        );
      },
    });    
  }

  return (
    <View 
      style={[
        (theme == 'dark' ? { backgroundColor: '#000000' } : { backgroundColor: '#f2f2f2' }),
        {
          minHeight: "100%",
          flex: 1
        }
      ]}>
      <ScrollView 
        style={styles.container}
        // refreshControl={
        //   <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        // }
      >
        {loading && <LoadingSpinner/>}
        {(!loading && user) && (
          <View>
            <ModernView variant="card" rounded="lg" padding={16} style={{marginBottom: 16}}>
              <View style={styles.sellerInfo}>
                {avatarURL && (
                  <Image
                    style={styles.profileImage}
                    source={{ uri: avatarURL }}
                    resizeMode="cover"
                  />
                )}
                <View style={{flex: 1}}>
                  <ModernText 
                    variant="headlineSmall"
                    weight="bold"
                    color="onSurface"
                    style={{marginBottom: 8}}
                  >
                    {sellerName}
                  </ModernText>
                  <ModernText 
                    variant="bodySmall"
                    color="onSurfaceVariant"
                  >
                    Seller Profile
                  </ModernText>
                </View>
              </View>
            </ModernView>

            {(userProfile && userProfile.products.length > 0) && (
              <ModernView variant="card" rounded="lg" padding={0} style={{marginBottom: 16}}>
                <View style={styles.sellerTabs}>
                  <Pressable 
                    style={[styles.tabButton, listingStatus === 'all' && styles.tabButtonActive]}
                    onPress={() => setListingStatus('all')}
                  >
                    <ModernText 
                      variant="titleSmall" 
                      weight="bold" 
                      align="center"
                      color={listingStatus === 'all' ? 'primary' : 'onSurfaceVariant'}
                    >
                      {userProfile?.products ? userProfile.products.length : 0}
                    </ModernText>
                    <ModernText 
                      variant="labelSmall" 
                      align="center"
                      color={listingStatus === 'all' ? 'primary' : 'onSurfaceVariant'}
                    >
                      All
                    </ModernText>
                  </Pressable>
                  <Pressable 
                    style={[styles.tabButton, listingStatus === 'review' && styles.tabButtonActive]}
                    onPress={() => setListingStatus('review')}
                  >
                    <ModernText 
                      variant="titleSmall" 
                      weight="bold" 
                      align="center"
                      color={listingStatus === 'review' ? 'primary' : 'onSurfaceVariant'}
                    >
                      {userProfile ? inReviewCount : 0}
                    </ModernText>
                    <ModernText 
                      variant="labelSmall" 
                      align="center"
                      color={listingStatus === 'review' ? 'primary' : 'onSurfaceVariant'}
                    >
                      In Review
                    </ModernText>
                  </Pressable>
                  <Pressable 
                    style={[styles.tabButton, listingStatus === 'sold' && styles.tabButtonActive]}
                    onPress={() => setListingStatus('sold')}
                  >
                    <ModernText 
                      variant="titleSmall" 
                      weight="bold" 
                      align="center"
                      color={listingStatus === 'sold' ? 'primary' : 'onSurfaceVariant'}
                    >
                      {userProfile ? soldCount : 0}
                    </ModernText>
                    <ModernText 
                      variant="labelSmall" 
                      align="center"
                      color={listingStatus === 'sold' ? 'primary' : 'onSurfaceVariant'}
                    >
                      Sold
                    </ModernText>
                  </Pressable>
                </View>
              </ModernView>
            )}

            {(userProfile && userProfile.products.length == 0) && (
              <ModernView variant="card" rounded="lg" padding={24} style={{marginBottom: 16}}>
                <ModernText variant="bodyLarge" color="onSurface" align="center" style={{marginBottom: 16}}>No products yet.</ModernText>
                <ModernButton 
                  label="Create Product"
                  onPress={() => {
                    navigation.navigate('CreateProductScreen');
                  }}
                  fullWidth
                />
              </ModernView>
            )}

            {(userProfile && userProfile.products) && (
              <View style={styles.productsList}>
                {(userProfile.products.map((product: Product, i: number) => {
                  if (
                    listingStatus === 'sold' && product.stock_status !== 'outofstock' ||
                    listingStatus === 'review' && product.status !== 'pending'
                  ) {
                    return null;
                  }
                  return (
                    <View
                      key={i}
                      style={{
                        width: (width >= breakpoints.md ? '33.33%' : '100%'),
                        paddingHorizontal: (width >= breakpoints.md ? 8 : 0),
                      }}
                    >
                      <ModernView 
                        variant="card"
                        rounded="lg"
                        padding={0}
                        style={styles.productItem}
                      >
                        <ProfileProductCard product={product} />
                        <View style={styles.productButtons}>
                          <ModernButton 
                            label="View"
                            onPress={() => {
                              navigation.navigate('SingleProductScreen', {id: parseInt(product.id)});
                            }}
                            variant="outline"
                            size="small"
                            style={{flex: 1}}
                          />
                          <ModernButton 
                            label="Edit"
                            onPress={() => {
                              navigation.navigate('EditProductScreen', {id: parseInt(product.id)});
                            }}
                            variant="outline"
                            size="small"
                            style={{flex: 1}}
                          />
                          <ModernButton 
                            label="Delete"
                            onPress={() => {
                              setProductIDToDelete(parseInt(product.id));
                              setConfirmModalShow(true);
                            }}
                            variant="error"
                            size="small"
                            style={{flex: 1}}
                          />
                        </View>
                      </ModernView>
                    </View>
                  );
                }))}
              </View>
            )}
          </View>
        )}
      </ScrollView>
      <ConfirmModal 
        text="Are you sure you want to delete this product?" 
        visible={confirmModalShow} 
        onConfirm={async () => {
          setConfirmModalShow(false);
          await handleDeleteProduct(productIDToDelete);
        }}
        onCancel={() => {
          setConfirmModalShow(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 8,
    marginHorizontal: 8,
    marginBottom: 96,
  },
  sellerInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: "center",
    columnGap: 16,
  },
  profileImage: {
    height: 96,
    width: 96,
    borderRadius: 48,
  },
  sellerTabs: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    flexDirection: 'row',
    columnGap: 8,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabButtonActive: {
    borderBottomColor: 'rgb(0, 0, 0)',
  },
  productsList: {
    flexDirection: 'row',
    rowGap: 16,
    flexWrap: 'wrap',
  },
  productItem: {
    ...ProductCardStyles.card,
  },
  productButtons: {
    flexDirection: 'row',
    marginHorizontal: 8,
    marginBottom: 8,
    gap: 4, 
    justifyContent: 'center',
  },
  skeletonLoaderItem: {
    marginBottom: 16,
  },
});
