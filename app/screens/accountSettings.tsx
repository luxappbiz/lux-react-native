import { useContext, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, useColorScheme, Platform, Pressable, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Button, TextInput } from 'react-native-paper';
import axios from 'axios';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/constants/RootStackParamList';
import { UserContext } from '../context/user-context';
import LoadingSpinner from '@/components/LoadingSpinner';
import React from 'react';
import { Ionicons } from '@expo/vector-icons';

type Props = NativeStackScreenProps<RootStackParamList, 'AccountSettingsScreen'>;

export default function AccountSettingsScreen({route, navigation}:Props) {
  const {user, setUserApplicationPassword} = useContext(UserContext);
  const theme = useColorScheme();
  const isDark = theme === 'dark';
  const [loading, setLoading] = useState(true);
  const [userUpdating, setUserUpdating] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [oldPassword, setOldPassword] = useState('');
  const [oldPasswordVisible, setOldPasswordVisible] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordVisible, setNewPasswordVisible] = useState(false);
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [confirmNewPasswordVisible, setConfirmNewPasswordVisible] = useState(false);
  const _userContext = useContext(UserContext);

  const textColor = isDark ? '#fff' : '#1a1a1a';
  const mutedText = isDark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.4)';
  const cardBg = isDark ? '#16161e' : '#fff';
  const pageBg = isDark ? '#0a0a0f' : '#f2f3f7';
  const inputBg = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)';
  const borderColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';

  const inputTheme = {
    colors: {
      primary: isDark ? '#fff' : '#1a1a1a',
      onSurfaceVariant: mutedText,
      surfaceVariant: inputBg,
    },
    roundness: 12,
  };

  useEffect(() => {
    loadUserData();
  }, []);

  async function loadUserData() {
    if (!user) {
      return;
    }
    axios.get(process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/wp/v2/users/me', {
      headers: {
        'Authorization': 'Basic ' + btoa(_userContext?.user?.user_login + ":" + _userContext?.userApplicationPassword)
      },
    }).then((res) => {
      if (res.data) {
        if (res.data.first_name) {
          setFirstName(res.data.first_name);
        } else {
          setFirstName(res.data.name);
        }
        if (res.data.last_name) {
          setLastName(res.data.last_name);
        }
        setEmail(res.data.info.email);
      }
    }).catch(err => {
      console.log(err.response);
      Alert.alert('Error', 'Unable to load user information.');
    }).finally(() => {
      setLoading(false);
    });
  }

  const updateProfile = async () => {
    let _user = await AsyncStorage.getItem('_user') as any;
    _user = JSON.parse(_user)
    const userId = _user.ID
    setUserUpdating(true)
    axios.put(process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/wc/v3/customers/' + userId, {
        "first_name": firstName,
        "last_name": lastName,
      },
      {
        headers: {
          'Authorization': 'Basic ' + process.env.EXPO_PUBLIC_WOOCOMMERCE_AUTH_CODE
      }
    }).then((res) => {
      setFirstName(res.data.first_name);
      setLastName(res.data.last_name);
      Alert.alert('Success', 'Profile updated successfully.');
    }).catch(err=>{
      console.log(err);
      Alert.alert('Error', 'Unable to update user information.');
    }).finally(()=>{
      setUserUpdating(false);
    })
  }

  const updatePassword = async () => {
    let _user = await AsyncStorage.getItem('_user') as any;
    _user = JSON.parse(_user)
    if (!oldPassword) {
      Alert.alert('Error', 'Please enter existing password');
      return
    }
    if (!newPassword || !confirmNewPassword) {
      Alert.alert('Error', 'Please enter both new and confirm password');
      return
    }
    if (newPassword != confirmNewPassword) {
      Alert.alert('Error', 'New password and confirm password do not match');
      return
    }
    const _user_application_password = await AsyncStorage.getItem('_user_application_password');
    if (!_user_application_password) {
      Alert.alert('Error', 'Please login again.');
      return;
    }
    setUserUpdating(true)
    try {
      const validate_password_response = await axios.post(process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/lux/v1/validate-password', {
        'id':_user.ID,
        'password':oldPassword
      })
      if (!validate_password_response.data || !validate_password_response.data.success) {
        setUserUpdating(false);
        Alert.alert('Error', 'Incorrect current password.');
        return;
      }
      setUserApplicationPassword(validate_password_response.data.application_password);
      const password_update_response = await axios.post(process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/wp/v2/users/me',{
        "password": newPassword,
      }, {
        headers: {
          'Authorization': 'Basic ' + btoa(_user.user_login+":"+validate_password_response.data.application_password)
        }
      })
      Alert.alert('Success', 'Password updated successfully');
      setOldPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch($error) {
      console.log($error)
      Alert.alert('Error', 'Unable to update password.');
    }
    setUserUpdating(false)
  }

  if (loading) {
    return (
      <View style={[styles.screen, { backgroundColor: pageBg }]}>
        <LoadingSpinner />
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: pageBg }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.section, { backgroundColor: cardBg, ...cardShadow(isDark) }]}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)' }]}>
              <Ionicons name="person-outline" size={20} color={isDark ? '#fff' : '#1a1a1a'} />
            </View>
            <Text style={[styles.sectionTitle, { color: textColor }]}>Personal Information</Text>
          </View>

          <View style={styles.inputRow}>
            <View style={{ flex: 1 }}>
              <TextInput
                label="First Name"
                value={firstName}
                onChangeText={setFirstName}
                mode="flat"
                style={[styles.input, { backgroundColor: inputBg }]}
                theme={inputTheme}
                textColor={textColor}
                underlineColor="transparent"
                activeUnderlineColor={isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)'}
              />
            </View>
            <View style={{ flex: 1 }}>
              <TextInput
                label="Last Name"
                value={lastName}
                onChangeText={setLastName}
                mode="flat"
                style={[styles.input, { backgroundColor: inputBg }]}
                theme={inputTheme}
                textColor={textColor}
                underlineColor="transparent"
                activeUnderlineColor={isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)'}
              />
            </View>
          </View>

          <TextInput
            label="Email"
            value={email}
            keyboardType="email-address"
            onChangeText={(value) => {
              const formatted_value = value.toLowerCase().replace(/\s/g, '');
              setEmail(formatted_value);
            }}
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="emailAddress"
            mode="flat"
            style={[styles.input, { backgroundColor: inputBg }]}
            theme={inputTheme}
            textColor={textColor}
            underlineColor="transparent"
            activeUnderlineColor={isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)'}
            left={<TextInput.Icon icon="email-outline" />}
          />

          <Pressable
            onPress={updateProfile}
            disabled={userUpdating}
            style={[
              styles.updateButton,
              {
                backgroundColor: isDark ? '#fff' : '#1a1a1a',
                opacity: userUpdating ? 0.6 : 1,
              }
            ]}
          >
            {userUpdating ? (
              <Text style={[styles.updateButtonText, { color: isDark ? '#0a0a0f' : '#fff' }]}>
                Updating...
              </Text>
            ) : (
              <>
                <Ionicons name="checkmark-circle-outline" size={18} color={isDark ? '#0a0a0f' : '#fff'} />
                <Text style={[styles.updateButtonText, { color: isDark ? '#0a0a0f' : '#fff' }]}>
                  Update Profile
                </Text>
              </>
            )}
          </Pressable>
        </View>

        <View style={[styles.section, { backgroundColor: cardBg, ...cardShadow(isDark) }]}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)' }]}>
              <Ionicons name="lock-closed-outline" size={20} color={isDark ? '#fff' : '#1a1a1a'} />
            </View>
            <Text style={[styles.sectionTitle, { color: textColor }]}>Change Password</Text>
          </View>

          <Text style={[styles.sectionSub, { color: mutedText }]}>
            Update your password to keep your account secure
          </Text>

          <TextInput
            label="Current Password"
            value={oldPassword}
            onChangeText={setOldPassword}
            secureTextEntry={!oldPasswordVisible}
            mode="flat"
            style={[styles.input, { backgroundColor: inputBg }]}
            theme={inputTheme}
            textColor={textColor}
            underlineColor="transparent"
            activeUnderlineColor={isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)'}
            left={<TextInput.Icon icon="lock-outline" />}
            right={
              <TextInput.Icon
                icon={oldPasswordVisible ? 'eye' : 'eye-off'}
                onPress={() => setOldPasswordVisible(!oldPasswordVisible)}
              />
            }
          />

          <TextInput
            label="New Password"
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry={!newPasswordVisible}
            mode="flat"
            style={[styles.input, { backgroundColor: inputBg }]}
            theme={inputTheme}
            textColor={textColor}
            underlineColor="transparent"
            activeUnderlineColor={isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)'}
            left={<TextInput.Icon icon="key-outline" />}
            right={
              <TextInput.Icon
                icon={newPasswordVisible ? 'eye' : 'eye-off'}
                onPress={() => setNewPasswordVisible(!newPasswordVisible)}
              />
            }
          />

          <TextInput
            label="Confirm New Password"
            value={confirmNewPassword}
            onChangeText={setConfirmNewPassword}
            secureTextEntry={!confirmNewPasswordVisible}
            mode="flat"
            style={[styles.input, { backgroundColor: inputBg }]}
            theme={inputTheme}
            textColor={textColor}
            underlineColor="transparent"
            activeUnderlineColor={isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)'}
            left={<TextInput.Icon icon="checkmark-circle-outline" />}
            right={
              <TextInput.Icon
                icon={confirmNewPasswordVisible ? 'eye' : 'eye-off'}
                onPress={() => setConfirmNewPasswordVisible(!confirmNewPasswordVisible)}
              />
            }
          />

          <Pressable
            onPress={updatePassword}
            disabled={userUpdating}
            style={[
              styles.updateButton,
              {
                backgroundColor: isDark ? '#fff' : '#1a1a1a',
                opacity: userUpdating ? 0.6 : 1,
              }
            ]}
          >
            {userUpdating ? (
              <Text style={[styles.updateButtonText, { color: isDark ? '#0a0a0f' : '#fff' }]}>
                Updating...
              </Text>
            ) : (
              <>
                <Ionicons name="shield-checkmark-outline" size={18} color={isDark ? '#0a0a0f' : '#fff'} />
                <Text style={[styles.updateButtonText, { color: isDark ? '#0a0a0f' : '#fff' }]}>
                  Update Password
                </Text>
              </>
            )}
          </Pressable>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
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
  sectionSub: {
    fontSize: 13,
    fontWeight: '400',
    marginTop: -8,
    lineHeight: 18,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 10,
  },
  input: {
    borderRadius: 12,
    fontSize: 15,
  },
  updateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 4,
  },
  updateButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
});
