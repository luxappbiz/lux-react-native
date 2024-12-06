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
import CreateProductScreen from './screens/createProduct'
import SellerProfileScreen from './screens/sellerProfile'
import AccountSettingsScreen from './screens/accountSettings'
import EditProductScreen from './screens/products/edit'
import { useContext, useEffect, useState } from 'react'
import { UserContext } from './context/user-context'
import AsyncStorage from '@react-native-async-storage/async-storage'

export const Routes = ({ colorScheme, loggedIn, drawerOpen, setDrawerOpen }: any) => {
  const Stack = createNativeStackNavigator<RootStackParamList>()
  const { userToken, setUser, setUserToken, setUserApplicationPassword } = useContext(UserContext);

  // const { user, setUser, userToken, setUserToken, userApplicationPassword, setUserApplicationPassword } = useContext(UserContext)

  return (
    <Drawer
      open={drawerOpen}
      onOpen={() => setDrawerOpen(true)}
      onClose={() => setDrawerOpen(false)}
      hideStatusBarOnOpen={loggedIn}
      renderDrawerContent={() => {
        return <SettingsDrawer setDrawerOpen={setDrawerOpen} />
      }}>
    <Stack.Navigator
      initialRouteName={loggedIn ? 'Home' : 'Login'}
      screenOptions={{
        headerTintColor: colorScheme === 'dark' ? '#ffffff' : '#000000',
      }}>
                  {state.isLoading ? (
            // We haven't finished checking for the token yet
            <Stack.Screen name="Splash" component={SplashScreen} />
          ) : state.userToken == null ? (
            // No token found, user isn't signed in
            <Stack.Screen
              name="SignIn"
              component={SignInScreen}
              options={{
                title: 'Sign in',
                // When logging out, a pop animation feels intuitive
                animationTypeForReplace: state.isSignout ? 'pop' : 'push',
              }}
            />
          ) : (
            // User is signed in
            <Stack.Screen name="Home" component={HomeScreen} />
          )}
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
    </Stack.Navigator>
    </Drawer>
  )
}
