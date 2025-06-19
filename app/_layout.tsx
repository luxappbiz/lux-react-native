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

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync()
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