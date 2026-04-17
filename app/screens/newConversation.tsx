import React, { useState, useEffect, useContext } from 'react';
import { StyleSheet, View, Text, ScrollView, Alert, Pressable, useColorScheme, ActivityIndicator } import ModernText from '@/components/ModernText';
from 'react-native';
import axios from 'axios';
import { UserContext } from '../context/user-context';
import RecipientTagsInput from '@/components/messages/RecipientTagsInput';
import SuggestedMembers from '@/components/messages/SuggestedMembers';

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
  const { user, userToken, userApplicationPassword } = useContext(UserContext);
  const [loading, setLoading] = useState(false);
  const [recipients, setRecipients] = useState<Tag[]>([]);
  const [suggestedMembers, setSuggestedMembers] = useState<Member[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [clearInputTrigger, setClearInputTrigger] = useState(0);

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
    const isAlreadySelected = recipients.some(r => r.id === member.id.toString());
    if (isAlreadySelected) {
      Alert.alert('Already Selected', 'This member is already in your recipients list.');
      return;
    }
    const newTag: Tag = {
      id: member.id.toString(),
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
    <View style={[styles.container, { backgroundColor: theme === 'dark' ? '#000000' : '#f2f2f2' }]}>
      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme === 'dark' ? '#fff' : '#000'} />
        </View>
      )}
      {!loading && (
        <>
          <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
            <View style={styles.section}>
              <Text style={[styles.sectionLabel, { color: theme === 'dark' ? '#fff' : '#000' }]}>To:</Text>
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
          <View style={[styles.buttonContainer, { backgroundColor: theme === 'dark' ? '#1a1a1a' : '#fff' }]}>
            <Pressable
              style={[
                styles.createButton,
                recipients.length > 0
                  ? { backgroundColor: '#00c951' }
                  : styles.createButtonDisabled
              ]}
              onPress={handleCreateConversation}
              disabled={recipients.length === 0}
            >
              <Text style={styles.createButtonText}>Create Conversation</Text>
            </Pressable>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  section: {
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  createButton: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createButtonDisabled: {
    backgroundColor: '#333',
    opacity: 0.5,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
