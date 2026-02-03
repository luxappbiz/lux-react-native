import React from 'react'
import { RootStackParamList } from '@/constants/RootStackParamList'
import { type NativeStackScreenProps } from '@react-navigation/native-stack'
import { useContext } from 'react'
import { useColorScheme, View, Text, StyleSheet, Platform } from 'react-native'
import { IconButton } from 'react-native-paper'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import Ionicons from 'react-native-vector-icons/Ionicons'
import { createDrawerNavigator } from '@react-navigation/drawer'
import { BlurView } from 'expo-blur'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import ProfileTab from '../tabs/profile';
import FavoritesTab from '../tabs/favorites';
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

function TabNavigator({ navigation }: any) {
  const colorScheme = useColorScheme();
  const mainNavigation = useNavigation();
  const _userContext = useContext(UserContext);
  const insets = useSafeAreaInsets();
  const isDark = colorScheme === 'dark';
  const textColor = isDark ? '#fff' : '#000';
  const inactiveColor = isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)';

  const tabBarHeight = Platform.OS === 'ios' ? 88 : 64;
  const bottomPadding = Math.max(insets.bottom, Platform.OS === 'ios' ? 24 : 8);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: true,
        tabBarActiveTintColor: textColor,
        tabBarInactiveTintColor: inactiveColor,
        headerStyle: {
          backgroundColor: isDark ? 'rgba(10,10,15,0.9)' : 'rgba(240,242,245,0.9)',
          borderBottomWidth: 1,
          borderBottomColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)',
          elevation: 0,
          shadowOpacity: 0,
        },
        headerTitleStyle: {
          fontWeight: '600',
          fontSize: 17,
        },
        headerTintColor: textColor,
        tabBarStyle: {
          position: 'absolute',
          backgroundColor: isDark ? 'rgba(10,10,15,0.85)' : 'rgba(255,255,255,0.85)',
          borderTopWidth: 1,
          borderTopColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)',
          paddingTop: 8,
          paddingBottom: bottomPadding,
          height: tabBarHeight + insets.bottom,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
          marginTop: 2,
        },
        tabBarBackground: () => (
          <BlurView
            intensity={isDark ? 40 : 60}
            tint={isDark ? 'dark' : 'light'}
            style={StyleSheet.absoluteFill}
          />
        ),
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
              onPress={() => navigation.openDrawer()}
              iconColor={textColor}
              style={styles.headerButton}
            />
          ),
          headerRight: () => (
            <IconButton
              icon="plus"
              onPress={() => mainNavigation.navigate("CreateProductScreen")}
              iconColor={textColor}
              style={styles.headerButton}
            />
          ),
          tabBarLabel: 'Explore',
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name={focused ? "home" : "home-outline"}
              color={focused ? textColor : inactiveColor}
              size={size}
            />
          ),
        })}
      />
      <Tab.Screen
        name="Favorites"
        component={FavoritesTab}
        options={{
          headerTitle: 'Favorites',
          tabBarLabel: 'Favorites',
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name={focused ? "star" : "star-outline"}
              color={focused ? textColor : inactiveColor}
              size={size}
            />
          ),
          headerLeft: () => (
            <IconButton
              icon="menu"
              onPress={() => navigation.openDrawer()}
              iconColor={textColor}
              style={styles.headerButton}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Messages"
        component={MessagesTab}
        options={{
          tabBarLabel: 'Messages',
          tabBarIcon: ({ focused, size }) => (
            <View style={{ position: 'relative' }}>
              <Ionicons
                name={focused ? 'chatbubbles' : 'chatbubbles-outline'}
                color={focused ? textColor : inactiveColor}
                size={size}
              />
              {_userContext?.user?.unread_messages_count > 0 && (
                <View style={[
                  styles.unreadBadge,
                  { backgroundColor: isDark ? '#0A84FF' : '#007AFF' }
                ]}>
                  <Text style={styles.unreadBadgeText}>
                    {_userContext.user.unread_messages_count}
                  </Text>
                </View>
              )}
            </View>
          ),
          headerLeft: () => (
            <IconButton
              icon="menu"
              onPress={() => navigation.openDrawer()}
              iconColor={textColor}
              style={styles.headerButton}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileTab}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name={focused ? "person" : "person-outline"}
              color={focused ? textColor : inactiveColor}
              size={size}
            />
          ),
          headerLeft: () => (
            <IconButton
              icon="menu"
              onPress={() => navigation.openDrawer()}
              iconColor={textColor}
              style={styles.headerButton}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  headerButton: {
    marginHorizontal: 4,
  },
  unreadBadge: {
    position: 'absolute',
    top: -6,
    right: -10,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  unreadBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
});
