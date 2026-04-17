import axios from 'axios';
import * as ImagePicker from 'expo-image-picker';
import React, { useContext } from 'react';
import { useEffect, useRef, useState } from 'react';
import { Animated, Image, useColorScheme, Pressable, Keyboard, StyleSheet, ScrollView, KeyboardAvoidingView, Alert } from 'react-native';
import { UserContext } from '../context/user-context';
import { View } from 'react-native';
import LoadingSpinner from '@/components/LoadingSpinner';
import { ModernTextInput } from '@/components/ModernTextInput';
import { ModernButton } from '@/components/ModernButton';

export default function ProfileEditScreen({navigation}:any) {
  const theme = useColorScheme();
  const [loading, setLoading] = useState(true);
  const {user, userApplicationPassword} = useContext(UserContext);
  const [userProfile, setUserProfile] = useState({});
  const [loadingProfileImage, setLoadingProfileImage] = useState(true);

  const [avatarURL, setAvatarURL] = useState({});
  const [sellerName, setSellerName] = useState('');
  const [sellerNameError, setSellerNameError] = useState('');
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
    setSellerNameError('');
    
    if (!sellerName || !sellerName.trim()) {
      setSellerNameError('Seller name is required');
      return;
    }
    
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
      console.log(err.response?.data);
      Alert.alert('Error', 'Unable to update profile. Please check your internet and try again.');
    }).finally(()=>{
      setUpdatingProfile(false);
    });
  }

  if (loading) {
    return <LoadingSpinner/>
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
      <Pressable 
        onPress={selectImage}
        accessible={true}
        accessibilityLabel="Select profile image"
        accessibilityHint="Press to choose a photo from your device"
        accessibilityRole="button"
        testID="select-profile-image"
      >
        {(avatarURL && avatarURL.uri) ? (
          <>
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
              accessibilityLabel="Current profile image"
            />
          </>
        ) : (
          <View style={{
            padding: 96,
          }}>
            <ModernButton 
              icon="plus" 
              label="Select Image"
              onPress={selectImage}
            />
          </View>
        )}
      </Pressable>
      {(avatarURL && avatarURL.uri) && (
        <ModernButton 
          label='Remove Image'
          onPress={() => {
            setAvatarURL(null);
          }}
          variant="outline"
          fullWidth
          style={{
            marginVertical: 16
          }}
          accessibilityLabel="Remove profile image"
          accessibilityHint="Press to delete your current profile image"
          testID="remove-profile-image"
        />
      )}
      <View style={{ marginBottom: 16 }}>
        <ModernTextInput
          label="Seller Name"
          placeholder="Enter your seller name"
          value={sellerName}
          onChangeText={(value) => setSellerName(value)}
          error={sellerNameError}
          icon="account"
          accessibilityLabel="Seller Name"
          accessibilityHint="Enter your business name or seller name"
          testID="seller-name-input"
        />
      </View>
      <ModernButton 
        label="Update Profile"
        loading={updatingProfile} 
        disabled={updatingProfile} 
        onPress={updateProfile}
        fullWidth
        accessibilityLabel="Update Profile"
        accessibilityHint="Press to save your profile changes"
        testID="update-profile-button"
      />
    </KeyboardAvoidingView>
  );   
}

const styles = StyleSheet.create({
  skeletonLoaderItem: {
    marginBottom: 16,
  },
});