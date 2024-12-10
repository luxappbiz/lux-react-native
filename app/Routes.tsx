import 'react-native-reanimated'
import { createNativeStackNavigator } from '@react-navigation/native-stack'

import LoginScreen from './screens/login'
import LostPasswordScreen from './screens/lostPassword'
import RegisterScreen from './screens/register'
import { RootStackParamList } from '@/constants/RootStackParamList'
import { Button, IconButton, PaperProvider, Text } from 'react-native-paper'
import HomeScreen from './screens/home'
import { SingleProductScreen } from './screens/singleProduct'
import { Drawer } from 'react-native-drawer-layout'

import './gesture-handler'
import SettingsDrawer from '@/components/SettingsDrawer'
import CreateProductScreen from './screens/products/create'
import SellerProfileScreen from './screens/sellerProfile'
import AccountSettingsScreen from './screens/accountSettings'
import ChatsScreen from './screens/chats';
import EditProductScreen from './screens/products/edit'
import { useContext, useEffect, useState } from 'react'
import { UserContext } from './context/user-context'
import AsyncStorage from '@react-native-async-storage/async-storage'
import FavoriteProvider from './providers/favourites-provider'

export const Routes = ({ colorScheme, drawerOpen, setDrawerOpen }: any) => {
  const Stack = createNativeStackNavigator<RootStackParamList>()
  const { userToken, isUserLoading, setUser, setUserToken, setUserApplicationPassword } = useContext(UserContext)
  console.log({ userToken })
  if (isUserLoading) {
    return
  }
  if (userToken == null) {
    return (
      <RoutesContainer
        drawerOpen={drawerOpen}
        setDrawerOpen={setDrawerOpen}
        colorScheme={colorScheme}
        loggedIn={false}>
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
      </RoutesContainer>
    )
  }

  return (
    <RoutesContainer
      drawerOpen={drawerOpen}
      setDrawerOpen={setDrawerOpen}
      colorScheme={colorScheme}
      loggedIn={true}>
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
              iconColor='#000000'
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
              iconColor='#000000'
            />
          ),
        })}
      />
      <Stack.Screen
        name='SellerProfileScreen'
        component={SellerProfileScreen}
        options={({ route }) => ({
          headerBackTitle: 'Back',
          headerTruncatedBackTitle: (route.params?.title || 'Back').slice(0, 15) + '...',
          title: 'Seller Profile', // todo make dynamic
          headerTitleAlign: 'center',
        })}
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
    </RoutesContainer>
  )
}

const RoutesContainer = ({ drawerOpen, setDrawerOpen, colorScheme, loggedIn, children }) => {
  const Stack = createNativeStackNavigator<RootStackParamList>()
  if (loggedIn) {
    return (
      <FavoriteProvider>
        <Drawer
          open={drawerOpen}
          onOpen={() => setDrawerOpen(true)}
          onClose={() => setDrawerOpen(false)}
          hideStatusBarOnOpen={!loggedIn}
          renderDrawerContent={() => {
            return <SettingsDrawer setDrawerOpen={setDrawerOpen} />
          }}>
          <Stack.Navigator
            // initialRouteName={loggedIn ? 'Home' : 'Login'}
            screenOptions={{
              headerTintColor: colorScheme === 'dark' ? '#ffffff' : '#000000',
            }}>
            {children}
          </Stack.Navigator>
        </Drawer>
      </FavoriteProvider>
    )
  }
  return (
    <Stack.Navigator
      // initialRouteName={loggedIn ? 'Home' : 'Login'}
      screenOptions={{
        headerTintColor: colorScheme === 'dark' ? '#ffffff' : '#000000',
      }}>
      {children}
    </Stack.Navigator>
  )
}
