import React, { useState, useEffect, useContext, useLayoutEffect } from 'react';
import { StyleSheet, View, Text, ScrollView, Alert, Pressable, useColorScheme, Platform } from 'react-native';
import axios from 'axios';
import { UserContext } from '../context/user-context';
import RecipientTagsInput from '@/components/messages/RecipientTagsInput';
import SuggestedMembers from '@/components/messages/SuggestedMembers';
import { Ionicons } from '@expo/vector-icons';
import LoadingSpinner from '@/components/LoadingSpinner';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface Tag {
  id: string;
  label: string;
  value: string;
}

interface Member {
  id: number;
  name: string;
  user_nicename: string;
  image_url: string;
  occupation?: string;
  gender?: string;
  instagram?: string;
  is_verified?: string;
}

export default function NewConversationScreen({ route, navigation }: { route: any, navigation: any }) {
  const theme = useColorScheme();
  const isDark = theme === 'dark';
  const insets = useSafeAreaInsets();
  const { user, userToken, userApplicationPassword } = useContext(UserContext);
  const pageBg = isDark ? '#0a0a0f' : '#f2f3f7';
  const cardBg = isDark ? '#16161e' : '#fff';
  const textColor = isDark ? '#fff' : '#1a1a1a';
  const mutedText = isDark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.4)';
  const [loading, setLoading] = useState(false);
  const [recipients, setRecipients] = useState<Tag[]>([]);
  const [suggestedMembers, setSuggestedMembers] = useState<Member[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [clearInputTrigger, setClearInputTrigger] = useState(0);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerStyle: {
        backgroundColor: pageBg,
        borderBottomWidth: 0,
        elevation: 0,
        shadowOpacity: 0,
      },
      headerShadowVisible: false,
      headerTitleStyle: {
        fontWeight: '700',
        fontSize: 18,
      },
      headerTintColor: textColor,
    });
  }, [navigation, pageBg, textColor]);

  useEffect(() => {
    loadSuggestedMembers();
  }, []);

  useEffect(() => {
    if (searchQuery) {
      searchMembers(searchQuery);
    } else {
      loadSuggestedMembers();
    }
  }, [searchQuery]);

  const loadSuggestedMembers = async () => {
    if (!user?.ID) return;
    setLoadingSuggestions(true);
    try {
      const time = new Date().getTime();
      const api_url = `${process.env.EXPO_PUBLIC_API_BASE_URL}/wp-json/lux/v1/sellers?per_page=48&timestamp=${time}&exclude=${user.ID}`;
      const response = await axios.get(api_url, {
        headers: {
          'Authorization': 'Basic ' + btoa(user?.user_login + ':' + userApplicationPassword)
        }
      });
      if (response.data && response.data.sellers && Array.isArray(response.data.sellers)) {
        setSuggestedMembers(response.data.sellers.map((seller: any) => ({
          id: seller.ID || seller.id,
          name: seller.display_name || seller.name,
          user_nicename: seller.user_nicename || seller.user_login,
          image_url: seller.image_url || seller.avatar,
          occupation: seller.occupation,
          gender: seller.gender,
          instagram: seller.instagram,
          is_verified: seller.is_verified,
        })));
      }
    } catch (err) {
      console.error('Error loading suggested members:', err);
      Alert.alert('Error', 'Failed to load suggested members.');
    } finally {
      setLoadingSuggestions(false);
    }
  };

  const sortMembersByQuery = (members: Member[], query: string) => {
    const lowerQuery = query.toLowerCase();
    return members
      .slice()
      .sort((a, b) => {
        const nameA = a.name.toLowerCase();
        const nameB = b.name.toLowerCase();
        if (nameA.startsWith(lowerQuery) && !nameB.startsWith(lowerQuery)) return -1;
        if (!nameA.startsWith(lowerQuery) && nameB.startsWith(lowerQuery)) return 1;
        return nameA.localeCompare(nameB);
      });
  };

  const searchMembers = async (query: string) => {
    if (!user?.ID) return;
    setLoadingSuggestions(true);
    try {
      const time = new Date().getTime();
      const api_url = `${process.env.EXPO_PUBLIC_API_BASE_URL}/wp-json/lux/v1/sellers?timestamp=${time}&search=${encodeURIComponent(query)}&per_page=20&exclude=${user.ID}`;
      const response = await axios.get(api_url, {
        headers: {
          'Authorization': 'Basic ' + btoa(user?.user_login + ':' + userApplicationPassword)
        }
      });
      if (response.data && response.data.sellers && Array.isArray(response.data.sellers)) {
        const sellers = response.data.sellers.map((seller: any) => ({
          id: seller.ID || seller.id,
          name: seller.display_name || seller.name,
          user_nicename: seller.user_nicename || seller.user_login,
          image_url: seller.image_url || seller.avatar,
          occupation: seller.occupation,
          gender: seller.gender,
          instagram: seller.instagram,
          is_verified: seller.is_verified,
        }));
        const sortedMembers = sortMembersByQuery(sellers, query);
        setSuggestedMembers(sortedMembers);
      }
    } catch (err) {
      console.error('Error searching members:', err);
    } finally {
      setLoadingSuggestions(false);
    }
  };

  const handleMemberSelect = (member: Member) => {
    const memberIdStr = String(member.id);
    const isAlreadySelected = recipients.some(r => String(r.id) === memberIdStr);
    if (isAlreadySelected) {
      Alert.alert('Already Selected', 'This member is already in your recipients list.');
      return;
    }
    const newTag: Tag = {
      id: memberIdStr,
      label: member.name || member.user_nicename,
      value: member.user_nicename,
    };
    setRecipients([...recipients, newTag]);
    setClearInputTrigger(prev => prev + 1);
    setSearchQuery('');
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
  };

  const handleCreateConversation = async () => {
    if (recipients.length === 0) {
      Alert.alert('No Recipients', 'Please select at least one member to start a conversation.');
      return;
    }
    setLoading(true);
    try {
      const recipientIds = recipients.map(r => r.id).join(',');
      const conversationUserIds = `${user?.ID},${recipientIds}`;
      const api_url = `${process.env.EXPO_PUBLIC_API_BASE_URL}/wp-json/lux/v1/conversations`;
      const response = await axios.post(
        api_url,
        {
          owner_user_id: user?.ID,
          conversation_users: conversationUserIds,
        },
        {
          headers: {
            'Authorization': 'Basic ' + btoa(user?.user_login + ':' + userApplicationPassword)
          }
        }
      );
      if (response.data.conversation_id) {
        const conversationId = response.data.conversation_id;
        const conversation = response.data.conversation || {
          id: conversationId,
          name: recipients.length === 1
            ? recipients[0].label
            : recipients.map(r => r.label.split(' ')[0]).join(', '),
          conversation_user_ids: recipients.map(r => parseInt(r.id)),
        };
        navigation.navigate('ConversationScreen', {
          conversation_id: conversationId,
          name: conversation.name,
          conversation: conversation
        });
      } else {
        Alert.alert('Error', 'Failed to create conversation.');
      }
    } catch (err) {
      console.error('Error creating conversation:', err);
      Alert.alert('Error', 'Failed to create conversation. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: pageBg }]}>
      {loading && (
        <View style={styles.loadingContainer}>
          <LoadingSpinner />
        </View>
      )}
      {!loading && (
        <>
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 100 }]}
            showsVerticalScrollIndicator={false}
          >
            <View style={[styles.section, { backgroundColor: cardBg, ...cardShadow(isDark) }]}>
              <View style={styles.sectionHeader}>
                <View style={[styles.sectionIcon, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)' }]}>
                  <Ionicons name="person-add-outline" size={20} color={textColor} />
                </View>
                <Text style={[styles.sectionTitle, { color: textColor }]}>Recipients</Text>
              </View>
              <RecipientTagsInput
                tags={recipients}
                onTagsChange={setRecipients}
                onSearchChange={handleSearchChange}
                placeholder="Search members..."
                maxTags={10}
                clearInputTrigger={clearInputTrigger}
              />
            </View>
            <SuggestedMembers
              members={suggestedMembers}
              onMemberSelect={handleMemberSelect}
              loading={loadingSuggestions}
              selectedMemberIds={recipients.map(r => r.id)}
            />
          </ScrollView>
          <View style={[styles.buttonContainer, { backgroundColor: cardBg, borderTopColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)', paddingBottom: Math.max(insets.bottom, 12) }]}>
            <Pressable
              style={[
                styles.createButton,
                {
                  backgroundColor: recipients.length > 0
                    ? (isDark ? '#fff' : '#1a1a1a')
                    : (isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'),
                  opacity: recipients.length > 0 ? 1 : 0.5,
                }
              ]}
              onPress={handleCreateConversation}
              disabled={recipients.length === 0}
            >
              <Ionicons
                name="chatbubbles-outline"
                size={18}
                color={recipients.length > 0 ? (isDark ? '#0a0a0f' : '#fff') : mutedText}
              />
              <Text style={[
                styles.createButtonText,
                { color: recipients.length > 0 ? (isDark ? '#0a0a0f' : '#fff') : mutedText }
              ]}>
                Create Conversation
              </Text>
            </Pressable>
          </View>
        </>
      )}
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
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
    padding: 16,
    gap: 12,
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
    fontSize: 16,
    fontWeight: '700',
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 12,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 16,
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
});
