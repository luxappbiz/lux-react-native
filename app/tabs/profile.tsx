import { useCallback, useEffect, useState, useLayoutEffect, useContext } from 'react';
import { StyleSheet, ScrollView, Pressable, View, useColorScheme } from 'react-native';
import { UserContext } from '../context/user-context';
import { RootStackParamList } from '@/constants/RootStackParamList';
import { ProductCardStyles } from '@/constants/RootStyles';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'react-native';

import { ActivityIndicator, SegmentedButtons, Button, Text, IconButton, TextInput } from 'react-native-paper';

import ProfileProductCard from '@/components/ProfileProductCard';
import SkeletonLoader from '@/components/SkeletonLoader';
import ConfirmModal from '@/components/ConfirmModal';
import { RefreshControl } from 'react-native-gesture-handler';

import { ThemeStyles } from '@/constants/Theme';
import React from 'react';

export default function ProfileTab({navigation}:any) {
  const theme = useColorScheme();
  const [loading, setLoading] = useState(true);
  const [loadingProfileImage, setLoadingProfileImage] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const {user, userApplicationPassword} = useContext(UserContext);
  const [userProfile, setUserProfile] = useState({});
  const [userLoaded, setUserLoaded] = useState(true);
  const [editProfileShow, setEditProfileShow] = useState(false);
  const [avatarURL, setAvatarURL] = useState({});
  const [sellerName, setSellerName] = useState('');
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [confirmModalShow, setConfirmModalShow] = useState(false);
  const [productIDToDelete, setProductIDToDelete] = useState(null);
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
    navigationOptions();
  }, [editProfileShow]);

  useEffect(()=>{
    setSellerName(user?.user?.display_name)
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
      console.log(res.data);
      if (res.data) {
        setUserProfile(res.data);
        if (res.data.mpp_avatar) {
          setAvatarURL({
            uri: res.data.mpp_avatar.full
          });
        }
        if (res.data.products.length > 0) {
          let sold_count = 0;
          res.data.products.forEach((product) => {
            if (product.stock_status == 'outofstock') {
              sold_count++;              
            }
          });
          setSoldCount(sold_count);
        }
      }
    }).catch(err => {
      console.log(err);
      alert('Error, unable to load user information.');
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
      title: !editProfileShow ? 'Profile' : 'Edit Profile',
      headerRight: () => {
        return (
          <IconButton
            icon={!editProfileShow ? 'pencil' : 'close'}
            onPress={() => {
              if (!editProfileShow) {
                setEditProfileShow(true);
              } else {
                setEditProfileShow(false);                
              }
            }}
          />
        );
      },
    });    
  }

  const selectImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      alert('Permission to access media library is required!');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });
    if (!result.canceled) {
      setAvatarURL(result.assets[0]);
    }
  };

  const updateProfile = () => {
    setUpdatingProfile(true)
    const formData = new FormData()
    formData.append('display_name', sellerName);
    if (avatarURL.fileName) {
      formData.append("profile_image", {
        uri: avatarURL.uri,
        type: avatarURL.mimeType,
        name: avatarURL.fileName,
      });
    }
    axios({
      url: process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/lux/v1/user/',
      method: 'POST',
      data: formData,
      headers: {
        "Content-Type": "multipart/form-data",
        'Authorization': 'Basic ' + btoa(user.user_login+":"+userApplicationPassword)
      },
    }).then((res) => {
      alert('Profile Updated 🎉');
    }).catch((err) => {
      console.log("err.response");
      console.log(err.response.data);
      alert('Error, unable to update profile. Please check your internet and try again.');
    }).finally(()=>{
      setUpdatingProfile(false);
    });
  }

  if (editProfileShow) {
    console.log({avatarURL})

    return (
      <View style={[
        (theme == 'dark' ? { backgroundColor: '#000000' } : { backgroundColor: '#f2f2f2' }),
        { paddingHorizontal: 16,
          minHeight: "100%"
        }
      ]}>
        <Pressable onPress={selectImage}>
          {(avatarURL && avatarURL.uri) ? (
            <>
              {loadingProfileImage && (
                <SkeletonLoader
                  width="100%"
                  height={320}
                  style={{
                    marginVertical: 16
                  }}
                />
              )}
              <Image 
                style={{ 
                  width:'100%', 
                  height: 320,
                  marginBottom: 16,
                }} 
                source={avatarURL}
                onLoadStart={()=>{
                  setLoadingProfileImage(avatarURL.uri != null)
                }}
                onLoadEnd={()=>{
                  setLoadingProfileImage(false)
                }}
              />
            </>
          ) : (
            <View style={{
              padding: 96,
            }}>
              <Button icon="plus" mode="contained">Select Image</Button>
            </View>
          )}
        </Pressable>
        {(avatarURL && avatarURL.uri) && (
          <Button 
            icon='close'
            style={{
              marginVertical: 16
            }}
            onPress={() => {
              setAvatarURL(null);
            }}
            mode="outlined"
          >Remove Image</Button>
        )}
        <View style={{ marginBottom: 16 }}>
          <TextInput
            label="Seller Name"
            defaultValue={user.display_name}
            value={sellerName}
            onChangeText={(value) => setSellerName(value)}
            style={(theme == 'dark' ? ThemeStyles.textInputDark : ThemeStyles.textInputLight)}
            placeholderTextColor="#000000"
          />
        </View>
        <Button 
          loading={updatingProfile} 
          disabled={updatingProfile} 
          mode="contained" 
          onPress={updateProfile}
        >
          Update Profile
        </Button>
      </View>
    );   
  }

  return (
    <View 
      style={[
        (theme == 'dark' ? { backgroundColor: '#000000' } : { backgroundColor: '#f2f2f2' }),
        {
          minHeight: "100%",
          flex:1
        }
      ]}>
      <ScrollView 
        style={styles.productsList}
        // refreshControl={
        //   <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        // }
      >
        {loading && (
          <>
            {Array.from({ length: 5 }).map((_, index) => (
              <SkeletonLoader key={index} width="100%" height={64} style={styles.skeletonLoaderItem} />
            ))}
          </>
        )}
        {(!loading && user) && (
          <View>
            <View style={styles.sellerInfo}>
              <Text 
                style={[
                  styles.sellerName,
                  (theme == 'dark' ? ThemeStyles.textWhite : ThemeStyles.textBlack),
                ]}
              >{user.display_name}</Text>
              {/*(user && user.info) && (
                <Text style={styles.sellerEmail}>{user.info?.email}</Text>
              )*/}
            </View>
            <View style={styles.sellerTabs}>
              <Button mode="outlined" buttonColor="#fff" onPress={() => {
                setListingStatus('all');
              }} style={{ borderRadius: 4 }} 
                disabled={listingStatus == 'all'}>
                <View>
                  <Text style={styles.sellerTabValue}>{userProfile?.products ? userProfile.products.length : 0}</Text>
                  <Text style={styles.sellerTabLabel}>All</Text>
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
              <Button mode="outlined" buttonColor="#fff" onPress={() => {
                setListingStatus('sold');
              }} 
                style={{ borderRadius: 4 }}
                disabled={listingStatus == 'sold'}>
                <View>
                  <Text style={styles.sellerTabValue}>{userProfile ? soldCount : 0}</Text>
                  <Text style={styles.sellerTabLabel}>Sold</Text>
                </View>
              </Button>
            </View>
            {(userProfile && userProfile.products) ? userProfile.products.map((product:any, i:any) => {
              if (listingStatus == 'sold' && product.stock_status != 'outofstock') {
                return null;
              }
              if (listingStatus != 'all') {
              }
              return (
                <View style={[
                  styles.productItem,
                  (theme == 'dark' ? { backgroundColor: '#000000' } : { backgroundColor: '#ffffff' }),
                  (theme == 'dark' ? { borderColor: '#ffffff' } : { borderColor: '#000000' }),
                ]} key={i}>
                  <ProfileProductCard product={product} />
                  <View style={styles.productButtons}>
                    <Button onPress={() => {
                        navigation.navigate('SingleProductScreen', {id: parseInt(product.id)});
                      }}
                      icon="eye" mode="outlined"
                      style={(theme == 'dark' ? { backgroundColor: '#000000' } : { backgroundColor: '#f2f2f2' })}
                    >
                      View
                    </Button>
                    <Button onPress={() => {
                        navigation.navigate('EditProductScreen', {id: parseInt(product.id)});
                      }}
                      icon="pencil" mode="outlined"
                      style={(theme == 'dark' ? { backgroundColor: '#000000' } : { backgroundColor: '#f2f2f2' })}
                    >
                      Edit
                    </Button>
                    <Button onPress={() => {
                        setProductIDToDelete(parseInt(product.id));
                        setConfirmModalShow(true);
                      }}
                      icon="delete" mode="outlined"
                      style={(theme == 'dark' ? { backgroundColor: '#000000' } : { backgroundColor: '#f2f2f2' })}
                    >
                      Delete
                    </Button>
                  </View>
                </View>
              )
            }) : <></>}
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
    borderTopWidth: 1,
    borderTopColor: 'gray',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: 'gray',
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
    marginTop: 8,
    marginHorizontal: 8,
    marginBottom: 96,
  },
  productItem: {
    ...ProductCardStyles.card,
    marginBottom: 16,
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
