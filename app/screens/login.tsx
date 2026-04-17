
import React, { useContext, useEffect, useState } from 'react';
import { useColorScheme, StyleSheet, Image, ImageBackground, TextStyle, View, Dimensions, KeyboardAvoidingView, Platform, Alert, ScrollView, Animated } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/constants/RootStackParamList';
import * as Font from 'expo-font';
import axios from 'axios';
import { ROOT_FONT_FAMILY } from '@/constants/RootStyles';
import { UserContext } from '../context/user-context';
import { breakpoints } from '@/constants/Utilities';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import ExternalWebLink from '@/components/ExternalWebLink';
import { ModernTextInput } from '@/components/ModernTextInput';
import { ModernButton } from '@/components/ModernButton';
import ModernText from '@/components/ModernText';
import { ModernView } from '@/components/ModernView';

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
  const [successMessage, setSuccessMessage] = useState('');
  const [fadeAnim] = useState(new Animated.Value(0));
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

  // Animate success message
  useEffect(() => {
    if (successMessage) {
      Animated.sequence([
        Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.delay(2000),
        Animated.timing(fadeAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
      ]).start();
    }
  }, [successMessage, fadeAnim]);

  const onLogin = () => {
    setLoginError('');
    setPasswordError('');
    setSuccessMessage('');
    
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
        setLoginError(_data.error || 'Login failed');
        return;
      }
      setSuccessMessage('Login successful!');
      await setUser(_data.user);
      await setUserToken(_data.token);
      await setUserApplicationPassword(_data.application_password);
    }).catch((err) => {
      setLoading(false);
      setPasswordError('Check your internet connection & try again.');
      console.log(err);
    })
  }

  if (!fontsLoaded) {
    return null;
  }

  const isDark = theme === 'dark';

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS == "ios" ? "padding" : "height"}
      enabled
      keyboardVerticalOffset={10}
    >
      <ImageBackground
        source={(theme == 'dark' ? require('@/assets/images/black-marble-gold-accents.jpeg') : require('@/assets/images/white-marble-gold-accents.jpeg'))}
        resizeMode="cover"
        style={styles.imageBackground}
      >
        <ScrollView 
          contentContainerStyle={{ flexGrow: 1 }}
          scrollEnabled={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[
            (theme == 'dark' ? styles.containerDark : styles.containerLight),
            styles.container
          ]}>
            <View style={width >= breakpoints.md ? styles.innerContainerMd : styles.innerContainer}>
              {/* Success Message */}
              {successMessage && (
                <Animated.View style={[styles.successBanner, { opacity: fadeAnim }]}>
                  <MaterialCommunityIcons name="check-circle" size={20} color={isDark ? 'rgb(79, 216, 235)' : 'rgb(0, 104, 116)'} />
                  <ModernText variant="bodySmall" color="tertiary" style={{ marginLeft: 8 }}>
                    {successMessage}
                  </ModernText>
                </Animated.View>
              )}

              <ModernText variant="displayLarge" weight="bold" color={theme == 'dark' ? 'primary' : 'onSurface'} align="center" accessibilityRole="header">LUX</ModernText>
              <Image
                source={require('@/assets/images/lux-logo.png')}
                resizeMode='contain'
                style={styles.logo}
              />
              <ModernText variant="bodyMedium" color="onSurface" align="center" style={{ marginBottom: 24, opacity: 0.7 }}>
                Welcome back to your account
              </ModernText>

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
                  accessibilityLabel="Username or Email Address"
                  accessibilityHint="Enter your username or email address to log in"
                  testID="login-username-input"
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
                  accessibilityLabel="Password"
                  accessibilityHint="Enter your password to log in"
                  testID="login-password-input"
                />
              </View>

              <View style={{ marginHorizontal: 16, marginBottom: 16 }}>
                <ModernButton
                  label={loading ? "Logging in..." : "Login"}
                  onPress={onLogin}
                  loading={loading}
                  disabled={loading || !login || !password}
                  fullWidth
                  accessibilityLabel="Login"
                  accessibilityHint="Press to submit your login credentials"
                  testID="login-button"
                />
              </View>

              <View style={{ marginBottom: 16 }}>
                <ExternalWebLink url={`${process.env.EXPO_PUBLIC_API_BASE_URL}/wp-login.php?action=lostpassword`} text="Forgot Password" />
              </View>

              <ModernText variant="bodyMedium" color="onSurface" align="center" style={{marginBottom: 16, opacity: 0.7}}>or</ModernText>

              <View style={{ marginHorizontal: 16, marginBottom: 24 }}>
                <ModernButton
                  label="Create Account"
                  onPress={() => navigation.navigate('Register')}
                  variant="outline"
                  fullWidth
                  accessibilityLabel="Create Account"
                  accessibilityHint="Press to navigate to the account registration screen"
                  testID="signup-button"
                />
              </View>

              <ModernText variant="bodySmall" color="onSurface" align="center" style={{marginVertical: 16, opacity: 0.6}}>2024 &copy; LUX App</ModernText>
            </View>
          </View>
        </ScrollView>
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
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(151, 240, 255, 0.1)',
    borderLeftWidth: 4,
    borderLeftColor: 'rgb(79, 216, 235)',
    padding: 12,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 8,
  },
});
