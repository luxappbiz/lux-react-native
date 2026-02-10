import { StyleSheet, View, Text, Pressable, Image, useColorScheme, ActivityIndicator, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';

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
  const isDark = theme === 'dark';
  const filteredMembers = members.filter(member => {
    const memberId = member.id;
    const memberIdStr = String(memberId);
    return !selectedMemberIds.some(selectedId => String(selectedId) === memberIdStr || String(selectedId) === String(memberId));
  });

  const textColor = isDark ? '#fff' : '#1a1a1a';
  const mutedText = isDark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.4)';
  const cardBg = isDark ? '#16161e' : '#fff';

  if (loading) {
    return (
      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: textColor }]}>Suggested Members</Text>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={textColor} />
        </View>
      </View>
    );
  }

  if (filteredMembers.length === 0) {
    return (
      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: textColor }]}>Suggested Members</Text>
        <View style={[styles.emptyContainer, { backgroundColor: cardBg, ...cardShadow(isDark) }]}>
          <Ionicons name="people-outline" size={32} color={mutedText} />
          <Text style={[styles.emptyText, { color: mutedText }]}>No members found</Text>
        </View>
      </View>
    );
  }

  const renderMember = ({ item }: { item: Member }) => (
    <Pressable
      style={({ pressed }) => [
        styles.memberItem,
        {
          backgroundColor: cardBg,
          ...cardShadow(isDark),
          opacity: pressed ? 0.7 : 1,
        }
      ]}
      onPress={() => {
        if (item && item.id) {
          onMemberSelect(item);
        }
      }}
      android_ripple={{ color: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
    >
      <View style={[styles.memberAvatar, { borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)' }]}>
        {item.image_url ? (
          <Image source={{ uri: item.image_url }} style={styles.memberAvatarImage} />
        ) : (
          <View style={[styles.memberAvatarPlaceholder, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)' }]}>
            <Text style={[styles.memberAvatarText, { color: mutedText }]}>
              {item.name?.charAt(0) || item.user_nicename?.charAt(0) || '?'}
            </Text>
          </View>
        )}
        {Number(item.is_verified) === 1 && (
          <View style={styles.verifiedBadge}>
            <Ionicons name="checkmark-circle" size={14} color="#00c951" />
          </View>
        )}
      </View>
      <View style={styles.memberInfo}>
        <Text style={[styles.memberName, { color: textColor }]} numberOfLines={1}>
          {item.name || item.user_nicename}
        </Text>
        <Text style={[styles.memberUsername, { color: mutedText }]} numberOfLines={1}>
          @{item.user_nicename}
        </Text>
        {item.occupation && (
          <Text style={[styles.memberOccupation, { color: mutedText }]} numberOfLines={1}>
            {item.occupation}
          </Text>
        )}
      </View>
      <Ionicons name="chevron-forward" size={18} color={mutedText} />
    </Pressable>
  );

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionLabel, { color: textColor }]}>Suggested Members</Text>
      <View style={styles.membersContainer}>
        {filteredMembers.map((item) => (
          <View key={`member-${item.id}`} pointerEvents="box-none">
            {renderMember({ item })}
          </View>
        ))}
      </View>
    </View>
  );
}

function cardShadow(isDark: boolean) {
  return Platform.select({
    ios: {
      shadowColor: isDark ? '#000' : 'rgba(0,0,0,0.06)',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: isDark ? 0.2 : 1,
      shadowRadius: 8,
    },
    android: {
      elevation: isDark ? 0 : 2,
    },
  });
}

const styles = StyleSheet.create({
  section: {
    gap: 8,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '700',
    paddingHorizontal: 4,
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    gap: 8,
  },
  emptyText: {
    fontSize: 14,
    fontWeight: '500',
  },
  membersContainer: {
    gap: 8,
  },
  memberItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    padding: 14,
    marginBottom: 8,
    gap: 12,
  },
  memberAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  memberAvatarImage: {
    width: 52,
    height: 52,
    borderRadius: 26,
  },
  memberAvatarPlaceholder: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  memberAvatarText: {
    fontSize: 20,
    fontWeight: '700',
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: '#fff',
    borderRadius: 8,
  },
  memberInfo: {
    flex: 1,
    gap: 2,
  },
  memberName: {
    fontSize: 15,
    fontWeight: '600',
  },
  memberUsername: {
    fontSize: 13,
    fontWeight: '400',
  },
  memberOccupation: {
    fontSize: 12,
    fontWeight: '400',
    marginTop: 2,
  },
});
