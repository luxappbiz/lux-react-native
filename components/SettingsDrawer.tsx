import { useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DrawerContentScrollView } from '@react-navigation/drawer';
import { StyleSheet, View, useColorScheme, Image, Linking } from 'react-native';
import { List, Text } from 'react-native-paper';
import { UserContext } from '@/app/context/user-context';
import { useNavigation } from 'expo-router';

export default function SettingsDrawer({ }: any) {
  const theme = useColorScheme();
  const version = "0.2.3";
  const RootNavigation = useNavigation();
  const { userToken, isUserLoading, setUser, setUserToken, setUserApplicationPassword } = useContext(UserContext);

  return (
    <DrawerContentScrollView
      style={{ flex: 1, height: '100%', backgroundColor: (theme == 'dark' ? '#000000' : '#f2f2f2') }}
    >
      <View style={{ flex: 1, height: '100%', justifyContent: 'space-between', alignItems: 'stretch' }}>
        <List.Section style={styles.settingsDrawer}>
          <List.Item
            title="Create Product"
            style={styles.listItem}
            onPress={async () => {
              RootNavigation.navigate("CreateProductScreen")
            }}
            left={() => <List.Icon icon="plus" />}
          />
          {/*
            * Disable Chat Menu item for now
          <List.Item
            title="Chats"
            style={styles.listItem}
            onPress={ async () => {
              setDrawerOpen(false)
              RootNavigation.navigate("ChatsScreen")
            }}
            left={() => <List.Icon icon="chat-outline" />}
          />
          */}
          <List.Item
            title="Membership"
            style={styles.listItem}
            onPress={async () => {
              RootNavigation.navigate("MembershipScreen")
            }}
            left={() => <List.Icon icon="card-account-details" />}
          />
          <List.Item
            title="Settings"
            style={styles.listItem}
            onPress={async () => {
              // setDrawerOpen(false)
              RootNavigation.navigate("AccountSettingsScreen")
            }}
            left={() => <List.Icon icon="cog" />}
          />
          <List.Item
            title="Support"
            style={styles.listItem}
            onPress={async () => {
              // setDrawerOpen(false)
              RootNavigation.navigate("SupportScreen")
            }}
            left={() => <List.Icon icon="help-circle" />}
          />
          <List.Item
            title="Terms of Use"
            style={styles.listItem}
            onPress={async () => {
              Linking.openURL(`${process.env.EXPO_PUBLIC_API_BASE_URL}/terms/`).catch(err => console.error('An error occurred', err));
            }}
            left={() => <List.Icon icon="format-list-bulleted" />}
          />
          <List.Item
            title="Log Out"
            style={styles.listItem}
            onPress={async () => {
              await AsyncStorage.clear()
              // setDrawerOpen(false)
              await setUser(null);
              await setUserToken(null);
              await setUserApplicationPassword(null);
              // RootNavigation.navigate("Login")
            }}
            left={() => <List.Icon icon="logout" />}
          />
        </List.Section>
        <View style={styles.settingsDrawerFooter}>
          <Image
            source={require('@/assets/images/lux-logo.png')}
            resizeMode='contain'
            style={styles.logo}
          />
          <Text>2024 &copy; LUX App</Text>
          <Text>Version {version}</Text>
        </View>
      </View>
    </DrawerContentScrollView>
  );
}

const styles = StyleSheet.create({
  settingsDrawer: {
    flexGrow: 1,
    height: "100%",
  },
  listItem: {
    paddingLeft: 12,
  },
  settingsDrawerFooter: {
    padding: 8,
    alignItems: "center",
  },
  logo: {
    width: "100%",
    height: 64,
    alignSelf: 'center',
  },
});
