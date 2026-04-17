import React, { useContext } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { DrawerContentScrollView } from "@react-navigation/drawer";
import { Image, Linking, Pressable, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { UserContext } from "@/app/context/user-context";
import { useNavigation } from "expo-router";
import ModernText from "@/components/ModernText";
import ModernView from "@/components/ModernView";
import { useColorScheme } from "@/hooks/useColorScheme";
import { LIGHT_THEME, DARK_THEME } from "@/constants/Colors";

interface MenuItem {
  title: string;
  icon: string;
  onPress: () => void;
}

export default function SettingsDrawer({}: any) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = isDark ? DARK_THEME : LIGHT_THEME;
  const version = "0.2.5";
  const RootNavigation = useNavigation<any>();
  const { userToken, isUserLoading, setUser, setUserToken, setUserApplicationPassword } = useContext(UserContext);

  const menuItems: MenuItem[] = [
    { title: 'Create Product', icon: 'plus', onPress: () => RootNavigation.navigate("CreateProductScreen") },
    { title: 'Membership', icon: 'card-account-details', onPress: () => RootNavigation.navigate("MembershipScreen") },
    { title: 'Settings', icon: 'cog', onPress: () => RootNavigation.navigate("AccountSettingsScreen") },
    { title: 'Support', icon: 'help-circle', onPress: () => RootNavigation.navigate("SupportScreen") },
    { title: 'Terms of Use', icon: 'format-list-bulleted', onPress: () => Linking.openURL(`${process.env.EXPO_PUBLIC_API_BASE_URL}/terms/`).catch((err) => console.error("An error occurred", err)) },
    { title: 'Log Out', icon: 'logout', onPress: async () => {
      await AsyncStorage.clear();
      await (setUser as any)(null);
      await (setUserToken as any)(null);
      await (setUserApplicationPassword as any)(null);
    }},
  ];

  return (
    <DrawerContentScrollView style={{ flex: 1, height: "100%", backgroundColor: theme.surface }}>
      <ModernView
        variant="none"
        style={{ flex: 1, height: "100%", justifyContent: "space-between", alignItems: "stretch" }}
      >
        <View style={{ flexGrow: 1 }}>
          {menuItems.map((item, index) => (
            <Pressable
              key={index}
              onPress={item.onPress}
              style={({ pressed }) => ({
                paddingHorizontal: 12,
                paddingVertical: 16,
                opacity: pressed ? 0.7 : 1,
                borderBottomWidth: 1,
                borderBottomColor: theme.outlineVariant,
              })}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
                <MaterialCommunityIcons
                  name={item.icon as any}
                  size={24}
                  color={theme.onSurface}
                />
                <ModernText
                  variant="labelLarge"
                  weight="medium"
                  color="onSurface"
                >
                  {item.title}
                </ModernText>
              </View>
            </Pressable>
          ))}
        </View>

        <ModernView
          variant="none"
          style={{
            padding: 16,
            alignItems: "center",
            borderTopWidth: 1,
            borderTopColor: theme.outlineVariant,
          }}
        >
          <Image
            source={require("@/assets/images/lux-logo.png")}
            resizeMode='contain'
            style={{ width: "100%", height: 64, marginBottom: 12 }}
          />
          <ModernText
            variant="labelMedium"
            weight="regular"
            color="onSurface"
          >
            2024 © LUX App
          </ModernText>
          <ModernText
            variant="labelSmall"
            weight="regular"
            customColor={theme.onSurfaceVariant}
          >
            Version {version}
          </ModernText>
        </ModernView>
      </ModernView>
    </DrawerContentScrollView>
  );
}
