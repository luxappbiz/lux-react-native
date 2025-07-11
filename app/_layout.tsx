import { NavigationContainer, NavigationIndependentTree } from '@react-navigation/native';
import {
  MD3DarkTheme as DarkTheme,
  MD3LightTheme as DefaultTheme,
  PaperProvider,
} from 'react-native-paper';

import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect, useState } from 'react';
import 'react-native-reanimated';
// import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useColorScheme } from '@/hooks/useColorScheme';
import { RootStackParamList } from '@/constants/RootStackParamList';
import { RootTheme } from '@/constants/RootStyles';

import './gesture-handler';
import { navigationRef } from './RootNavigation';

import UserProvider from './providers/user-provider';
import { Routes } from './Routes';

import { MenuProvider } from 'react-native-popup-menu';
import { Appearance } from 'react-native';
import * as Linking from 'expo-linking';

// Prevent the splash screen from auto-hiding before asset loading is complete.
// SplashScreen.preventAutoHideAsync()
export default function RootLayout() {
  const colorScheme = Appearance.getColorScheme();
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });
  const [theme, setTheme] = useState({
    ...DefaultTheme,
  });

  useEffect(() => {
    if (colorScheme) {
      const _theme = {
        ...theme,
        colors: RootTheme[colorScheme].colors
      }
      setTheme(_theme)
    }
  }, [colorScheme])

  useEffect(() => {
    const handleDeepLink = (url: string) => {
      console.log('Deep link received:', url);

      try {
        const { hostname, path, queryParams } = Linking.parse(url);
        console.log('Parsed deep link:', { hostname, path, queryParams });

        if (hostname === 'membership-success' || path === 'membership-success') {
          console.log('Navigating to Membership screen with success');

          setTimeout(() => {
            if (navigationRef.current?.isReady()) {
              // Use the navigate function without type assertions
              const params = {
                purchaseSuccess: true,
                orderId: queryParams?.order_id || ''
              };

              // Option 1: Use loose typing
              (navigationRef.current as any).navigate('MembershipScreen', params);

              // OR Option 2: Use the navigate function from RootNavigation
              // navigate('Membership', params);
            }
          }, 100);
        }
      } catch (error) {
        console.error('Error handling deep link:', error);
      }
    };

    const subscription = Linking.addEventListener('url', (event) => {
      console.log('Deep link event:', event.url);
      handleDeepLink(event.url);
    });

    Linking.getInitialURL().then((url) => {
      if (url) {
        console.log('App opened with URL:', url);
        handleDeepLink(url);
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  if (!loaded) {
    return null
  }

  return (
    <NavigationIndependentTree>
      <NavigationContainer theme={colorScheme === 'dark' ? DarkTheme : DefaultTheme} ref={navigationRef} >
        <PaperProvider theme={theme}>
          <UserProvider>
            <MenuProvider>
              <Routes colorScheme={colorScheme} />
            </MenuProvider>
          </UserProvider>
        </PaperProvider>
      </NavigationContainer>
    </NavigationIndependentTree>
  )
}