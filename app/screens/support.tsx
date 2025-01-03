
import { useContext, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Button, Card, Divider, TextInput } from 'react-native-paper';
import axios from 'axios';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/constants/RootStackParamList';
import { ThemeStyles } from '@/constants/Theme';
import { UserContext } from '../context/user-context';

type Props = NativeStackScreenProps<RootStackParamList, 'AccountSettingsScreen'>;

export default function SupportScreen({route, navigation}:Props) {
  const {user, setUserApplicationPassword} = useContext(UserContext);
  const theme = useColorScheme();
  const [loading, setLoading] = useState(true);
  const [userUpdating, setUserUpdating] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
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
      console.log(err)
      alert('Error!!. Unable to update user information. Please check your internet and try again')
    }).finally(()=>{
      setUserUpdating(false)
    })
  }

  if (loading) {
    return (
      <View style={{padding:10}}>
        <Text style={{textAlign:"center"}}>Loading...</Text>
      </View>
    )  
  }
  return (
    <ScrollView style={styles.container}>
      <View style={{ marginBottom: 16 }}>
        <View>
          <Text style={styles.heading}>Contact Support</Text>
          <Text style={styles.paragraph}>Are you experiencing issues with LUX mobile app, we would love to hear about your experience. Contact our support here luxappbiz@gmail.com or on our website.</Text>
        </View>
        <Button onPress={updateProfile} mode="contained">Support Website</Button>
      </View>
      <View style={{ marginBottom: 16 }}>
        <View>
          <Text style={styles.heading}>Delete Account</Text>
          <Text style={styles.paragraph}>By clicking below, I agree to delete my account and remove all my personal information and data on LUX mobile app. Your login will no longer work after confirming 'Delete Account'.</Text>
        </View>
        <Button onPress={updateProfile} mode="contained">Delete Account</Button>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  heading: {
    fontSize: 24,
    marginBottom: 8,
  },
  paragraph: {
    marginBottom: 8,
  },
});
