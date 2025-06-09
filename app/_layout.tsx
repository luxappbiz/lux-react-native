import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect, useState } from 'react';
import 'react-native-reanimated';
// import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useColorScheme } from '@/hooks/useColorScheme';
import { RootStackParamList } from '@/constants/RootStackParamList';
import { PaperProvider } from 'react-native-paper';
import { RootTheme } from '@/constants/RootStyles';

import './gesture-handler';
import { navigationRef } from './RootNavigation';

import UserProvider from './providers/user-provider';
import { Routes } from './Routes';

import { MenuProvider } from 'react-native-popup-menu';
import { Appearance } from 'react-native';

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync()
export default function RootLayout() {
  const [loggedIn, setLoggedIn] = useState(false)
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
        colors:RootTheme[colorScheme].colors
      }
      setTheme(_theme)
    }
  }, [colorScheme])

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync()
    }
  }, [loaded])

  if (!loaded) {
    return null
  }

  return (
    <NavigationContainer independent={true} theme={colorScheme === 'dark' ? DarkTheme : DefaultTheme} ref={navigationRef} >
      <PaperProvider theme={theme}>
        <UserProvider>
          <MenuProvider>
            <Routes colorScheme={colorScheme} />
          </MenuProvider>
        </UserProvider>
      </PaperProvider>
    </NavigationContainer>
  )
}