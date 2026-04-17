import { StyleSheet, Image, ImageBackground, TextStyle, useColorScheme, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/constants/RootStackParamList';
import { useEffect, useState } from 'react';
import * as Font from 'expo-font';
import { PageDarkStyle, PageLightStyle, ROOT_FONT_FAMILY } from '@/constants/RootStyles';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ModernTextInput } from '@/components/ModernTextInput';
import { ModernButton } from '@/components/ModernButton';
import ModernText from '@/components/ModernText';

type Props = NativeStackScreenProps<RootStackParamList, 'LostPassword'>;
export default function LostPasswordScreen({navigation}:Props) {
  const theme = useColorScheme();
  const [login, onLoginChange] = useState('');
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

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
    setLoginError('');
    
    if (!login) {
      setLoginError('Username or email address is required');
      return;
    }
    
    setLoading(true);
    axios.post(process.env.EXPO_PUBLIC_API_BASE_URL + `/wp-json/lux/v1/forgot-password`, {
      "email": login,
    }).then(async (res) => {
      let _data = res.data;
      setLoading(false);
      if (!_data.success) {
        setLoginError(_data.error || 'Unable to reset password');
        return;
      }
      alert('Password reset email sent. Check your email for further instructions.');
      console.log(res.data)
    }).catch((err) => {
      setLoading(false);
      console.error(err);
      setLoginError('Error! Please check your internet connection & try again');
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
          <ModernText variant="displayLarge" weight="bold" color={theme == 'dark' ? 'primary' : 'onSurface'} align="center">LUX</ModernText>
          <Image 
            source={require('@/assets/images/lux-logo.png')}
            resizeMode='contain'
            style={styles.logo}
          />
        <View
          style={{
            marginHorizontal: 16,
          }}>
          <ModernTextInput
            label="Username or Email Address"
            placeholder="Enter your username or email"
            value={login}
            onChangeText={onLoginChange}
            keyboardType="email-address"
            error={loginError}
            icon="account"
            containerStyle={{ marginBottom: 24 }}
          />
        </View>
        <View style={{ marginHorizontal: 16, marginBottom: 16 }}>
          <ModernButton 
            label="Reset Password"
            onPress={() => onResetPass()}
            loading={loading}
            disabled={loading}
            fullWidth
          />
        </View>
        <View style={{ marginHorizontal: 16 }}>
          <ModernButton 
            label="Back to Login"
            onPress={() => navigation.navigate('Login')}
            variant="outline"
            fullWidth
          />
        </View>
        <ModernText variant="bodySmall" color="onSurface" align="center" style={{marginBottom: 16}}>2024 &copy; LUX App</ModernText>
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
});
