
import { useContext, useEffect, useState } from 'react';
import { useColorScheme, ScrollView, StyleSheet, Text, View, Linking } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Button, Card, Divider, TextInput } from 'react-native-paper';
import axios from 'axios';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/constants/RootStackParamList';
import { ThemeStyles } from '@/constants/Theme';
import { UserContext } from '../context/user-context';

import ConfirmModal from '@/components/ConfirmModal';

type Props = NativeStackScreenProps<RootStackParamList, 'AccountSettingsScreen'>;

export default function SupportScreen({route, navigation}:Props) {
  const theme = useColorScheme();
  const [loading, setLoading] = useState(true);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const { setUser, setUserToken, setUserApplicationPassword } = useContext(UserContext);
  const _userContext = useContext(UserContext);
  const [confirmModalShow, setConfirmModalShow] = useState(false);

  useEffect(() => {
    loadUserData();
  }, []);

  async function loadUserData() {
    console.log('_userContext.user.ID', _userContext.user.ID);
    axios.get(process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/wp/v2/users/me', {
      headers: {
        'Authorization': 'Basic ' + btoa(_userContext?.user?.user_login + ":" + _userContext?.userApplicationPassword)
      },
    }).then((res) => {
      // console.log('loadUserData', res.data)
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
      alert('Error, unable to load user information.');
    }).finally(() => {
      setLoading(false);
    });
  }

  const handleSupportButtonPress = () => {
    alert('do something 1')
    Linking.openURL('https://luxapp.biz/support').catch(err => console.error('An error occurred', err));
  };

  const handleDeleteAccount = async (user_id: any) => {
    setLoading(true);
    // axios.delete(process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/wc/v3/products/' + product_id, {
    //   headers: {
    //     'Authorization': 'Basic ' + btoa(user.user_login + ":" + userApplicationPassword)
    //   },
    // }).then(() => {
      await AsyncStorage.clear()
      await setUser(null);
      await setUserToken(null);
      await setUserApplicationPassword(null);
    // }).catch((err) => {
    //   console.error(err);
    // });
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
        <Button onPress={handleSupportButtonPress} mode="contained">Support Website</Button>
      </View>
      <View style={{ marginBottom: 16 }}>
        <View>
          <Text style={styles.heading}>Delete Account</Text>
          <Text style={styles.paragraph}>By clicking 'Delete Account', I agree to delete my account and remove all my personal information and data on LUX mobile app. I understand my user login will no longer work after confirming 'Delete Account'.</Text>
        </View>
        <Button onPress={() => {
          setConfirmModalShow(true);
        }} mode="contained">Delete Account</Button>
      </View>
      <ConfirmModal 
        text="Are you sure you want to delete this your account?" 
        visible={confirmModalShow} 
        onConfirm={async () => {
          setConfirmModalShow(false);
          await handleDeleteAccount(_userContext.user.ID);
        }}
        onCancel={() => {
          setConfirmModalShow(false);
        }}
      />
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
