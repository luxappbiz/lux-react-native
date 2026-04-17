
import React, { useContext, useEffect, useState } from 'react';
import { StyleSheet, Image, ImageBackground, Pressable, View, TextStyle, useColorScheme, ScrollView, KeyboardAvoidingView, Platform, Dimensions, Linking, Alert, Animated } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/constants/RootStackParamList';
import * as Font from 'expo-font';
import axios from 'axios';
import { PageDarkStyle, PageLightStyle, ROOT_FONT_FAMILY } from '@/constants/RootStyles';
import { UserContext } from '../context/user-context';
import { breakpoints } from '@/constants/Utilities';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import ExternalWebLink from '@/components/ExternalWebLink';
import { ModernTextInput } from '@/components/ModernTextInput';
import { ModernButton } from '@/components/ModernButton';
import ModernText from '@/components/ModernText';
import { ModernView } from '@/components/ModernView';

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
  const [successMessage, setSuccessMessage] = useState('');
  const [fadeAnim] = useState(new Animated.Value(0));
  const isDark = theme === 'dark';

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
    setErrorMsg('');
    setSuccessMessage('');
    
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
      setSuccessMessage('Account created successfully!');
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
        resizeMode="cover"
        style={styles.imageBackground}
      >
        <ScrollView 
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          <View
            style={[
              (theme == 'dark' ? PageDarkStyle : PageLightStyle),
              (theme == 'dark' ? styles.containerDark : styles.containerLight),
              styles.container,
            ]}>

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
              Create your account
            </ModernText>

            <View style={{
                marginHorizontal: 16,
              }}>

              {/* Email Input */}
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
                accessibilityLabel="Email Address"
                accessibilityHint="Enter your email address for account registration"
                testID="register-email-input"
              />

              {/* Password Input */}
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
                accessibilityLabel="Password"
                accessibilityHint="Enter a secure password for your account"
                testID="register-password-input"
              />

              {/* Confirm Password Input */}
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
                accessibilityLabel="Confirm Password"
                accessibilityHint="Re-enter your password to confirm"
                testID="register-confirm-password-input"
              />
            </View>

            {/* Terms & Privacy */}
            <View style={{ flexDirection: 'row', paddingHorizontal: 16, marginBottom: 24, flexWrap: 'wrap' }}>
              <ModernText variant="bodySmall" color="onSurface">By signing up, you agree to our </ModernText>
              <Pressable 
                onPress={() => { handleExternalLinkPress(`${process.env.EXPO_PUBLIC_API_BASE_URL}/terms`) }}
                accessibilityLabel="Terms of Service"
                accessibilityRole="link"
                testID="terms-link"
              >
                <ModernText variant="bodySmall" color="tertiary" style={{ textDecorationLine: 'underline' }}>Terms</ModernText>
              </Pressable>
              <ModernText variant="bodySmall" color="onSurface"> and </ModernText>
              <Pressable 
                onPress={() => { handleExternalLinkPress(`${process.env.EXPO_PUBLIC_API_BASE_URL}/privacy-policy`) }}
                accessibilityLabel="Privacy Policy"
                accessibilityRole="link"
                testID="privacy-link"
              >
                <ModernText variant="bodySmall" color="tertiary" style={{ textDecorationLine: 'underline' }}>Privacy Policy</ModernText>
              </Pressable>
              <ModernText variant="bodySmall" color="onSurface">.</ModernText>
            </View>

            {/* Register Button */}
            <View style={{
              marginHorizontal: 16,
              marginBottom: 16,
            }}>
              <ModernButton
                label={loading ? "Creating Account..." : "Register"}
                onPress={() => onRegister()}
                loading={loading}
                disabled={loading || !formValid}
                fullWidth
                accessibilityLabel="Register"
                accessibilityHint="Press to create your account with the provided information"
                testID="register-button"
              />
            </View>

            <ModernText variant="bodyMedium" color="onSurface" align="center" style={{marginBottom: 16, opacity: 0.7}}>or</ModernText>

            {/* Login Button */}
            <View style={{
                marginHorizontal: 16,
                marginBottom: 24
              }}>
              <ModernButton
                label="Login"
                onPress={() => navigation.navigate('Login')}
                variant="outline"
                fullWidth
                accessibilityLabel="Login"
                accessibilityHint="Press to navigate to the login screen"
                testID="go-to-login-button"
              />
            </View>

            <ModernText variant="bodySmall" color="onSurface" align="center" style={{
              marginVertical: 16,
              opacity: 0.6
            }}>2024 &copy; LUX App</ModernText>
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
