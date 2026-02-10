import axios from 'axios';
import * as ImagePicker from 'expo-image-picker';
import React, { useContext } from 'react';
import { useEffect, useRef, useState } from 'react';
import { Image, useColorScheme, Pressable, Keyboard, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Alert, View, Text } from 'react-native';
import { UserContext } from '../context/user-context';
import { TextInput } from 'react-native-paper';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';

export default function ProfileEditScreen({ navigation }: any) {
  const theme = useColorScheme();
  const isDark = theme === 'dark';
  const [loading, setLoading] = useState(true);
  const { user, userApplicationPassword } = useContext(UserContext);
  const [userProfile, setUserProfile] = useState({});
  const [loadingProfileImage, setLoadingProfileImage] = useState(true);

  const [avatarURL, setAvatarURL] = useState<any>(null);
  const [sellerName, setSellerName] = useState('');
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const keyboardHeight = useRef(0);

  const textColor = isDark ? '#fff' : '#1a1a1a';
  const mutedText = isDark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.4)';
  const cardBg = isDark ? '#16161e' : '#fff';
  const pageBg = isDark ? '#0a0a0f' : '#f2f3f7';
  const inputBg = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)';

  useEffect(() => {
    loadUserData();
  }, []);

  useEffect(() => {
    if (user?.display_name) {
      setSellerName(user.display_name);
    } else if (user?.name) {
      setSellerName(user.name);
    } else if (user?.user?.display_name) {
      setSellerName(user.user.display_name);
    }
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
      if (res.data) {
        setUserProfile(res.data);
        if (res.data.name || res.data.display_name) {
          setSellerName(res.data.name || res.data.display_name || '');
        }
        if (res.data.mpp_avatar) {
          const avatarUri = typeof res.data.mpp_avatar.full === 'string'
            ? res.data.mpp_avatar.full
            : (res.data.mpp_avatar.full?.url || res.data.mpp_avatar.full?.src || '');
          if (avatarUri) {
            setAvatarURL({ uri: avatarUri });
          }
        }
      }
    }).catch(err => {
      console.log(err);
      Alert.alert('Error', 'Unable to load user information.');
    }).finally(() => {
      setLoading(false);
    });
  }

  const selectImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Media library access is required!');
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
    if (!sellerName.trim()) {
      Alert.alert('Error', 'Seller name is required.');
      return;
    }
    setUpdatingProfile(true);
    const formData = new FormData();
    formData.append('display_name', sellerName);
    if (avatarURL?.fileName) {
      formData.append("profile_image", {
        uri: avatarURL.uri,
        type: avatarURL.mimeType,
        name: avatarURL.fileName,
      } as any);
    }
    axios({
      url: process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/lux/v1/user/',
      method: 'POST',
      data: formData,
      headers: {
        "Content-Type": "multipart/form-data",
        'Authorization': 'Basic ' + btoa(user.user_login + ":" + userApplicationPassword)
      },
    }).then((res) => {
      Alert.alert('Success', 'Profile Updated 🎉');
      navigation.goBack();
    }).catch((err) => {
      console.log("err.response", err.response?.data);
      Alert.alert('Error', 'Unable to update profile. Please check your internet and try again.');
    }).finally(() => {
      setUpdatingProfile(false);
    });
  }

  if (loading) {
    return (
      <View style={[styles.screen, { backgroundColor: pageBg }]}>
        <LoadingSpinner />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      enabled
      keyboardVerticalOffset={avatarURL ? 300 : 100}
      style={[styles.screen, { backgroundColor: pageBg }]}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.section, { backgroundColor: cardBg, ...cardShadow(isDark) }]}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)' }]}>
              <Ionicons name="image-outline" size={20} color={textColor} />
            </View>
            <Text style={[styles.sectionTitle, { color: textColor }]}>Profile Photo</Text>
          </View>
          <Pressable onPress={selectImage} style={styles.imageContainer}>
            {avatarURL?.uri ? (
              <View style={styles.imageWrapper}>
                <Image
                  source={{ uri: avatarURL.uri }}
                  style={styles.profileImage}
                  onLoadStart={() => setLoadingProfileImage(true)}
                  onLoadEnd={() => setLoadingProfileImage(false)}
                />
                <Pressable
                  onPress={(e) => {
                    e.stopPropagation();
                    setAvatarURL(null);
                  }}
                  style={styles.removeImageButton}
                >
                  <Ionicons name="close-circle" size={24} color="#ef4444" />
                </Pressable>
              </View>
            ) : (
              <View style={[styles.imagePlaceholder, { backgroundColor: inputBg, borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)' }]}>
                <Ionicons name="camera-outline" size={32} color={mutedText} />
                <Text style={[styles.placeholderText, { color: mutedText }]}>Tap to select image</Text>
              </View>
            )}
          </Pressable>
        </View>

        <View style={[styles.section, { backgroundColor: cardBg, ...cardShadow(isDark) }]}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)' }]}>
              <Ionicons name="person-outline" size={20} color={textColor} />
            </View>
            <Text style={[styles.sectionTitle, { color: textColor }]}>Display Name</Text>
          </View>
          <View style={[styles.inputWrapper, { backgroundColor: inputBg }]}>
            <TextInput
              value={sellerName}
              onChangeText={(value) => setSellerName(value)}
              placeholder="Enter your display name"
              placeholderTextColor={mutedText}
              style={styles.input}
              contentStyle={{ color: textColor }}
              mode="flat"
            />
          </View>
        </View>

        <Pressable
          onPress={updateProfile}
          disabled={updatingProfile || !sellerName.trim()}
          style={[
            styles.updateButton,
            {
              backgroundColor: isDark ? '#fff' : '#1a1a1a',
              opacity: (updatingProfile || !sellerName.trim()) ? 0.5 : 1,
            }
          ]}
        >
          {updatingProfile ? (
            <Text style={[styles.updateButtonText, { color: isDark ? '#0a0a0f' : '#fff' }]}>Updating...</Text>
          ) : (
            <>
              <Ionicons name="checkmark-circle-outline" size={18} color={isDark ? '#0a0a0f' : '#fff'} />
              <Text style={[styles.updateButtonText, { color: isDark ? '#0a0a0f' : '#fff' }]}>Update Profile</Text>
            </>
          )}
        </Pressable>

        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function cardShadow(isDark: boolean) {
  return Platform.select({
    ios: {
      shadowColor: isDark ? '#000' : 'rgba(0,0,0,0.06)',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: isDark ? 0.35 : 1,
      shadowRadius: 12,
    },
    android: {
      elevation: isDark ? 0 : 4,
    },
  });
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 12,
    gap: 12,
  },
  section: {
    borderRadius: 18,
    padding: 20,
    gap: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 4,
  },
  sectionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  imageContainer: {
    width: '100%',
  },
  imageWrapper: {
    position: 'relative',
    width: '100%',
    borderRadius: 18,
    overflow: 'hidden',
  },
  profileImage: {
    width: '100%',
    height: 280,
    borderRadius: 18,
  },
  removeImageButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
    padding: 4,
  },
  imagePlaceholder: {
    width: '100%',
    height: 200,
    borderRadius: 18,
    borderWidth: 2,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  placeholderText: {
    fontSize: 14,
    fontWeight: '500',
  },
  inputWrapper: {
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  input: {
    flex: 1,
    backgroundColor: 'transparent',
    fontSize: 15,
  },
  updateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 8,
  },
  updateButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
});
