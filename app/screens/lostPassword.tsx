import { StyleSheet, Image, ImageBackground, TextStyle, useColorScheme, View, KeyboardAvoidingView, Platform, ScrollView, Animated } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/constants/RootStackParamList';
import { useEffect, useState } from 'react';
import * as Font from 'expo-font';
import { PageDarkStyle, PageLightStyle, ROOT_FONT_FAMILY } from '@/constants/RootStyles';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { ModernTextInput } from '@/components/ModernTextInput';
import { ModernButton } from '@/components/ModernButton';
import ModernText from '@/components/ModernText';
import { ModernView } from '@/components/ModernView';

type Props = NativeStackScreenProps<RootStackParamList, 'LostPassword'>;
export default function LostPasswordScreen({navigation}:Props) {
  const theme = useColorScheme();
  const [login, onLoginChange] = useState('');
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [fadeAnim] = useState(new Animated.Value(0));
  const isDark = theme === 'dark';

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

  // Animate success message
  useEffect(() => {
    if (successMessage) {
      Animated.sequence([
        Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.delay(3000),
        Animated.timing(fadeAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
      ]).start();
    }
  }, [successMessage, fadeAnim]);

  const onResetPass = () => {
    setLoginError('');
    setSuccessMessage('');
    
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
      setSuccessMessage('Password reset email sent. Check your email for further instructions.');
      onLoginChange('');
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
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS == "ios" ? "padding" : "height"}
      enabled
    >
      <ImageBackground
        source={(theme == 'dark' ? require('@/assets/images/black-marble-gold-accents.jpeg') : require('@/assets/images/white-marble-gold-accents.jpeg'))}
        resizeMode="cover"
      >
        <ScrollView 
          contentContainerStyle={{ flexGrow: 1 }}
          scrollEnabled={false}
          keyboardShouldPersistTaps="handled"
        >
          <View
            style={(theme == 'dark' ? [PageDarkStyle, styles.containerDark] : [PageLightStyle, styles.containerLight])}>

            {/* Success Message */}
            {successMessage && (
              <Animated.View style={[styles.successBanner, { opacity: fadeAnim }]}>
                <MaterialCommunityIcons name="check-circle" size={20} color={isDark ? 'rgb(79, 216, 235)' : 'rgb(0, 104, 116)'} />
                <ModernText variant="bodySmall" color="tertiary" style={{ marginLeft: 8, flex: 1 }}>
                  {successMessage}
                </ModernText>
              </Animated.View>
            )}

            <ModernText variant="displayLarge" weight="bold" color={theme == 'dark' ? 'primary' : 'onSurface'} align="center">LUX</ModernText>
            <Image 
              source={require('@/assets/images/lux-logo.png')}
              resizeMode='contain'
              style={styles.logo}
            />
            <ModernText variant="bodyMedium" color="onSurface" align="center" style={{ marginBottom: 24, opacity: 0.7 }}>
              Reset your password
            </ModernText>

            <View
              style={{
                marginHorizontal: 16,
              }}>
              <ModernText variant="bodySmall" color="onSurface" style={{ marginBottom: 12, opacity: 0.8 }}>
                Enter your email address and we'll send you a link to reset your password.
              </ModernText>
              <ModernTextInput
                label="Email Address"
                placeholder="Enter your email or username"
                value={login}
                onChangeText={onLoginChange}
                keyboardType="email-address"
                error={loginError}
                icon="email"
                containerStyle={{ marginBottom: 24 }}
              />
            </View>

            <View style={{ marginHorizontal: 16, marginBottom: 16 }}>
              <ModernButton 
                label={loading ? "Sending..." : "Send Reset Link"}
                onPress={() => onResetPass()}
                loading={loading}
                disabled={loading || !login}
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

            <ModernText variant="bodySmall" color="onSurface" align="center" style={{marginVertical: 24, opacity: 0.6}}>2024 &copy; LUX App</ModernText>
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
  containerDark: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  containerLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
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
