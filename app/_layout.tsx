import { DarkTheme, DefaultTheme, NavigationContainer, ThemeProvider, useNavigation } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useMemo, useReducer, useState } from 'react';
import 'react-native-reanimated';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useColorScheme } from '@/hooks/useColorScheme';
import LoginScreen from './screens/login';
import LostPasswordScreen from './screens/lostPassword';
import RegisterScreen from './screens/register';
import { RootStackParamList } from '@/constants/RootStackParamList';
import { Button, IconButton, PaperProvider, Text } from 'react-native-paper';
import { RootTheme } from '@/constants/RootStyles';
import HomeScreen from './screens/home';
import FavoritesTab from './tabs/favorites';
import { SingleProductScreen } from './screens/singleProduct';
import { Drawer } from 'react-native-drawer-layout';

import './gesture-handler';
import SettingsDrawer from '@/components/SettingsDrawer';
import { navigationRef } from './RootNavigation';
import CreateProductScreen from './screens/createProduct';
import SellerProfileScreen from './screens/sellerProfile';
import AccountSettingsScreen from './screens/accountSettings';
import EditProductScreen from './screens/products/edit';
import ChatsScreen from './screens/chats';

import FavoriteProvider from './providers/favourites-provider';
import AsyncStorage from '@react-native-async-storage/async-storage';
import UserProvider from './providers/user-provider';
import { Routes } from './Routes';

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync()
const Stack = createNativeStackNavigator<RootStackParamList>()

export default function RootLayout() {
  const [loggedIn, setLoggedIn] = useState(false)
  const colorScheme = useColorScheme();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });
  const [theme, setTheme] = useState({
    ...DefaultTheme,
  });

  useEffect(() => {
    const loadingFunction = async ()=>{
      const _user_token = await AsyncStorage.getItem('_user_token')
      console.log({_user_token})
      setLoggedIn((_user_token != null))
    }
    loadingFunction()
  }, []);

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
          <FavoriteProvider>
            <Routes colorScheme={colorScheme} loggedIn={loggedIn} drawerOpen={drawerOpen} setDrawerOpen={setDrawerOpen}/> 
          </FavoriteProvider>
        </UserProvider>
      </PaperProvider>
    </NavigationContainer>
  )
}