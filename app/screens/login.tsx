
import React, { useContext, useEffect, useState } from 'react';
import { useColorScheme, StyleSheet, Image, ImageBackground, TextStyle, View, Dimensions, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/constants/RootStackParamList';
import * as Font from 'expo-font';
import axios from 'axios';
import { ROOT_FONT_FAMILY } from '@/constants/RootStyles';
import { UserContext } from '../context/user-context';
import { breakpoints } from '@/constants/Utilities';

import ExternalWebLink from '@/components/ExternalWebLink';
import { ModernTextInput } from '@/components/ModernTextInput';
import { ModernButton } from '@/components/ModernButton';
import ModernText from '@/components/ModernText';

const { height, width } = Dimensions.get('window');

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const theme = useColorScheme();
  const [login, onLoginChange] = useState('');
  const [password, onPasswordChange] = useState('');
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const { userToken, setUser, setUserToken, setUserApplicationPassword } = useContext(UserContext);

  useEffect(() => {
    async function loadFonts() {
      await Font.loadAsync({
        'PlayfairDisplay-Regular': require('@/assets/fonts/PlayfairDisplay-Regular.ttf'),
      });
      setFontsLoaded(true);
    }
    loadFonts();
  }, []);

  const onLogin = () => {
    setLoginError('');
    setPasswordError('');
    
    if (!login) {
      setLoginError('Username or email address is required');
      return;
    }
    if (!password) {
      setPasswordError('Password is required');
      return;
    }
    
    setLoading(true);
    axios.post(process.env.EXPO_PUBLIC_API_BASE_URL + `/wp-json/lux/v2/login`, {
      login,
      password
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.EXPO_PUBLIC_API_KEY}`,
        'Content-Type': 'application/json'
      }
    }).then(async (res) => {
      console.log(res)
      setLoading(false);
      let _data = res.data
      if (!_data.success) {
        Alert.alert('⚠️ Error', _data.error);
        return;
      }
      await setUser(_data.user);
      await setUserToken(_data.token);
      await setUserApplicationPassword(_data.application_password);
    }).catch((err) => {
      setLoading(false);
      Alert.alert('⚠️ Error', 'Check your internet connection & try again.');
      console.log(err);
    })
  }

  if (!fontsLoaded) {
    return null;
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS == "ios" ? "padding" : "height"}
      enabled
      keyboardVerticalOffset={10}
    >
      <ImageBackground
        source={(theme == 'dark' ? require('@/assets/images/black-marble-gold-accents.jpeg') : require('@/assets/images/white-marble-gold-accents.jpeg'))}
        resizeMode="cover" // Or "contain" to fit the image within the view
        style={styles.imageBackground}
      >
        <View style={[
          (theme == 'dark' ? styles.containerDark : styles.containerLight),
          styles.container
        ]}>
          <View style={width >= breakpoints.md ? styles.innerContainerMd : styles.innerContainer}>
            <ModernText variant="displayLarge" weight="bold" color={theme == 'dark' ? 'primary' : 'onSurface'} align="center">LUX</ModernText>
            <Image
              source={require('@/assets/images/lux-logo.png')}
              resizeMode='contain'
              style={styles.logo}
            />
            <View style={{ marginHorizontal: 16 }}>
              <ModernTextInput
                label="Username or Email Address"
                placeholder="Enter your username or email"
                value={login}
                onChangeText={onLoginChange}
                keyboardType="email-address"
                error={loginError}
                icon="account"
                containerStyle={{ marginBottom: 16 }}
              />
              <ModernTextInput
                label="Password"
                placeholder="Enter your password"
                value={password}
                onChangeText={onPasswordChange}
                secureTextEntry={!passwordVisible}
                error={passwordError}
                icon="lock"
                rightIcon={passwordVisible ? 'eye' : 'eye-off'}
                onRightIconPress={() => setPasswordVisible(!passwordVisible)}
                containerStyle={{ marginBottom: 24 }}
              />
            </View>
            <View style={{ marginHorizontal: 16, marginBottom: 16 }}>
              <ModernButton
                label="Login"
                onPress={onLogin}
                loading={loading}
                disabled={loading}
                fullWidth
              />
            </View>
            <View style={{ marginBottom: 16 }}>
              <ExternalWebLink url={`${process.env.EXPO_PUBLIC_API_BASE_URL}/wp-login.php?action=lostpassword`} text="Forgot Password" />
            </View>
            <ModernText variant="bodyMedium" color="onSurface" align="center" style={{marginBottom: 16}}>or</ModernText>
            <View style={{ marginHorizontal: 16, marginBottom: 24 }}>
              <ModernButton
                label="Register"
                onPress={() => navigation.navigate('Register')}
                variant="outline"
                fullWidth
              />
            </View>
            <ModernText variant="bodySmall" color="onSurface" align="center" style={{marginVertical: 16}}>2024 &copy; LUX App</ModernText>
          </View>
        </View>
      </ImageBackground>
    </KeyboardAvoidingView>
  );
}

const ImageBackGroundStyle = {
  flex: 1,
  justifyContent: 'flex-start',
  alignItems: 'center',
  width: '100%'
}

const HeadingStyle: TextStyle = {
  color: '#fff',
  textAlign: 'center',
  alignContent: 'center',
  fontSize: 96,
  marginTop: 32,
  fontFamily: ROOT_FONT_FAMILY
}

const HeadingStyleDark: TextStyle = {
  ...HeadingStyle,
  color: '#000',
}

const styles = StyleSheet.create({
  imageBackground: {
    flex: 1,
    width: '100%',
    height: height,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  containerDark: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  containerLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  innerContainer: {
    flex: 1,
    justifyContent: 'center',
    width: '100%',
  },
  innerContainerMd: {
    flex: 1,
    justifyContent: 'center',
    width: '66.66%',
  },
  logo: {
    width: "100%",
    height: 128,
    alignSelf: 'center',
  },
});
