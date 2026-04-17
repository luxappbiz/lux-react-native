import React, { useCallback, useEffect, useState, useLayoutEffect, useContext, useRef } from 'react';
import { StyleSheet, ScrollView, Pressable, View, useColorScheme, KeyboardAvoidingView, Platform, Keyboard, Animated, Alert, Image, Dimensions } from 'react-native';
import { UserContext } from '../context/user-context';
import { RootStackParamList } from '@/constants/RootStackParamList';
import { ProductCardStyles } from '@/constants/RootStyles';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import axios from 'axios';
import { ActivityIndicator, SegmentedButtons, Button, IconButton, TextInput } from 'react-native-paper';
import ProfileProductCard from '@/components/ProfileProductCard';
import SkeletonLoader from '@/components/SkeletonLoader';
import ConfirmModal from '@/components/ConfirmModal';
import { RefreshControl } from 'react-native-gesture-handler';
import { ThemeStyles } from '@/constants/Theme';
import { breakpoints } from '@/constants/Utilities';
import LoadingSpinner from '@/components/LoadingSpinner';
import ModernText from '@/components/ModernText';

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
        {loading && (
          // <>
          //   {Array.from({ length: 5 }).map((_, index) => (
          //     <SkeletonLoader key={index} width="100%" height={64} style={styles.skeletonLoaderItem} />
          //   ))}
          // </>
          <LoadingSpinner/>
        )}
        {(!loading && user) && (
          <View>
            <View style={styles.sellerInfo}>
              {avatarURL && (
                <Image
                  style={styles.profileImage}
                  source={{ uri: avatarURL }}
                  resizeMode="cover"
                />
              )}
              <ModernText 
                variant="headlineSmall"
                weight="bold"
                color="onSurface"
                style={{marginBottom: 8}}
              >
                {sellerName}
              </ModernText>
              {/*(user && user.info) && (
                <Text style={styles.sellerEmail}>{user.info?.email}</Text>
              )*/}
            </View>
            {(userProfile && userProfile.products.length > 0) && (
              <View style={styles.sellerTabs}>
                <Button mode="outlined" buttonColor={theme == 'dark' ? '#000' : '#fff'} onPress={() => {
                  setListingStatus('all');
                }} style={{ flex: 1, borderRadius: 4 }} 
                  disabled={listingStatus == 'all'}>
                  <View>
                    <ModernText variant="titleSmall" weight="bold" align="center">{userProfile?.products ? userProfile.products.length : 0}</ModernText>
                    <ModernText variant="labelSmall" color="secondary" align="center">All</ModernText>
                  </View>
                </Button>
                <Button mode="outlined" buttonColor={theme == 'dark' ? '#000' : '#fff'} onPress={() => {
                  setListingStatus('review');
                }} style={{ flex: 1, borderRadius: 4 }} 
                  disabled={listingStatus == 'review'}>
                  <View>
                    <ModernText variant="titleSmall" weight="bold" align="center">{userProfile ? inReviewCount : 0}</ModernText>
                    <ModernText variant="labelSmall" color="secondary" align="center">In Review</ModernText>
                  </View>
                </Button>
                {/*
                  * To Do: Only listed products
                <Button mode="outlined" buttonColor="#fff" onPress={() => {
                  setListingStatus('all');
                }} 
                  disabled={listingStatus == 'listed'}>
                  <View>
                    <Text style={styles.sellerTabValue}>{userProfile?.products ? userProfile.products.length : 0}</Text>
                    <Text style={styles.sellerTabLabel}>Listed</Text>
                  </View>
                </Button>
                */}
                <Button mode="outlined" buttonColor={theme == 'dark' ? '#000' : '#fff'} onPress={() => {
                  setListingStatus('sold');
                }} 
                  style={{ flex: 1, borderRadius: 4 }}
                  disabled={listingStatus == 'sold'}>
                  <View>
                    <ModernText variant="titleSmall" weight="bold" align="center">{userProfile ? soldCount : 0}</ModernText>
                    <ModernText variant="labelSmall" color="secondary" align="center">Sold</ModernText>
                  </View>
                </Button>
              </View>
            )}
            {(userProfile && userProfile.products.length == 0) && (
              <View style={{ paddingVertical: 16 }}>
                <ModernText variant="bodyLarge" color="onSurface" align="center" style={{marginBottom: 16}}>No products yet.</ModernText>
                <Button mode="contained" onPress={() => {
                  navigation.navigate('CreateProductScreen');
                }}>Create Product</Button>
              </View>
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
                      style={{
                        width: (width >= breakpoints.md ? '33.33%' : '100%'),
                        paddingHorizontal: (width >= breakpoints.md ? 8 : 0),
                      }}
                    >
                      <View 
                        style={[
                          styles.productItem,
                          {
                            backgroundColor: (theme == 'dark' ? '#000' : '#fff'),
                            borderColor: (theme == 'dark' ? '#fff' : '#000'),
                          }
                        ]} 
                        key={i}
                      >
                        <ProfileProductCard product={product} />
                        <View style={styles.productButtons}>
                          <Button onPress={() => {
                              navigation.navigate('SingleProductScreen', {id: parseInt(product.id)});
                            }}
                            icon="eye" mode="outlined"
                            style={{ backgroundColor: (theme == 'dark' ? '#000' : '#f2f2f2') }}
                          >
                            View
                          </Button>
                          <Button onPress={() => {
                              navigation.navigate('EditProductScreen', {id: parseInt(product.id)});
                            }}
                            icon="pencil" mode="outlined"
                            style={{ backgroundColor: (theme == 'dark' ? '#000' : '#f2f2f2') }}
                          >
                            Edit
                          </Button>
                          <Button onPress={() => {
                              setProductIDToDelete(parseInt(product.id));
                              setConfirmModalShow(true);
                            }}
                            icon="delete" mode="outlined"
                            style={{ backgroundColor: (theme == 'dark' ? '#000' : '#f2f2f2') }}
                          >
                            Delete
                          </Button>
                        </View>
                      </View>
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
    justifyContent: "center",
    columnGap: 16,
    padding: 8,
    marginVertical: 16,
    marginHorizontal: 8,
  },
  profileImage: {
    height: 96,
    width: 96,
    borderRadius: '50%',
  },
  sellerName: {
    textAlign: "center",
    textTransform: "capitalize",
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
    flexDirection: 'row',
    columnGap: 16,
    marginBottom: 8,
  },
  sellerTab: {
    textAlign: "center",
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
