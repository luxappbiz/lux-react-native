import axios from 'axios';
import * as ImagePicker from 'expo-image-picker';
import React, { useContext } from 'react';
import { useEffect, useRef, useState } from 'react';
import { Animated, Image, useColorScheme, Pressable, Keyboard, StyleSheet, ScrollView, KeyboardAvoidingView } from 'react-native';
import { UserContext } from '../context/user-context';
import { Button, TextInput } from 'react-native-paper';
import { View } from 'react-native';
import SkeletonLoader from '@/components/SkeletonLoader';
import { ThemeStyles } from '@/constants/Theme';

export default function ProfileEditScreen({navigation}:any) {
  const theme = useColorScheme();
  const [loading, setLoading] = useState(true);
  const {user, userApplicationPassword} = useContext(UserContext);
  const [userProfile, setUserProfile] = useState({});
  const [loadingProfileImage, setLoadingProfileImage] = useState(true);

  const [avatarURL, setAvatarURL] = useState({});
  const [sellerName, setSellerName] = useState('');
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const keyboardHeight = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadUserData();
  }, []);

  useEffect(()=>{
    setSellerName(user?.user?.display_name)
  }, [user])

  async function loadUserData() {
    if (!user) {
      return;
    }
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
      }
    }).catch(err => {
      console.log(err);
      alert('Error, unable to load user information.');
    }).finally(() => {
      setLoading(false);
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

  if (loading) {
    return <>
      {Array.from({ length: 5 }).map((_, index) => (
        <SkeletonLoader key={index} width="100%" height={64} style={styles.skeletonLoaderItem} />
      ))}
    </>
  }

  return (
    <KeyboardAvoidingView 
      behavior="padding" 
      enabled   
      keyboardVerticalOffset={((avatarURL && avatarURL.uri)?300:100)}
      style={[
      (theme == 'dark' ? { backgroundColor: '#000000' } : { backgroundColor: '#f2f2f2' }),
      {
        flex: 1,
        flexDirection: 'column',
        justifyContent: 'center',
        paddingHorizontal: 8
        // minHeight: "100%",
        // flex: 1,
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
    </KeyboardAvoidingView>
  );   
}

const styles = StyleSheet.create({
  skeletonLoaderItem: {
    marginBottom: 16,
  },
});