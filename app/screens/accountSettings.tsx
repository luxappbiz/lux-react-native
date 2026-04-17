
import { useContext, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, useColorScheme } import ModernText from '@/components/ModernText';
from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Button, TextInput } from 'react-native-paper';
import axios from 'axios';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/constants/RootStackParamList';
import { ThemeStyles } from '@/constants/Theme';
import { UserContext } from '../context/user-context';
import LoadingSpinner from '@/components/LoadingSpinner';
import React from 'react';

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
      <View style={styles.row}>
        <View style={styles.firstColumn}>
          <TextInput
            style={(theme == 'dark' ? ThemeStyles.textInputDark : ThemeStyles.textInputLight)}
            label="First Name"
            defaultValue={firstName}
            onChangeText={text => setFirstName(text)}
          />
        </View>
        <View style={styles.lastColumn}>
          <TextInput
            style={(theme == 'dark' ? ThemeStyles.textInputDark : ThemeStyles.textInputLight)}
            label="Last Name"
            defaultValue={lastName}
            onChangeText={text => setLastName(text)}
          />
        </View>
      </View>
      <View style={styles.row}>
        <TextInput
          style={(theme == 'dark' ? ThemeStyles.textInputDark : ThemeStyles.textInputLight)}
          label="Email"
          keyboardType="email-address"
          value={email}
          onChangeText={(value) => {
            const formatted_value = value.toLowerCase().replace(/\s/g, '');
            setEmail(formatted_value); 
          }}
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="emailAddress" // Helps autofill on iOS
        />
      </View>
      <View style={{ marginBottom: 16 }}>
        <Button loading={userUpdating} disabled={userUpdating} onPress={updateProfile} mode="contained">Update Profile</Button>
      </View>
      <View style={styles.row}>
        <TextInput
          style={(theme == 'dark' ? ThemeStyles.textInputDark : ThemeStyles.textInputLight)}
          label="Old Password"
          value={oldPassword}
          onChangeText={text => setOldPassword(text)}
          secureTextEntry={!oldPasswordVisible}
          right={
            <TextInput.Icon 
              icon={oldPasswordVisible ? 'eye' : 'eye-off'}
              onPress={() => {
                setOldPasswordVisible((!oldPasswordVisible))
              }}
            />}
        />
      </View>
      <View style={styles.row}>
        <TextInput
          style={(theme == 'dark' ? ThemeStyles.textInputDark : ThemeStyles.textInputLight)}
          label="New Password"
          value={newPassword}
          onChangeText={text => setNewPassword(text)}
          secureTextEntry={!newPasswordVisible}
          right={
            <TextInput.Icon 
              icon={newPasswordVisible ? 'eye' : 'eye-off'}
              onPress={() => {
                setNewPasswordVisible((!newPasswordVisible))
              }}
            />}
        />
      </View>
      <View style={styles.row}>
        <TextInput
          style={(theme == 'dark' ? ThemeStyles.textInputDark : ThemeStyles.textInputLight)}
          label="Confirm New Password"
          value={confirmNewPassword}
          onChangeText={text => setConfirmNewPassword(text)}
          secureTextEntry={!confirmNewPasswordVisible}
          right={
            <TextInput.Icon 
              icon={confirmNewPasswordVisible ? 'eye' : 'eye-off'}
              onPress={() => {
                setConfirmNewPasswordVisible((!confirmNewPasswordVisible))
              }}
            />}
        />
      </View>
      <Button loading={userUpdating} disabled={userUpdating} mode="contained" onPress={updatePassword}>Update Password</Button>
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
