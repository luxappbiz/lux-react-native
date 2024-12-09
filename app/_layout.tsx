import { DarkTheme, DefaultTheme, NavigationContainer, ThemeProvider, useNavigation } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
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

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync()
const Stack = createNativeStackNavigator<RootStackParamList>()

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });
  const [theme, setTheme] = useState({
    ...DefaultTheme,
  });
  const [drawerOpen, setDrawerOpen] = useState(false);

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
      <PaperProvider theme={theme} >
        <FavoriteProvider>
          <Drawer
            open={drawerOpen}
            onOpen={() => setDrawerOpen(true)}
            onClose={() => setDrawerOpen(false)}
            renderDrawerContent={() => {
              return <SettingsDrawer setDrawerOpen={setDrawerOpen} />;
            }}
          >
            <Stack.Navigator initialRouteName='Home' 
              screenOptions={{
                headerTintColor: colorScheme === 'dark' ? '#ffffff' : '#000000',
              }}
            >
              <Stack.Screen
                name='Login'
                component={LoginScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name='LostPassword'
                component={LostPasswordScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name='Register'
                component={RegisterScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name='Home'
                component={HomeScreen}
                options={({ route }) => ({
                  title: route.params?.name,
                  headerTitleAlign: 'center',
                  headerLeft: () => (
                    <IconButton
                      icon='menu'
                      onPress={() => {
                        setDrawerOpen(true)
                      }}
                      iconColor={colorScheme === 'dark' ? '#ffffff' : '#000000'}
                    />
                  ),
                  /*
                  headerRight: () => (
                    <IconButton
                      icon='plus-box'
                      onPress={() => {
                        console.log('To do: Open Create Product screen.')
                      }}
                    />
                  ),
                  */
                })}
              />
              <Stack.Screen
                name='SingleProductScreen'
                component={SingleProductScreen}
                options={({ route }) => ({
                  title: route.params.name,
                  headerTitleAlign: 'center',
                  headerRight: () => (
                    <IconButton
                      icon='heart-outline' // todo: if favorited heart else heart-outlined
                      onPress={() => {
                        console.log('To do: Favorite.')
                      }}
                      iconColor="#000000"
                    />
                  ),
                })}
              />
              <Stack.Screen
                name='CreateProductScreen'
                component={CreateProductScreen}
                options={{
                  title: 'Create Product',
                  headerTitleAlign: 'center',
                }}
              />
              <Stack.Screen
                name='EditProductScreen'
                component={EditProductScreen}
                options={({ route }) => ({
                  title: route.params.name,
                  headerTitleAlign: 'center',
                  headerRight: () => (
                    <IconButton
                      icon='eye-outline'
                      onPress={() => {
                        console.log('To do: Favorite.')
                      }}
                      iconColor="#000000"
                    />
                  ),
                })}
              />
              <Stack.Screen
                name='SellerProfileScreen'
                component={SellerProfileScreen}
                options={{
                  title: 'Seller Profile', // todo make dynamic
                  headerTitleAlign: 'center',
                }}
              />
              <Stack.Screen
                name='AccountSettingsScreen'
                component={AccountSettingsScreen}
                options={{
                  title: 'Account Settings',
                  headerTitleAlign: 'center',
                }}
              />
              <Stack.Screen
                name='ChatsScreen'
                component={ChatsScreen}
                options={({ route }) => ({
                  headerBackTitle: 'Back',
                  headerTruncatedBackTitle: (route.params?.title || 'Back').slice(0, 15) + '...',
                  title: 'Chat',
                  headerTitleAlign: 'center',
                })}
              />
            </Stack.Navigator>
          </Drawer>
        </FavoriteProvider>
      </PaperProvider>
    </NavigationContainer>
  )
}
