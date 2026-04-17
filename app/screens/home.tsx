import React from 'react'
import { RootStackParamList } from '@/constants/RootStackParamList'
import { createNativeStackNavigator, type NativeStackScreenProps } from '@react-navigation/native-stack'
import { useState, useContext } from 'react'
import { useColorScheme, View, StyleSheet } from 'react-native'
import { IconButton } from 'react-native-paper'
import { NavigationContainer } from '@react-navigation/native'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import Ionicons from 'react-native-vector-icons/Ionicons'
import { createDrawerNavigator } from '@react-navigation/drawer'
import ModernText from '@/components/ModernText';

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
  const text_color = colorScheme === 'dark' ? '#fff' : '#000';
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: true,
        tabBarActiveTintColor: text_color,
        tabBarInactiveTintColor: colorScheme === 'dark' ? '#aaa' : '#888',
        headerStyle: {
          backgroundColor: (colorScheme === 'dark' ? '#000' : '#fff'),
        },
        headerTintColor:  text_color,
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
              iconColor={text_color}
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
            <Ionicons name="home" color={text_color} size={size} />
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
            <Ionicons name="star" color={text_color} size={size} />
          ),
          headerLeft: () => (
            <IconButton
              icon="menu"
              onPress={() => {
                navigation.openDrawer()
              }}
              iconColor={text_color}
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
              <Ionicons name={true ? 'chatbubbles' : 'chatbubbles-outline'} color={text_color} size={size} />
              {_userContext?.user?.unread_messages_count > 0 && (
                <View style={styles.unreadMessages}>
                  <ModernText variant="labelSmall" weight="bold" color="primary">
                    {_userContext.user.unread_messages_count}
                  </ModernText>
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
              iconColor={text_color}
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
            <Ionicons name="person" color={text_color} size={size} />
          ),
          headerLeft: () => (
            <IconButton
              icon="menu"
              onPress={() => {
                navigation.openDrawer()
              }}
              iconColor={text_color}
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
