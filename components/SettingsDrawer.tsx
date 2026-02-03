import React, { useContext } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { DrawerContentScrollView } from "@react-navigation/drawer";
import { StyleSheet, View, useColorScheme, Image, Linking, Pressable } from "react-native";
import { List, Text } from "react-native-paper";
import { UserContext } from "@/app/context/user-context";
import { useNavigation } from "expo-router";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";

export default function SettingsDrawer({}: any) {
  const theme = useColorScheme();
  const isDark = theme === "dark";
  const textColor = isDark ? "#fff" : "#000";
  const version = "0.2.5";
  const RootNavigation = useNavigation();
  const { setUser, setUserToken, setUserApplicationPassword } = useContext(UserContext);

  const menuItems = [
    { title: "Create Product", icon: "add-circle-outline", screen: "CreateProductScreen" },
    { title: "Membership", icon: "card-outline", screen: "MembershipScreen" },
    { title: "Settings", icon: "settings-outline", screen: "AccountSettingsScreen" },
    { title: "Support", icon: "help-circle-outline", screen: "SupportScreen" },
  ];

  return (
    <DrawerContentScrollView
      style={[
        styles.container,
        { backgroundColor: isDark ? "#0a0a0f" : "#f0f2f5" }
      ]}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <Image
            source={require("@/assets/images/lux-logo.png")}
            resizeMode="contain"
            style={styles.logo}
          />
        </View>

        <View style={styles.menuSection}>
          {menuItems.map((item, index) => (
            <Pressable
              key={index}
              onPress={() => RootNavigation.navigate(item.screen as never)}
              style={[
                styles.glassMenuItem,
                {
                  backgroundColor: isDark ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.8)",
                  borderColor: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.06)",
                }
              ]}
            >
              <Ionicons
                name={item.icon as any}
                size={22}
                color={isDark ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.6)"}
              />
              <Text style={[styles.menuItemText, { color: textColor }]}>
                {item.title}
              </Text>
            </Pressable>
          ))}

          <Pressable
            onPress={() => {
              Linking.openURL(`${process.env.EXPO_PUBLIC_API_BASE_URL}/terms/`);
            }}
            style={[
              styles.glassMenuItem,
              {
                backgroundColor: isDark ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.8)",
                borderColor: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.06)",
              }
            ]}
          >
            <Ionicons
              name="document-text-outline"
              size={22}
              color={isDark ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.6)"}
            />
            <Text style={[styles.menuItemText, { color: textColor }]}>
              Terms of Use
            </Text>
          </Pressable>
        </View>

        <View style={styles.logoutSection}>
          <Pressable
            onPress={async () => {
              await AsyncStorage.clear();
              await setUser(null);
              await setUserToken(null);
              await setUserApplicationPassword(null);
            }}
            style={[
              styles.logoutButton,
              {
                backgroundColor: isDark ? "rgba(239,68,68,0.15)" : "rgba(239,68,68,0.1)",
                borderColor: isDark ? "rgba(239,68,68,0.3)" : "rgba(239,68,68,0.2)",
              }
            ]}
          >
            <Ionicons name="log-out-outline" size={22} color="#ef4444" />
            <Text style={[styles.menuItemText, { color: "#ef4444" }]}>
              Log Out
            </Text>
          </Pressable>
        </View>

        <BlurView
          intensity={isDark ? 20 : 40}
          tint={isDark ? "dark" : "light"}
          style={[
            styles.footer,
            {
              backgroundColor: isDark ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.6)",
              borderColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)",
            }
          ]}
        >
          <Text style={[styles.footerText, { color: isDark ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)" }]}>
            2024 © LUX App
          </Text>
          <Text style={[styles.footerVersion, { color: isDark ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.3)" }]}>
            Version {version}
          </Text>
        </BlurView>
      </View>
    </DrawerContentScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 12,
    paddingTop: 8,
  },
  header: {
    alignItems: "center",
    paddingVertical: 16,
    marginBottom: 8,
  },
  logo: {
    width: 120,
    height: 48,
  },
  menuSection: {
    gap: 8,
  },
  glassMenuItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  menuItemText: {
    fontSize: 15,
    fontWeight: "500",
  },
  logoutSection: {
    marginTop: 24,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  footer: {
    marginTop: 32,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    overflow: "hidden",
  },
  footerText: {
    fontSize: 12,
  },
  footerVersion: {
    fontSize: 11,
    marginTop: 2,
  },
});
