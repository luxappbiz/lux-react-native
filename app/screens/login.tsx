
import React, { useContext, useEffect, useState } from 'react';
import { useColorScheme, StyleSheet, Image, ImageBackground, Text, TextStyle, View, Dimensions, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/constants/RootStackParamList';
import * as Font from 'expo-font';
import { Button, TextInput } from 'react-native-paper';
import axios from 'axios';
import { ROOT_FONT_FAMILY } from '@/constants/RootStyles';
import { ThemeStyles } from '@/constants/Theme';
import { UserContext } from '../context/user-context';
import { breakpoints } from '@/constants/Utilities';

import ExternalWebLink from '@/components/ExternalWebLink';

const { height, width } = Dimensions.get('window');

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const theme = useColorScheme();
  const [login, onLoginChange] = useState('');
  const [password, onPasswordChange] = useState('');
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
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
    if (!login || !password) {
      Alert.alert('⚠️ Error', 'Username or email address & password are required.');
      return;
    }
    setLoading(true);
    console.log(process.env.EXPO_PUBLIC_API_BASE_URL + `/wp-json/lux/v2/login`)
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
      // navigation.replace('Home');
    }).catch((err) => {
      setLoading(false);
      Alert.alert('⚠️ Error', 'Check your internet connection & try again.');
      console.log(err);
    })
  }

  if (!fontsLoaded) {
    return null;
  }

  const text_color = (theme == 'dark' ? '#fff' : '#000');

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
            <Text style={(theme == 'dark' ? HeadingStyle : HeadingStyleDark)}>LUX</Text>
            <Image
              source={require('@/assets/images/lux-logo.png')}
              resizeMode='contain'
              style={styles.logo}
            />
            <View style={{ marginHorizontal: 16 }}>
              <TextInput
                onChangeText={onLoginChange}
                value={login}
                label='Username or Email Address'
                style={[
                  (theme == 'dark' ? ThemeStyles.textInputDark : ThemeStyles.textInputLight),
                  { marginBottom: 16 },
                ]}
                underlineColor={text_color}
                activeUnderlineColor={text_color}
              // placeholderTextColor="#000"
              />
              <TextInput
                onChangeText={onPasswordChange}
                secureTextEntry={!passwordVisible}
                value={password}
                label='Password'
                style={[
                  (theme == 'dark' ? ThemeStyles.textInputDark : ThemeStyles.textInputLight),
                  { marginBottom: 16 },
                ]}
                // placeholderTextColor="#000"
                underlineColor={text_color}
                activeUnderlineColor={text_color}
                right={
                  <TextInput.Icon
                    icon={passwordVisible ? 'eye' : 'eye-off'}
                    onPress={() => {
                      setPasswordVisible((!passwordVisible))
                    }}
                  />
                }
              />
            </View>
            <Button
              mode="contained"
              onPress={() => onLogin()}
              loading={loading}
              disabled={loading}
              style={[
                ThemeStyles.buttonLight,
                { marginHorizontal: 16, marginBottom: 16, }
              ]}
            >
              Login
            </Button>
            <View style={{ marginBottom: 16 }}>
              <ExternalWebLink url={`${process.env.EXPO_PUBLIC_API_BASE_URL}/wp-login.php?action=lostpassword`} text="Forgot Password" />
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
                onPress={() => navigation.navigate('Register')}
                style={(theme == 'dark' ? ThemeStyles.buttonOutlineWhite : ThemeStyles.buttonOutlineBlack)}
              >
                Register
              </Button>
            </View>
            <Text style={{
              textAlign: 'center',
              marginVertical: 16,
              color: (theme == 'dark' ? '#fff' : '#000'),
            }}>2024 &copy; LUX App</Text>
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
