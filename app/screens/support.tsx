import React, { useContext, useEffect, useState } from 'react';
import { useColorScheme, ScrollView, StyleSheet, Text, View, Linking, Platform, Pressable } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Button } from 'react-native-paper';
import axios from 'axios';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/constants/RootStackParamList';
import { UserContext } from '../context/user-context';
import ConfirmModal from '@/components/ConfirmModal';
import { getCurrentDateTime } from '@/constants/Utilities';
import { Ionicons } from '@expo/vector-icons';
import LoadingSpinner from '@/components/LoadingSpinner';

type Props = NativeStackScreenProps<RootStackParamList, 'AccountSettingsScreen'>;

export default function SupportScreen({ route, navigation }: Props) {
  const theme = useColorScheme();
  const isDark = theme === 'dark';
  const [loading, setLoading] = useState(true);
  const { setUser, setUserToken, setUserApplicationPassword } = useContext(UserContext);
  const _userContext = useContext(UserContext);
  const [confirmModalShow, setConfirmModalShow] = useState(false);

  const textColor = isDark ? '#fff' : '#1a1a1a';
  const mutedText = isDark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.4)';
  const cardBg = isDark ? '#16161e' : '#fff';
  const pageBg = isDark ? '#0a0a0f' : '#f2f3f7';

  useEffect(() => {
    setLoading(false);
  }, []);

  const handleSupportButtonPress = () => {
    Linking.openURL(`${process.env.EXPO_PUBLIC_API_BASE_URL}/support`).catch(err => console.error('An error occurred', err));
  };

  const handleDeleteAccount = (user_id: any) => {
    setLoading(true);
    axios.post(process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/wp/v2/users/me', {
      'data_deletion_requested_at': getCurrentDateTime,
    },
      {
        headers: {
          'Authorization': 'Basic ' + btoa(_userContext?.user?.user_login + ":" + _userContext?.userApplicationPassword)
        },
      }).then(() => {
        AsyncStorage.clear()
        setUser(null);
        setUserToken(null);
        setUserApplicationPassword(null);
      }).catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }

  if (loading) {
    return (
      <View style={[styles.screen, { backgroundColor: pageBg }]}>
        <LoadingSpinner />
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: pageBg }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.section, { backgroundColor: cardBg, ...cardShadow(isDark) }]}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)' }]}>
              <Ionicons name="help-circle-outline" size={20} color={textColor} />
            </View>
            <Text style={[styles.sectionTitle, { color: textColor }]}>Contact Support</Text>
          </View>
          <Text style={[styles.sectionSub, { color: mutedText }]}>
            Are you experiencing issues with LUX mobile app? We would love to hear about your experience.
          </Text>
          <View style={styles.contactRow}>
            <Ionicons name="mail-outline" size={18} color={mutedText} />
            <Text style={[styles.contactText, { color: textColor }]}>luxappbiz@gmail.com</Text>
          </View>
          <Pressable
            onPress={handleSupportButtonPress}
            style={[styles.supportButton, { backgroundColor: isDark ? '#fff' : '#1a1a1a' }]}
          >
            <Ionicons name="globe-outline" size={18} color={isDark ? '#0a0a0f' : '#fff'} />
            <Text style={[styles.supportButtonText, { color: isDark ? '#0a0a0f' : '#fff' }]}>
              Visit Support Website
            </Text>
          </Pressable>
        </View>

        <View style={[styles.section, { backgroundColor: cardBg, ...cardShadow(isDark) }]}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: 'rgba(239,68,68,0.1)' }]}>
              <Ionicons name="trash-outline" size={20} color="#ef4444" />
            </View>
            <Text style={[styles.sectionTitle, { color: textColor }]}>Delete Account</Text>
          </View>
          <Text style={[styles.sectionSub, { color: mutedText }]}>
            By clicking 'Delete Account', I agree to delete my account and remove all my personal information and data on LUX mobile app. I understand my user login will no longer work after confirming 'Delete Account'.
          </Text>
          <Pressable
            onPress={() => setConfirmModalShow(true)}
            style={[styles.deleteButton, { backgroundColor: 'rgba(239,68,68,0.1)', borderColor: 'rgba(239,68,68,0.2)' }]}
          >
            <Ionicons name="trash-outline" size={18} color="#ef4444" />
            <Text style={[styles.deleteButtonText, { color: '#ef4444' }]}>
              Delete Account
            </Text>
          </Pressable>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      <ConfirmModal
        text="Are you sure you want to delete your account? This action cannot be undone."
        visible={confirmModalShow}
        onConfirm={() => {
          setConfirmModalShow(false);
          handleDeleteAccount(_userContext.user.ID);
        }}
        onCancel={() => {
          setConfirmModalShow(false);
        }}
      />
    </View>
  );
}

function cardShadow(isDark: boolean) {
  return Platform.select({
    ios: {
      shadowColor: isDark ? '#000' : 'rgba(0,0,0,0.06)',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: isDark ? 0.35 : 1,
      shadowRadius: 12,
    },
    android: {
      elevation: isDark ? 0 : 4,
    },
  });
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 12,
    gap: 12,
  },
  section: {
    borderRadius: 18,
    padding: 20,
    gap: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 4,
  },
  sectionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  sectionSub: {
    fontSize: 14,
    lineHeight: 20,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
  },
  contactText: {
    fontSize: 15,
    fontWeight: '500',
  },
  supportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 4,
  },
  supportButtonText: {
    fontSize: 15,
    fontWeight: '700',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 4,
  },
  deleteButtonText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
