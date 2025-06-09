import React from 'react'
import { RootStackParamList } from '@/constants/RootStackParamList'
import { createNativeStackNavigator, type NativeStackScreenProps } from '@react-navigation/native-stack'
import { useState, useContext } from 'react'
import { useColorScheme, View, Text, StyleSheet } from 'react-native'
import { IconButton } from 'react-native-paper'
import { NavigationContainer } from '@react-navigation/native'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import Ionicons from 'react-native-vector-icons/Ionicons'
import { createDrawerNavigator } from '@react-navigation/drawer'

import ProfileTab from '../tabs/profile';
import FavoritesTab from '../tabs/favorites';
// import ProductListSortFilters from '@/components/ProductListSortFilters';
import SettingsDrawer from '@/components/SettingsDrawer';
import HomeTab from '../tabs/home';
import MessagesTab from '../tabs/messages';
import { useNavigation } from 'expo-router';
import { UserContext } from '../context/user-context';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();

export default function HomeScreen({ navigation }: Props) {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <SettingsDrawer {...props} />}
      screenOptions={{
        headerShown: false,
      }}>
      <Drawer.Screen name="MainTabs">
        {(props) => <TabNavigator {...props} />}
      </Drawer.Screen>
    </Drawer.Navigator>
  );
}

function TabNavigator({ navigation } : any) {
  const colorScheme = useColorScheme();
  const mainNavigation = useNavigation();
  const _userContext = useContext(UserContext);
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: true,
        tabBarActiveTintColor: (colorScheme === 'dark' ? '#ffffff' : '#000000'),
        headerStyle: {
          backgroundColor: (colorScheme === 'dark' ? '#000000' : '#ffffff'),
        },
        headerTintColor:  (colorScheme === 'dark' ? '#ffffff' : '#000000'),
      })}
    >
      <Tab.Screen
        name="Explore"
        component={HomeTab}
        options={() => ({
          headerTitle: 'Explore',
          headerLeft: () => (
            <IconButton
              icon="menu"
              onPress={() => {
                navigation.openDrawer()
              }}
              iconColor={colorScheme === 'dark' ? '#fff' : '#000'}
            />
          ),
          headerRight: () => (
            <IconButton
              icon="plus"
              onPress={() => {
                mainNavigation.navigate("CreateProductScreen");
              }}
            />
          ),
          tabBarLabel: 'Explore',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" color={color} size={size} />
          ),
        })}
      />
      <Tab.Screen
        name="Favorites"
        component={FavoritesTab}
        options={{
          headerTitle: 'Favorites',
          tabBarLabel: 'Favorites',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="star" color={color} size={size} />
          ),
          headerLeft: () => (
            <IconButton
              icon="menu"
              onPress={() => {
                navigation.openDrawer()
              }}
              iconColor={colorScheme === 'dark' ? '#fff' : '#000'}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Messages"
        component={MessagesTab}
        options={{
          tabBarLabel: 'Messages',
          tabBarIcon: ({ color, size }) => (
            <View style={{ position: 'relative' }}>
              <Ionicons name={true ? 'chatbubbles' : 'chatbubbles-outline'} color={color} size={size} />
              {_userContext?.user?.unread_messages_count > 0 && (
                <View style={styles.unreadMessages}>
                  <Text style={styles.unreadMessagesText}>
                    {_userContext.user.unread_messages_count}
                  </Text>
                </View>
              )}
            </View>
          ),
          headerLeft: () => (
            <IconButton
              icon="menu"
              onPress={() => {
                navigation.openDrawer()
              }}
              iconColor={colorScheme === 'dark' ? '#fff' : '#000'}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileTab}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" color={color} size={size} />
          ),
          headerLeft: () => (
            <IconButton
              icon="menu"
              onPress={() => {
                navigation.openDrawer()
              }}
              iconColor={colorScheme === 'dark' ? '#fff' : '#000'}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  unreadMessages: {
    position: 'absolute',
    top: -10,
    right: -12,
    textAlign: 'center',
    backgroundColor: '#007AFF',
    padding: 4,
    width: 20,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadMessagesText: {
    color: '#fff',
    fontSize: 10,
  },
});
