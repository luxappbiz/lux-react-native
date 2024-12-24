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

export default function ProfileTab({navigation}:any) {
  const theme = useColorScheme();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const {user, userApplicationPassword} = useContext(UserContext);
  const [userProfile, setUserProfile] = useState({});
  const [userLoaded, setUserLoaded] = useState(true);
  const [editProfileShow, setEditProfileShow] = useState(false);
  const [avatarURL, setAvatarURL] = useState('http://luxapp.biz/wp-content/uploads/2024/11/LUX-Bugatti.png');
  const [sellerName, setSellerName] = useState('');
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [confirmModalShow, setConfirmModalShow] = useState(false);
  const [productIDToDelete, setProductIDToDelete] = useState(null);

  // const onRefresh = useCallback(() => {
  //   setRefreshing(true);
    // getUser(); // to do use the UserContext / UserProvider to replace this
  // }, []);

  useEffect(() => {
    loadUserData();
  }, []);

  async function loadUserData() {
    // console.log('loadUserData _user', _user);
    if (!user) {
      return;
    }
    const userId = user.ID;
    axios.get(process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/wp/v2/users/' + userId).then((res) => {
      console.log('loadUserData', res.data)
      if (res.data) {
        setUserProfile(res.data)
        // setFirstName(res.data.name);
        // setEmail(res.data.info.email);
      }
      // setLastName(res.data.last_name) // to do
    }).catch(err => {
      console.log(err);
      alert('Error, unable to load user information.');
    }).finally(() => {
      setLoading(false);
    });
  }

  const handleDeleteProduct = async (product_id: any) => {
    // let _user = await AsyncStorage.getItem('_user');
    // const application_password = await AsyncStorage.getItem('_user_application_password');
    // if (!_user) {
    //   return;
    // }
    // _user = JSON.parse(_user)
    // const userId = _user.ID;
    axios.delete(process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/wc/v3/products/' + product_id, {
      headers: {
        'Authorization': 'Basic ' + btoa(user.user_login + ":" + userApplicationPassword)
      }
    }).then(() => {
      setLoading(false);      
    }).catch((err) => {
      console.error(err);
    });
  }

  useEffect(() => {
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
  }, []);

  useEffect(() => {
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
  }, [editProfileShow]);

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

  if (editProfileShow) {
    return (
      <View style={[
        (theme == 'dark' ? { backgroundColor: '#000000' } : { backgroundColor: '#f2f2f2' }),
        { paddingHorizontal: 16,
          minHeight: "100%"
        }
      ]}>
        <Pressable onPress={selectImage}>
          {(avatarURL) ? (
            <Image 
              style={{ width:'100%', height: 320 }} 
              source={{ uri: avatarURL }} />
          ) : (
            <View style={{
              padding: 96,
            }}>
              <Button icon="plus" mode="contained">Select Image</Button>
            </View>
          )}
        </Pressable>
        {avatarURL && (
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
            value={user.display_name}
            onChangeText={(value) => setSellerName(value)}
            style={(theme == 'dark' ? ThemeStyles.textInputDark : ThemeStyles.textInputLight)}
            placeholderTextColor="#000000"
          />
        </View>
        <Button 
          loading={updatingProfile} 
          // disabled={updatingProfile} 
          disabled // to do
          mode="contained" 
          onPress={() => {
            alert('Do something');
          }}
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
        {minHeight: "100%"}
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
              <View style={styles.sellerTab}>
                <Text style={styles.sellerTabValue}>{userProfile ? userProfile.products.length: 0}</Text>
                <Text style={styles.sellerTabLabel}>listed</Text>
              </View>
            </View>
            {userProfile ? userProfile.products.map((product:any, i:any) => {
              return (
                <View style={styles.productItem} key={i}>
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
