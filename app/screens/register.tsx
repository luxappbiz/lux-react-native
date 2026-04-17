
import React, { useContext, useEffect, useState } from 'react';
import { StyleSheet, Image, ImageBackground, Pressable, View, TextStyle, useColorScheme, ScrollView, KeyboardAvoidingView, Platform, Dimensions, Linking, Alert } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/constants/RootStackParamList';
import * as Font from 'expo-font';
import axios from 'axios';
import { PageDarkStyle, PageLightStyle, ROOT_FONT_FAMILY } from '@/constants/RootStyles';
import { UserContext } from '../context/user-context';
import { breakpoints } from '@/constants/Utilities';

import ExternalWebLink from '@/components/ExternalWebLink';
import { ModernTextInput } from '@/components/ModernTextInput';
import { ModernButton } from '@/components/ModernButton';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

const { height, width } = Dimensions.get('window');

export default function RegisterScreen({ navigation }: Props) {
  const theme = useColorScheme();
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formValid, setFormValid] = useState(false);
  const [loading, setLoading] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
  const { user, setUser, userToken, setUserToken, userApplicationPassword, setUserApplicationPassword } = useContext(UserContext);
  const [errorMsg, setErrorMsg] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState('');

  useEffect(() => {
    if (userToken) {
      navigation.navigate('Home');
      return;
    }
    async function loadFonts() {
      await Font.loadAsync({
        'PlayfairDisplay-Regular': require('@/assets/fonts/PlayfairDisplay-Regular.ttf'),
      });
      setFontsLoaded(true);
    }
    loadFonts();
  }, []);

  useEffect(() => {
    // Validate form
    let temp_form_valid = true
    setEmailError('');
    setPasswordError('');
    setConfirmPasswordError('');
    
    if (!email) {
      temp_form_valid = false;
    }
    if (!password) {
      temp_form_valid = false;
    }
    if (!confirmPassword) {
      temp_form_valid = false;
    }
    if (!isEmailValid(email)) {
      temp_form_valid = false;
    }
    if (password && confirmPassword && password !== confirmPassword) {
      temp_form_valid = false;
      setConfirmPasswordError('Passwords must match');
    }
    setFormValid(temp_form_valid)
  }, [email, password, confirmPassword]);

  function isEmailValid(email) {
    return email.toLowerCase().match(
      /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|.(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
    );
  }

  const onRegister = () => {
    setEmailError('');
    setPasswordError('');
    
    if (!email) {
      setEmailError('Email address is required');
      return;
    }
    if (!isEmailValid(email)) {
      setEmailError('Invalid email address');
      return;
    }
    if (!password || !password.trim()) {
      setPasswordError('Password is required');
      return;
    }
    if (!confirmPassword) {
      setConfirmPasswordError('Please confirm your password');
      return;
    }
    if (password !== confirmPassword) {
      setConfirmPasswordError('Passwords must match');
      return;
    }
    
    setLoading(true);
    axios.post(process.env.EXPO_PUBLIC_API_BASE_URL + `/wp-json/lux/v2/register`, {
      email,
      password
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.EXPO_PUBLIC_API_KEY}`,
        'Content-Type': 'application/json'
      }
    }).then(async (res) => {
      let _data = res.data;
      setLoading(false);
      if (!_data.success) {
        setErrorMsg(_data.error);
        if (_data.error.includes('already exists')) {
          setEmailError(_data.error);
        } else {
          Alert.alert('⚠️ Error', _data.error);
        }
        console.error(_data.error);
        return;
      }
      await setUser(_data.user);
      await setUserToken(_data.token);
      await setUserApplicationPassword(_data.application_password);
      navigation.replace('Home');
    }).catch((err) => {
      setLoading(false);
      setErrorMsg('Error, please check your internet connection & try again.');
      Alert.alert('⚠️ Error', 'Check your internet connection & try again.');
      console.error(err);
    });
  }

  if (!fontsLoaded) {
    return null;
  }

  const handleExternalLinkPress = (url) => {
    Linking.openURL(url);
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
      <ImageBackground
        source={(theme == 'dark' ? require('@/assets/images/black-marble-gold-accents.jpeg') : require('@/assets/images/white-marble-gold-accents.jpeg'))}
        resizeMode="cover" // Or "contain" to fit the image within the view
        style={styles.imageBackground}
      >
        <View
          style={[
            (theme == 'dark' ? PageDarkStyle : PageLightStyle),
            (theme == 'dark' ? styles.containerDark : styles.containerLight),
            styles.container,
          ]}>
          <Text style={(theme == 'dark' ? HeadingStyle : HeadingStyleDark)}>LUX</Text>
          <Image
            source={require('@/assets/images/lux-logo.png')}
            resizeMode='contain'
            style={styles.logo}
          />
          <View style={{
              marginHorizontal: 16,
            }}>
            <ModernTextInput
              label="Email Address"
              placeholder="Enter your email"
              value={email}
              onChangeText={(value) => {
                const formatted_value = value.toLowerCase().replace(/\s/g, '').trim();
                setEmail(formatted_value);
              }}
              keyboardType="email-address"
              error={emailError}
              icon="email"
              containerStyle={{ marginBottom: 16 }}
            />
            <ModernTextInput
              label="Password"
              placeholder="Enter your password"
              value={password}
              onChangeText={(value) => {
                const formatted_value = value.trim().replace(/\s/g, '');
                setPassword(formatted_value);
              }}
              secureTextEntry={!passwordVisible}
              error={passwordError}
              icon="lock"
              rightIcon={passwordVisible ? 'eye' : 'eye-off'}
              onRightIconPress={() => setPasswordVisible(!passwordVisible)}
              containerStyle={{ marginBottom: 16 }}
            />
            <ModernTextInput
              label="Confirm Password"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChangeText={(value) => {
                const formatted_value = value.trim().replace(/\s/g, '');
                setConfirmPassword(formatted_value);
              }}
              secureTextEntry={!confirmPasswordVisible}
              error={confirmPasswordError}
              icon="lock"
              rightIcon={confirmPasswordVisible ? 'eye' : 'eye-off'}
              onRightIconPress={() => setConfirmPasswordVisible(!confirmPasswordVisible)}
              containerStyle={{ marginBottom: 24 }}
            />
          </View>
          <View style={{ flexDirection: 'row', paddingHorizontal: 16, }}>
            <Text style={{ color: (theme == 'dark' ? '#fff' : '#000') }}>By signing up, you agree to our </Text>
            <Pressable onPress={() => { handleExternalLinkPress(`${process.env.EXPO_PUBLIC_API_BASE_URL}/terms`) }}>
              <Text style={[
                styles.link,
                { color: (theme == 'dark' ? '#fff' : '#000') }
              ]}>Terms</Text>
            </Pressable>
            <Text style={{ color: (theme == 'dark' ? '#fff' : '#000') }}> and </Text>
            <Pressable onPress={() => { handleExternalLinkPress(`${process.env.EXPO_PUBLIC_API_BASE_URL}/privacy-policy`) }}>
              <Text style={[
                styles.link,
                { color: (theme == 'dark' ? '#fff' : '#000') }
              ]}>Privacy Policy</Text>
            </Pressable>
            <Text style={{ color: (theme == 'dark' ? '#fff' : '#000') }}>.</Text>
          </View>
          <View style={{
            margin: 16,
          }}>
            <ModernButton
              label="Register"
              onPress={() => onRegister()}
              loading={loading}
              disabled={loading || !formValid}
              fullWidth
            />
          </View>
          <Text style={[
            (theme == 'dark' ? { color: '#fff' } : { color: '#000' }),
            { textAlign: 'center', marginBottom: 16 }
          ]}>or</Text>
          <View style={{
              marginHorizontal: 16,
              marginBottom: 24
            }}>
            <ModernButton
              label="Login"
              onPress={() => navigation.navigate('Login')}
              variant="outline"
              fullWidth
            />
          </View>
          <Text style={{
            textAlign: 'center',
            marginVertical: 16,
            color: (theme == 'dark' ? '#fff' : '#000'),
          }}>2024 &copy; LUX App</Text>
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
  },
  containerDark: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  containerLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  logo: {
    width: "100%",
    height: 128,
    alignSelf: 'center',
  },
  link: {
    textDecorationLine: 'underline',
  },
});
