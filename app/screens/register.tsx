
import React, { useContext, useEffect, useState } from 'react';
import { StyleSheet, Image, ImageBackground, ImageStyle, Pressable, StyleProp, View, Text, TextStyle, useColorScheme, ScrollView, KeyboardAvoidingView, Platform, Dimensions, Linking } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/constants/RootStackParamList';
import * as Font from 'expo-font';
import { Button, TextInput } from 'react-native-paper';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PageDarkStyle, PageLightStyle, ROOT_FONT_FAMILY } from '@/constants/RootStyles';
import { ThemeStyles } from '@/constants/Theme';
import { UserContext } from '../context/user-context';
import { breakpoints } from '@/constants/Utilities';

import ExternalWebLink from '@/components/ExternalWebLink';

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
    // is Form Valid
    let temp_form_valid = true
    // to do email validation
    if (email == null) {
      temp_form_valid = false;
    }
    if (password == null) {
      temp_form_valid = false;
    }
    if (confirmPassword == null) {
      temp_form_valid = false;
    }
    if (!isEmailValid(email)) {
      temp_form_valid = false;
    }
    if (password !== confirmPassword) {
      temp_form_valid = false;
    }
    setFormValid(temp_form_valid)
  }, [email, password, confirmPassword]);

  function isEmailValid(email) {
    return email.toLowerCase().match(
      /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|.(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
    );
  }

  const onRegister = () => {
    if (!email || !password || !password.trim()) {
      alert('Email address & password required.');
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
        console.error(_data.error);
        return;
      }
      await setUser(_data.user);
      await setUserToken(_data.token);
      await setUserApplicationPassword(_data.application_password);
      navigation.replace('Home');
    }).catch((err) => {
      setErrorMsg('Error, please check your internet connection & try again.');
      console.error(err);
      setLoading(false);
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
          <View
            style={{
              marginHorizontal: 16,
            }}>
            <View style={{ marginBottom: 16 }}>
              <TextInput
                onChangeText={(value) => {
                  const formatted_value = value.toLowerCase().replace(/\s/g, '').trim();
                  setEmail(formatted_value);
                }}
                value={email}
                label='Email Address'
                style={(theme == 'dark' ? ThemeStyles.textInputDark : ThemeStyles.textInputLight)}
                placeholderTextColor="#000000"
              />
              {(errorMsg !== '' && errorMsg.includes('already exists')) && (
                <Text style={styles.instructions}>Email address already exists, use a different email or login.</Text>
              )}
            </View>
            <TextInput
              onChangeText={(value) => {
                const formatted_value = value.trim().replace(/\s/g, '');
                setPassword(formatted_value);
              }}
              secureTextEntry={!passwordVisible}
              value={password}
              label='Password'
              placeholderTextColor="#000000"
              style={[
                (theme == 'dark' ? ThemeStyles.textInputDark : ThemeStyles.textInputLight),
                { marginBottom: 16 }
              ]}
              right={
                <TextInput.Icon
                  icon={passwordVisible ? 'eye' : 'eye-off'}
                  onPress={() => {
                    setPasswordVisible((!passwordVisible))
                  }}
                />}
            />
            <View style={{ marginBottom: 16 }}>
              <TextInput
                onChangeText={(value) => {
                  const formatted_value = value.trim().replace(/\s/g, '');
                  setConfirmPassword(formatted_value);
                }}
                secureTextEntry={!confirmPasswordVisible}
                value={confirmPassword}
                label='Confirm Password'
                placeholderTextColor="#000000"
                style={(theme == 'dark' ? ThemeStyles.textInputDark : ThemeStyles.textInputLight)}
                right={
                  <TextInput.Icon
                    icon={confirmPasswordVisible ? 'eye' : 'eye-off'}
                    onPress={() => {
                      setConfirmPasswordVisible((!confirmPasswordVisible))
                    }}
                  />}
              />
              {(password != confirmPassword) && (
                <Text style={styles.instructions}>Passwords must match.</Text>
              )}
            </View>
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
            <Button
              mode="contained"
              onPress={() => onRegister()}
              loading={loading}
              disabled={loading || !formValid}>
              Register
            </Button>
          </View>
          <Text style={[
            (theme == 'dark' ? ThemeStyles.textWhite : ThemeStyles.textBlack),
            { textAlign: 'center', marginBottom: 16 }
          ]}
          >or</Text>
          <View
            style={{
              marginHorizontal: 16,
            }}>
            <Button
              mode="outlined"
              onPress={() => navigation.navigate('Login')}
              style={(theme == 'dark' ? ThemeStyles.buttonOutlineWhite : ThemeStyles.buttonOutlineBlack)}
            >
              Login
            </Button>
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
  instructions: {
    fontSize: 12,
    color: '#ff0000'
  },
  link: {
    textDecorationLine: 'underline',
  },
});
