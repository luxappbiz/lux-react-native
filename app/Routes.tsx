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
import EditProductScreen from './screens/products/edit'
import { useContext, useEffect } from 'react';
import { Alert, Platform } from 'react-native';
import { UserContext } from './context/user-context'
import FavoriteProvider from './providers/favourites-provider'
import HomeScreen from './screens/home'
import SupportScreen from './screens/support'
import ProfileEditScreen from './screens/profileEdit'
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async() => {
    return {
      shouldPlaySound: false,
      shouldSetBadge: false,
      shouldShowAlert: true,
    };
  }
});

export const Routes = ({ colorScheme }: any) => {
  const Stack = createNativeStackNavigator<RootStackParamList>();
  const { userToken, isUserLoading } = useContext(UserContext);
  // Push Notifications
  useEffect(() => {
    // Note, im getting this warning, may need to move Notifications elsewher
      // ERROR  Warning: Do not call Hooks inside useEffect(...), useMemo(...), or other built-in Hooks. You can only call Hooks at the top level of your React function. For more information, see https://reactjs.org/link/rules-of-hooks
    async function configurePushNotifications() {
      console.log('configurePushNotifications');
      const { status } = await Notifications.getPermissionsAsync();
      let finalStatus = status;
      if (finalStatus !== 'granted') {
        // ask permission
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      if (finalStatus !== 'granted') {
        Alert.alert('Permission Required', 'Push notifications need the appropriate permissions.');
        return;
      }
      // else permission granted
      const pushTokenData = await Notifications.getExpoPushTokenAsync();
      console.log('pushTokenData', pushTokenData);
      if (Platform.OS === 'android') {
        Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.DEFAULT
        });
      }
    }
    configurePushNotifications();
  }, []);
  if (isUserLoading) {
    return;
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
    );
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
          title: 'Create Product',
          headerTitleAlign: 'center',
        }}
      />
      <Stack.Screen
        name='EditProductScreen'
        component={EditProductScreen}
        options={({ route }) => ({
          title: route.params?.name,
          headerTitleAlign: 'center',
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
        name='SupportScreen'
        component={SupportScreen}
        options={{
          title: 'Support',
          headerTitleAlign: 'center',
        }}
      />
      <Stack.Screen
        name='EditProfile'
        component={ProfileEditScreen}
        options={{
          title: 'Edit Profile',
          headerTitleAlign: 'center',
        }}
      />
    </RoutesContainer>
  );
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
        </Stack.Navigator>
      </FavoriteProvider>
    );
  }
  return (
    <Stack.Navigator
      // initialRouteName={loggedIn ? 'Home' : 'Login'}
      screenOptions={{
        headerTintColor: colorScheme === 'dark' ? '#ffffff' : '#000000',
      }}>
      {children}
    </Stack.Navigator>
  );
}
