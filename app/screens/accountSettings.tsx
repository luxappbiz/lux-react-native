
import { useContext, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, useColorScheme, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/constants/RootStackParamList';
import { UserContext } from '../context/user-context';
import LoadingSpinner from '@/components/LoadingSpinner';
import React from 'react';
import { ModernTextInput } from '@/components/ModernTextInput';
import { ModernButton } from '@/components/ModernButton';
import ModernText from '@/components/ModernText';
import { ModernView } from '@/components/ModernView';

type Props = NativeStackScreenProps<RootStackParamList, 'AccountSettingsScreen'>;

export default function AccountSettingsScreen({route, navigation}:Props) {
  const {user, setUserApplicationPassword} = useContext(UserContext);
  const theme = useColorScheme();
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

  useEffect(() => {
    loadUserData();
  }, []);

  async function loadUserData() {
    // console.log('loadUserData _user', _user);
    if (!user) {
      return;
    }
    const userId = user.ID;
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
      // setLastName(res.data.last_name) // to do
    }).catch(err => {
      console.log(err.response);
      alert('Error, unable to load user information.');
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
        // "email": email, // 
      },
      {
        headers: {
          'Authorization': 'Basic ' + process.env.EXPO_PUBLIC_WOOCOMMERCE_AUTH_CODE
      }
    }).then((res) => {
      setFirstName(res.data.first_name);
      setLastName(res.data.last_name);
    }).catch(err=>{
      console.log(err);
      alert('Error, unable to update user information.');
    }).finally(()=>{
      setUserUpdating(false);
    })
  }

  const updatePassword = async () => {
    let _user = await AsyncStorage.getItem('_user') as any;
    _user = JSON.parse(_user)
    if (!oldPassword) {
      alert('Please Enter Existing Password')
      return
    }
    if (!newPassword || !confirmNewPassword) {
      alert('Please Enter Both New & Confirm Password')
      return
    }
    if (newPassword != confirmNewPassword) {
      alert('Please make sure both New & Confirm Password matches')
      return
    }
    const _user_application_password = await AsyncStorage.getItem('_user_application_password');
    if (!_user_application_password) {
      alert('Please Login Again.')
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
        alert('Incorrect Current Password.');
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
      alert('User Password Updated Successfully')
    } catch($error) {
      console.log($error)
      alert('Error!! Unable to update user password.')
    }
    setUserUpdating(false)
  }

  if (loading) {
    return (
      <View style={{ padding: 16 }}>
        <LoadingSpinner/>
      </View>
    )  
  }
  return (
    <ScrollView style={styles.container}>
      <ModernView variant="none" style={{marginBottom: 32}}>
        <ModernText variant="headlineSmall" weight="bold" color="onSurface" style={{marginBottom: 16}}>Account Information</ModernText>
        <View style={styles.row}>
          <View style={styles.firstColumn}>
            <ModernTextInput
              label="First Name"
              placeholder="Enter first name"
              value={firstName}
              onChangeText={text => setFirstName(text)}
              icon="account"
            />
          </View>
          <View style={styles.lastColumn}>
            <ModernTextInput
              label="Last Name"
              placeholder="Enter last name"
              value={lastName}
              onChangeText={text => setLastName(text)}
              icon="account"
            />
          </View>
        </View>
        <View style={styles.row}>
          <ModernTextInput
            label="Email Address"
            placeholder="Enter email"
            keyboardType="email-address"
            value={email}
            onChangeText={(value) => {
              const formatted_value = value.toLowerCase().replace(/\s/g, '');
              setEmail(formatted_value); 
            }}
            autoCapitalize="none"
            autoCorrect={false}
            icon="email"
            containerStyle={{ marginBottom: 16 }}
            editable={false}
          />
        </View>
        <ModernButton 
          label="Update Account"
          loading={userUpdating} 
          disabled={userUpdating} 
          onPress={updateProfile}
          fullWidth
        />
      </ModernView>

      <ModernView variant="none">
        <ModernText variant="headlineSmall" weight="bold" color="onSurface" style={{marginBottom: 16}}>Security</ModernText>
        <ModernTextInput
          label="Current Password"
          placeholder="Enter your current password"
          value={oldPassword}
          onChangeText={text => setOldPassword(text)}
          secureTextEntry
          icon="lock"
          containerStyle={{ marginBottom: 16 }}
        />
        <ModernTextInput
          label="New Password"
          placeholder="Enter new password"
          value={newPassword}
          onChangeText={text => setNewPassword(text)}
          secureTextEntry
          icon="lock"
          containerStyle={{ marginBottom: 16 }}
        />
        <ModernTextInput
          label="Confirm New Password"
          placeholder="Confirm new password"
          value={confirmNewPassword}
          onChangeText={text => setConfirmNewPassword(text)}
          secureTextEntry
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
