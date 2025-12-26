import { StyleSheet, View, Text, Pressable, FlatList, Image, useColorScheme, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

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

interface SuggestedMembersProps {
  members: Member[];
  onMemberSelect: (member: Member) => void;
  loading?: boolean;
  selectedMemberIds?: (string | number)[];
}

export default function SuggestedMembers({ 
  members, 
  onMemberSelect, 
  loading = false,
  selectedMemberIds = []
}: SuggestedMembersProps) {
  const theme = useColorScheme();
  const filteredMembers = members.filter(member => !selectedMemberIds.includes(member.id) && !selectedMemberIds.includes(member.id.toString()));
  
  if (loading) {
    return (
      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: theme === 'dark' ? '#fff' : '#000' }]}>Suggested Members:</Text>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme === 'dark' ? '#fff' : '#000'} />
        </View>
      </View>
    );
  }
  
  if (filteredMembers.length === 0) {
    return (
      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: theme === 'dark' ? '#fff' : '#000' }]}>Suggested Members:</Text>
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, { color: theme === 'dark' ? '#888' : '#999' }]}>No members found</Text>
        </View>
      </View>
    );
  }
  
  const renderMember = ({ item }: { item: Member }) => (
    <Pressable
      style={[
        styles.memberItem,
        {
          backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
          borderColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'
        }
      ]}
      onPress={() => onMemberSelect(item)}
    >
      <View style={[
        styles.memberAvatar,
        { backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)' }
      ]}>
        {item.image_url ? (
          <Image source={{ uri: item.image_url }} style={styles.memberAvatarImage} />
        ) : (
          <Text style={[styles.memberAvatarText, { color: theme === 'dark' ? '#fff' : '#000' }]}>
            {item.name?.charAt(0) || item.user_nicename?.charAt(0) || '?'}
          </Text>
        )}
        {item.is_verified && (
          <View style={styles.verifiedBadge}>
            <Ionicons name="checkmark-circle" size={16} color="#00c951" />
          </View>
        )}
      </View>
      <View style={styles.memberInfo}>
        <Text style={[styles.memberName, { color: theme === 'dark' ? '#fff' : '#000' }]}>
          {item.name || item.user_nicename}
        </Text>
        <Text style={[styles.memberUsername, { color: theme === 'dark' ? '#888' : '#999' }]}>
          @{item.user_nicename}
        </Text>
        {item.occupation && (
          <Text style={[styles.memberOccupation, { color: theme === 'dark' ? '#999' : '#888' }]}>
            {item.occupation}
          </Text>
        )}
      </View>
    </Pressable>
  );
  
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionLabel, { color: theme === 'dark' ? '#fff' : '#000' }]}>Suggested Members:</Text>
      <FlatList
        data={filteredMembers}
        renderItem={renderMember}
        keyExtractor={(item) => item.id.toString()}
        style={styles.membersContainer}
        showsVerticalScrollIndicator={true}
        scrollEnabled={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  emptyContainer: {
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
  },
  membersContainer: {
    marginTop: 4,
  },
  memberItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
  },
  memberAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    position: 'relative',
  },
  memberAvatarImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  memberAvatarText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: 'white',
    borderRadius: 8,
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  memberUsername: {
    fontSize: 14,
  },
  memberOccupation: {
    fontSize: 12,
    marginTop: 2,
  },
});
