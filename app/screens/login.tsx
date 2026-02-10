import React, { useContext, useEffect, useState } from 'react';
import { useColorScheme, StyleSheet, Image, ImageBackground, Text, TextStyle, View, Dimensions, KeyboardAvoidingView, Platform, Alert, Pressable } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/constants/RootStackParamList';
import * as Font from 'expo-font';
import { TextInput } from 'react-native-paper';
import axios from 'axios';
import { ROOT_FONT_FAMILY } from '@/constants/RootStyles';
import { UserContext } from '../context/user-context';
import { breakpoints } from '@/constants/Utilities';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';

import ExternalWebLink from '@/components/ExternalWebLink';

const { height, width } = Dimensions.get('window');

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const theme = useColorScheme();
  const isDark = theme === 'dark';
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
    axios.post(process.env.EXPO_PUBLIC_API_BASE_URL + `/wp-json/lux/v2/login`, {
      login,
      password
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.EXPO_PUBLIC_API_KEY}`,
        'Content-Type': 'application/json'
      }
    }).then(async (res) => {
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

  const textColor = isDark ? '#fff' : '#1a1a1a';
  const mutedText = isDark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.4)';
  const inputBg = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)';

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS == "ios" ? "padding" : "height"}
      enabled
      keyboardVerticalOffset={10}
    >
      <ImageBackground
        source={(isDark ? require('@/assets/images/black-marble-gold-accents.jpeg') : require('@/assets/images/white-marble-gold-accents.jpeg'))}
        resizeMode="cover"
        style={styles.imageBackground}
      >
        <BlurView
          intensity={isDark ? 40 : 60}
          tint={isDark ? 'dark' : 'light'}
          style={styles.blurOverlay}
        >
          <View style={[styles.container, width >= breakpoints.md ? styles.innerContainerMd : styles.innerContainer]}>
            <Text style={[styles.heading, { color: textColor }]}>LUX</Text>
            <Image
              source={require('@/assets/images/lux-logo.png')}
              resizeMode='contain'
              style={styles.logo}
            />
            <View style={styles.formContainer}>
              <View style={[styles.inputWrapper, { backgroundColor: inputBg }]}>
                <Ionicons name="person-outline" size={20} color={mutedText} style={styles.inputIcon} />
                <TextInput
                  onChangeText={onLoginChange}
                  value={login}
                  placeholder='Username or Email Address'
                  placeholderTextColor={mutedText}
                  style={styles.input}
                  contentStyle={{ color: textColor }}
                  mode="flat"
                />
              </View>
              <View style={[styles.inputWrapper, { backgroundColor: inputBg }]}>
                <Ionicons name="lock-closed-outline" size={20} color={mutedText} style={styles.inputIcon} />
                <TextInput
                  onChangeText={onPasswordChange}
                  secureTextEntry={!passwordVisible}
                  value={password}
                  placeholder='Password'
                  placeholderTextColor={mutedText}
                  style={styles.input}
                  contentStyle={{ color: textColor }}
                  mode="flat"
                  right={
                    <TextInput.Icon
                      icon={passwordVisible ? 'eye' : 'eye-off'}
                      onPress={() => setPasswordVisible(!passwordVisible)}
                      iconColor={mutedText}
                    />
                  }
                />
              </View>
              <Pressable
                onPress={onLogin}
                disabled={loading}
                style={[
                  styles.loginButton,
                  {
                    backgroundColor: isDark ? '#fff' : '#1a1a1a',
                    opacity: loading ? 0.6 : 1,
                  }
                ]}
              >
                {loading ? (
                  <Text style={[styles.loginButtonText, { color: isDark ? '#0a0a0f' : '#fff' }]}>Logging in...</Text>
                ) : (
                  <>
                    <Ionicons name="log-in-outline" size={18} color={isDark ? '#0a0a0f' : '#fff'} />
                    <Text style={[styles.loginButtonText, { color: isDark ? '#0a0a0f' : '#fff' }]}>Login</Text>
                  </>
                )}
              </Pressable>
              <View style={styles.linkContainer}>
                <ExternalWebLink url={`${process.env.EXPO_PUBLIC_API_BASE_URL}/wp-login.php?action=lostpassword`} text="Forgot Password" />
              </View>
              <View style={styles.divider}>
                <View style={[styles.dividerLine, { backgroundColor: mutedText }]} />
                <Text style={[styles.dividerText, { color: mutedText }]}>or</Text>
                <View style={[styles.dividerLine, { backgroundColor: mutedText }]} />
              </View>
              <Pressable
                onPress={() => navigation.navigate('Register')}
                style={[styles.registerButton, { borderColor: isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.15)' }]}
              >
                <Ionicons name="person-add-outline" size={18} color={textColor} />
                <Text style={[styles.registerButtonText, { color: textColor }]}>Register</Text>
              </Pressable>
              <Text style={[styles.footer, { color: mutedText }]}>2024 &copy; LUX App</Text>
            </View>
          </View>
        </BlurView>
      </ImageBackground>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  imageBackground: {
    flex: 1,
    width: '100%',
    height: height,
  },
  blurOverlay: {
    flex: 1,
    width: '100%',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  innerContainer: {
    width: '100%',
  },
  innerContainerMd: {
    width: '66.66%',
  },
  heading: {
    textAlign: 'center',
    fontSize: 72,
    marginBottom: 16,
    fontFamily: ROOT_FONT_FAMILY,
    fontWeight: '400',
  },
  logo: {
    width: "100%",
    height: 100,
    alignSelf: 'center',
    marginBottom: 32,
  },
  formContainer: {
    width: '100%',
    gap: 16,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 4,
    gap: 10,
  },
  inputIcon: {
    marginRight: 4,
  },
  input: {
    flex: 1,
    backgroundColor: 'transparent',
    fontSize: 15,
  },
  loginButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 14,
    marginTop: 8,
  },
  loginButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  linkContainer: {
    alignItems: 'center',
    marginVertical: 8,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 8,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    fontSize: 14,
    fontWeight: '500',
  },
  registerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  registerButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  footer: {
    textAlign: 'center',
    fontSize: 12,
    marginTop: 8,
  },
});
