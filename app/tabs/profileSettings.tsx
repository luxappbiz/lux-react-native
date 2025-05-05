
import React, { useContext, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Button, Card, Divider, TextInput } from 'react-native-paper';
import axios from 'axios';
import { UserContext } from '../context/user-context';

export default function ProfileTab({navigation}:any) {
  const [user, setUser] = useState({});
  const [userLoaded, setUserLoaded] = useState(true);
  const [userUpdating, setUserUpdating] = useState(false);
  const _userContext = useContext(UserContext);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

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
    let _user = await AsyncStorage.getItem('_user');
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
      setUser(res.data);
      setFirstName(res.data.first_name);
      setLastName(res.data.last_name);
    }).catch(err => {
      console.log(err);
      alert('Error!!. Unable to update user information. Please check your internet and try again');
    }).finally(() => {
      setUserUpdating(false);
    });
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
        setUserUpdating(false)
        alert('Incorrect Current Password.')
        return;
      }
      AsyncStorage.setItem('_user_application_password', validate_password_response.data.application_password)
      const password_update_response = await axios.post(process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/wp/v2/users/me',{
        "password": newPassword,
      }, {
        headers: {
          'Authorization': 'Basic ' + btoa(_user.user_login+":"+validate_password_response.data.application_password)
        }
      })
      console.log(password_update_response.data)
      alert('User Password Updated Successfully')
    } catch($error) {
      console.log($error)
      alert('Error!! Unable to update user password.')
    }
    setUserUpdating(false)
  }

  if (userLoaded) {
    return (
      <View style={{padding:10, minHeight: "100%"}}>
        <Text style={{textAlign:"center"}}>Loading...</Text>
      </View>
    )  
  }
  return (
    <ScrollView style={styles.container}>
      <View style={styles.row}>
        <View style={styles.firstColumn}>
          <TextInput
            style={styles.textInput}
            label="First Name"
            defaultValue={firstName}
            onChangeText={text => setFirstName(text)}
          />
        </View>
        <View style={styles.lastColumn}>
          <TextInput
            style={styles.textInput}
            label="Last Name"
            defaultValue={lastName}
            onChangeText={text => setLastName(text)}
          />
        </View>
      </View>
      <View style={styles.row}>
        <TextInput
          style={styles.textInput}
          label="Email"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="emailAddress" // Helps autofill on iOS
        />
      </View>
      <Button 
        loading={userUpdating}
        disabled={userUpdating}
        onPress={updateProfile}
        mode="contained"
        style={
          {
            marginBottom:16
          }
        }
      >Update Profile</Button>
      <TextInput
        style={styles.textInput}
        label="Old Password"
        value={oldPassword}
        onChangeText={text => setOldPassword(text)}
      />
      <TextInput
        style={styles.textInput}
        label="New Password"
        value={newPassword}
        onChangeText={text => setNewPassword(text)}
      />
      <TextInput
        style={styles.textInput}
        label="Confirm New Password"
        value={confirmNewPassword}
        onChangeText={text => setConfirmNewPassword(text)}
      />
      <Button
        loading={userUpdating}
        disabled={userUpdating}        
        mode='contained'
        onPress={updatePassword}
      >Update Password</Button>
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
  },
  firstColumn: {
    flex: 1,
    marginRight: 8,
  },
  lastColumn: {
    flex: 1,
    marginLeft: 8,
  },
  textInput: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    backgroundColor: '#fff',
    marginBottom: 16
  },
});
