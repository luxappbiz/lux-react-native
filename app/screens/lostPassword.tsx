import { StyleSheet, Image, ImageBackground, ImageStyle, Pressable, StyleProp, Text, TextStyle, useColorScheme, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/constants/RootStackParamList';
import { useEffect, useState } from 'react';
import * as Font from 'expo-font';
import { PageDarkStyle, PageLightStyle, ROOT_FONT_FAMILY } from '@/constants/RootStyles';
import { Button, TextInput } from 'react-native-paper';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Props = NativeStackScreenProps<RootStackParamList, 'LostPassword'>;
export default function LostPasswordScreen({navigation}:Props) {
  const theme = useColorScheme();
  const [login, onLoginChange] = useState('');
  const [password, onPasswordChange] = useState('');
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);

  useEffect(() => {
    async function loadFonts() {
      const _user_token = await AsyncStorage.getItem('_user_token');
      if (_user_token) {
        navigation.navigate('Home');
        return;
      }
      await Font.loadAsync({
        'PlayfairDisplay-Regular': require('@/assets/fonts/PlayfairDisplay-Regular.ttf'),
      });
      setFontsLoaded(true);
    }
    loadFonts();
  }, []);

  const onResetPass = () => {
    if (!login) {
      alert('Please enter Username or Email Address.');
      return;
    }
    setLoading(true);
    axios.post(process.env.EXPO_PUBLIC_API_BASE_URL + `/wp-json/lux/v1/forgot-password`, {
      "email": login,
    }).then(async (res) => {
      let _data = res.data;
      if (!_data.success) {
        alert(_data.error);
        return;
      }
      console.log(res.data)
    }).catch((err) => {
      console.error(err);
      alert('Error!! Please check your internet connection & try again');
    }).finally(() => {
      setLoading(false);
    });
  }

  if (!fontsLoaded) {
    return null;
  }

  return (
    <ImageBackground
      source={(theme == 'dark' ? require('@/assets/images/black-marble-gold-accents.jpeg') : require('@/assets/images/white-marble-gold-accents.jpeg'))}
      resizeMode="cover" // Or "contain" to fit the image within the view
    >
      <View
        style={(theme == 'dark' ? PageDarkStyle : PageLightStyle)}>
          <Text style={(theme == 'dark' ? HeadingStyle : HeadingStyleDark)}>LUX</Text>
          <Image 
            source={require('@/assets/images/lux-logo.png')}
            resizeMode='contain'
            style={styles.logo}
          />
        <View
          style={{
            marginHorizontal: 16,
          }}>
          <TextInput
            onChangeText={onLoginChange}
            value={login}
            label='Username or Email Address'
            style={styles.textInput}
            placeholderTextColor="#000000"
          />
        </View>
        <Button 
          mode="contained" 
          onPress={() => onResetPass()}
          loading={loading}
          disabled={loading}
          style={{
            backgroundColor: '#000000',
            margin: 16,
            marginTop: 0
          }}>
          Reset Password
        </Button>
        <Button 
          mode="text" 
          onPress={() => navigation.navigate('Login')}
        >
          Log in
        </Button>
        <Text style={{ textAlign: 'center', marginBottom: 16 }}>2024 &copy; LUX App</Text>
      </View>
    </ImageBackground>
  );
}

const ImageBackGroundStyle = {
  flex: 1,
  justifyContent: 'flex-start',
  alignItems: 'center',
  width: '100%'
}

const HeadingStyle:TextStyle = {
  color: '#fff',
  textAlign: 'center',
  alignContent: 'center',
  fontSize: 96,
  marginTop: 32,
  fontFamily: ROOT_FONT_FAMILY
}

const HeadingStyleDark:TextStyle = {
  ...HeadingStyle,
  color: '#000',
}

const styles = StyleSheet.create({
  logo: {
    width: "100%",
    height: 128,
    alignSelf: 'center',
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#cccccc',
    borderRadius: 8,
    backgroundColor: '#ffffff',
    marginBottom: 16,
  },
});
