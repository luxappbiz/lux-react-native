import React from 'react'
import 'react-native-reanimated'
import { createNativeStackNavigator } from '@react-navigation/native-stack'

import LoginScreen from './screens/login'
import LostPasswordScreen from './screens/lostPassword'
import RegisterScreen from './screens/register'
import { RootStackParamList } from '@/constants/RootStackParamList'
import { IconButton } from 'react-native-paper'
import { SingleProductScreen } from './screens/singleProduct'

import './gesture-handler'
import CreateProductScreen from './screens/products/create'
import SellerProfileScreen from './screens/sellerProfile'
import AccountSettingsScreen from './screens/accountSettings'
// import ChatsScreen from './screens/chats';
import ConversationScreen from './screens/conversation';
import NewConversationScreen from './screens/newConversation';
import EditProductScreen from './screens/products/edit'
import { useContext } from 'react'
import { UserContext } from './context/user-context'
import FavoriteProvider from './providers/favourites-provider'
import HomeScreen from './screens/home'
import SupportScreen from './screens/support'
import ProfileEditScreen from './screens/profileEdit'
import MembershipScreen from './screens/membership';

export const Routes = ({ colorScheme }: any) => {
  const Stack = createNativeStackNavigator<RootStackParamList>()
  const { userToken, isUserLoading } = useContext(UserContext)
  if (isUserLoading) {
    return
  }
  if (userToken == null) {
    return (
      <RoutesContainer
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
      colorScheme={colorScheme}
      loggedIn={true}>
      <Stack.Screen
        name='Home'
        component={HomeScreen}
        options={({ route }) => ({
          headerTitleAlign: 'center',
          headerShown:false
        })}
      />
      <Stack.Screen
        name='SingleProductScreen'
        component={SingleProductScreen}
        options={({ route }) => ({
          title: route.params?.name,
          headerTitleAlign: 'center',
        })}
      />
      <Stack.Screen
        name='CreateProductScreen'
        component={CreateProductScreen}
        options={{
          title: 'New Listing',
          headerTitleAlign: 'center',
          headerStyle: {
            backgroundColor: colorScheme === 'dark' ? '#0a0a0f' : '#f2f3f7',
          },
          headerShadowVisible: false,
          headerTitleStyle: {
            fontWeight: '700',
            fontSize: 18,
          },
        }}
      />
      <Stack.Screen
        name='EditProductScreen'
        component={EditProductScreen}
        options={({ route }) => ({
          title: route.params?.name || 'Edit Listing',
          headerTitleAlign: 'center',
          headerStyle: {
            backgroundColor: colorScheme === 'dark' ? '#0a0a0f' : '#f2f3f7',
          },
          headerShadowVisible: false,
          headerTitleStyle: {
            fontWeight: '700',
            fontSize: 18,
          },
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
          headerStyle: {
            backgroundColor: colorScheme === 'dark' ? '#0a0a0f' : '#f2f3f7',
          },
          headerShadowVisible: false,
          headerTitleStyle: {
            fontWeight: '700',
            fontSize: 18,
          },
        }}
      />
      <Stack.Screen
        name='ConversationScreen'
        component={ConversationScreen}
        options={({ route }) => ({
          headerBackTitle: 'Back',
          headerTruncatedBackTitle: (route.params?.title || 'Back').slice(0, 15) + '...',
          title: 'Conversation',
          headerTitleAlign: 'center',
        })}
      />
      <Stack.Screen
        name='NewConversationScreen'
        component={NewConversationScreen}
        options={{
          title: 'New Conversation',
          headerTitleAlign: 'center',
          headerStyle: {
            backgroundColor: colorScheme === 'dark' ? '#0a0a0f' : '#f2f3f7',
          },
          headerShadowVisible: false,
          headerTitleStyle: {
            fontWeight: '700',
            fontSize: 18,
          },
        }}
      />
      <Stack.Screen
        name='SupportScreen'
        component={SupportScreen}
        options={{
          title: 'Support',
          headerTitleAlign: 'center',
          headerStyle: {
            backgroundColor: colorScheme === 'dark' ? '#0a0a0f' : '#f2f3f7',
          },
          headerShadowVisible: false,
          headerTitleStyle: {
            fontWeight: '700',
            fontSize: 18,
          },
        }}
      />
      <Stack.Screen
        name='EditProfile'
        component={ProfileEditScreen}
        options={{
          title: 'Edit Profile',
          headerTitleAlign: 'center',
          headerStyle: {
            backgroundColor: colorScheme === 'dark' ? '#0a0a0f' : '#f2f3f7',
          },
          headerShadowVisible: false,
          headerTitleStyle: {
            fontWeight: '700',
            fontSize: 18,
          },
        }}
      />
    </RoutesContainer>
  )
}

const RoutesContainer = ({ colorScheme, loggedIn, children }) => {
  const Stack = createNativeStackNavigator<RootStackParamList>()
  if (loggedIn) {
    return (
      <FavoriteProvider>
        <Stack.Navigator
          // initialRouteName={loggedIn ? 'Home' : 'Login'}
          screenOptions={{
            headerTintColor: colorScheme === 'dark' ? '#ffffff' : '#000000',
          }}>
          {children}
          <Stack.Screen
            name='MembershipScreen'
            component={MembershipScreen}
            options={{
              title: 'Membership',
              headerTitleAlign: 'center',
              headerStyle: {
                backgroundColor: colorScheme === 'dark' ? '#0a0a0f' : '#f2f3f7',
              },
              headerShadowVisible: false,
              headerTitleStyle: {
                fontWeight: '700',
                fontSize: 18,
              },
            }}
          />
        </Stack.Navigator>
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
