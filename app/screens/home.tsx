import { RootStackParamList } from '@/constants/RootStackParamList'
import { createNativeStackNavigator, type NativeStackScreenProps } from '@react-navigation/native-stack'
import { useState } from 'react'
import { useColorScheme } from 'react-native'
import { IconButton } from 'react-native-paper'
import { NavigationContainer } from '@react-navigation/native'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import Ionicons from 'react-native-vector-icons/Ionicons'
import { createDrawerNavigator } from '@react-navigation/drawer'

import ProfileTab from '../tabs/profile'
import FavoritesTab from '../tabs/favorites'
// import ProductListSortFilters from '@/components/ProductListSortFilters';
import SettingsDrawer from '@/components/SettingsDrawer'
import HomeTab from '../tabs/home'

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>

const Tab = createBottomTabNavigator()
const Drawer = createDrawerNavigator()

export default function HomeScreen({ navigation }: Props) {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const colorScheme = useColorScheme()
  const Stack = createNativeStackNavigator<RootStackParamList>()

  return (
    <Drawer
      open={drawerOpen}
      onOpen={() => setDrawerOpen(true)}
      onClose={() => setDrawerOpen(false)}
      renderDrawerContent={() => {
        return <SettingsDrawer setDrawerOpen={setDrawerOpen} />
      }}>
        <NavigationContainer independent={true}>
          <Tab.Navigator
            screenOptions={({ route }) => ({
              // headerTitle: route.name === 'A' ? 'Header for A' : 'Header for B',
              headerShown: true,
              tabBarActiveTintColor: 'black',
              headerLeft: () => (
                <IconButton
                  icon='menu'
                  onPress={() => {
                    setDrawerOpen(true)
                  }}
                  iconColor={colorScheme === 'dark' ? '#ffffff' : '#000000'}
                />
              ),
            })}>
            <Tab.Screen
              name='Home'
              component={HomeTab}
              options={{
                headerTitle: 'Home',
                headerRight: () => {
                  return (
                    <IconButton
                      icon='plus'
                      onPress={() => {
                        navigation.navigate('CreateProductScreen')
                      }}
                    />
                  )
                },
                tabBarLabel: 'Home',
                tabBarIcon: ({ color, size }) => (
                  <Ionicons
                    name='home'
                    color={color}
                    size={size}
                  />
                ),
              }}
            />
            <Tab.Screen
              name='Favorites'
              component={FavoritesTab}
              options={{
                headerTitle: 'Favorites',
                tabBarLabel: 'Favorites',
                tabBarIcon: ({ color, size }) => (
                  <Ionicons
                    name='heart'
                    color={color}
                    size={size}
                  />
                ),
              }}
            />
            <Tab.Screen
              name='Profile'
              component={ProfileTab}
              options={{
                tabBarLabel: 'Profile',
                tabBarIcon: ({ color, size }) => (
                  <Ionicons
                    name='person'
                    color={color}
                    size={size}
                  />
                ),
              }}
            />
          </Tab.Navigator>
        </NavigationContainer>
    </Drawer>
  )
}
