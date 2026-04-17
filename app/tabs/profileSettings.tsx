
import React, { useContext, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View, Alert, useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { UserContext } from '../context/user-context';
import { ModernTextInput } from '@/components/ModernTextInput';
import { ModernButton } from '@/components/ModernButton';
import ModernText from '@/components/ModernText';
import { ModernView } from '@/components/ModernView';

export default function ProfileTab({navigation}:any) {
  const [user, setUser] = useState({});
  const [userLoaded, setUserLoaded] = useState(true);
  const [userUpdating, setUserUpdating] = useState(false);
  const _userContext = useContext(UserContext);

  const [firstName, setFirstName] = useState('');
  const [firstNameError, setFirstNameError] = useState('');
  const [lastName, setLastName] = useState('');
  const [lastNameError, setLastNameError] = useState('');
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [oldPassword, setOldPassword] = useState('');
  const [oldPasswordError, setOldPasswordError] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordError, setNewPasswordError] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState('');

  useEffect(() => {
    loadUserData();
  }, []);

  async function loadUserData() {
    let _user = await AsyncStorage.getItem('_user');
    // console.log('loadUserData _user', _user);
    if (!_user) {
      return;
    }
    _user = JSON.parse(_user)
    const userId = _user.ID;
    // axios.get(process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/wc/v3/customers/' + userId,  {
    //   headers: {
    //     'Authorization': 'Basic ' + process.env.EXPO_PUBLIC_WOOCOMMERCE_AUTH_CODE
    //   }
    // }
    axios.get(process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/wp/v2/users/me', {
      headers: {
        'Authorization': 'Basic ' + btoa(_userContext?.user?.user_login + ":" + _userContext?.userApplicationPassword)
      },
    }).then((res) => {
      console.log('loadUserData', res.data)
      if (res.data) {
        setUser(res.data);
        setFirstName(res.data.name);
        setEmail(res.data.info);
      }
      // setLastName(res.data.last_name) // to do
    }).catch(err=>{
      console.log(err)
      alert('Error!!. Unable to load user information. Please check your internet and try again')
    }).finally(() => {
      setUserLoaded(false);
    });
  }

  const updateProfile = async () => {
    setFirstNameError('');
    setLastNameError('');
    
    if (!firstName || !firstName.trim()) {
      setFirstNameError('First name is required');
      return;
    }
    
    let _user = await AsyncStorage.getItem('_user');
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
      setUser(res.data);
      setFirstName(res.data.first_name);
      setLastName(res.data.last_name);
      Alert.alert('Success', 'Profile updated successfully');
    }).catch(err => {
      console.log(err);
      Alert.alert('Error', 'Unable to update user information. Please check your internet and try again');
    }).finally(() => {
      setUserUpdating(false);
    });
  }

  const updatePassword = async () => {
    setOldPasswordError('');
    setNewPasswordError('');
    setConfirmPasswordError('');
    
    let _user = await AsyncStorage.getItem('_user') as any;
    _user = JSON.parse(_user)
    
    if (!oldPassword) {
      setOldPasswordError('Please enter your current password');
      return
    }
    if (!newPassword || !confirmNewPassword) {
      if (!newPassword) setNewPasswordError('Please enter a new password');
      if (!confirmNewPassword) setConfirmPasswordError('Please confirm your password');
      return
    }
    if (newPassword !== confirmNewPassword) {
      setConfirmPasswordError('Passwords do not match');
      return
    }
    
    const _user_application_password = await AsyncStorage.getItem('_user_application_password');
    if (!_user_application_password) {
      Alert.alert('Error', 'Please login again');
      return;
    }
    
    setUserUpdating(true)
    try {
      const validate_password_response = await axios.post(process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/lux/v1/validate-password', {
        'id':_user.ID,
        'password':oldPassword
      })
      if (!validate_password_response.data || !validate_password_response.data.success) {
        setUserUpdating(false)
        setOldPasswordError('Incorrect current password');
        return;
      }
      await AsyncStorage.setItem('_user_application_password', validate_password_response.data.application_password)
      const password_update_response = await axios.post(process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/wp/v2/users/me',{
        "password": newPassword,
      }, {
        headers: {
          'Authorization': 'Basic ' + btoa(_user.user_login+":"+validate_password_response.data.application_password)
        }
      })
      setOldPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      Alert.alert('Success', 'Password updated successfully');
    } catch($error) {
      console.log($error)
      Alert.alert('Error', 'Unable to update password. Please try again');
    }
    setUserUpdating(false)
  }

  if (userLoaded) {
    return (
      <View style={{padding:10, minHeight: "100%"}}>
        <ModernText variant="bodyLarge" color="onSurface" align="center">Loading...</ModernText>
      </View>
    )  
  }
  return (
    <ScrollView style={styles.container}>
      <ModernView variant="none" style={{marginBottom: 32}}>
        <ModernText variant="headlineSmall" weight="bold" color="onSurface" style={{marginBottom: 16}}>Profile Information</ModernText>
        <View style={styles.row}>
          <View style={styles.firstColumn}>
            <ModernTextInput
              label="First Name"
              placeholder="Enter first name"
              value={firstName}
              onChangeText={text => setFirstName(text)}
              error={firstNameError}
              icon="account"
            />
          </View>
          <View style={styles.lastColumn}>
            <ModernTextInput
              label="Last Name"
              placeholder="Enter last name"
              value={lastName}
              onChangeText={text => setLastName(text)}
              error={lastNameError}
              icon="account"
            />
          </View>
        </View>
        <View style={styles.row}>
          <ModernTextInput
            label="Email"
            placeholder="Enter email"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            error={emailError}
            icon="email"
            containerStyle={{ marginBottom: 16 }}
            editable={false}
          />
        </View>
        <ModernButton 
          label="Update Profile"
          loading={userUpdating}
          disabled={userUpdating}
          onPress={updateProfile}
          fullWidth
        />
      </ModernView>

      <ModernView variant="none">
        <ModernText variant="headlineSmall" weight="bold" color="onSurface" style={{marginBottom: 16}}>Change Password</ModernText>
        <ModernTextInput
          label="Current Password"
          placeholder="Enter your current password"
          secureTextEntry
          value={oldPassword}
          onChangeText={text => setOldPassword(text)}
          error={oldPasswordError}
          icon="lock"
          containerStyle={{ marginBottom: 16 }}
        />
        <ModernTextInput
          label="New Password"
          placeholder="Enter new password"
          secureTextEntry
          value={newPassword}
          onChangeText={text => setNewPassword(text)}
          error={newPasswordError}
          icon="lock"
          containerStyle={{ marginBottom: 16 }}
        />
        <ModernTextInput
          label="Confirm Password"
          placeholder="Confirm new password"
          secureTextEntry
          value={confirmNewPassword}
          onChangeText={text => setConfirmNewPassword(text)}
          error={confirmPasswordError}
          icon="lock"
          containerStyle={{ marginBottom: 16 }}
        />
        <ModernButton
          label="Update Password"
          loading={userUpdating}
          disabled={userUpdating}        
          onPress={updatePassword}
          fullWidth
        />
      </ModernView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    minHeight: "100%"
  },
  row: {
    flexDirection: 'row',
    width: '100%',
    marginBottom: 16,
  },
  firstColumn: {
    flex: 1,
    marginRight: 8,
  },
  lastColumn: {
    flex: 1,
    marginLeft: 8,
  },
});
