import React, { useCallback, useEffect, useState, useLayoutEffect, useContext } from 'react';
import { RootStackParamList } from '@/constants/RootStackParamList';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import axios from 'axios';
import { StyleSheet, ScrollView, Pressable, View, Image, useColorScheme, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text, IconButton } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';

import ProfileProductCard from '@/components/ProfileProductCard';
import LoadingSpinner from '@/components/LoadingSpinner';
import { RefreshControl } from 'react-native-gesture-handler';
import { UserContext } from '../context/user-context';

type Props = NativeStackScreenProps<RootStackParamList, 'SellerProfileScreen'>;

export default function SellerProfileScreen({ route, navigation }: Props) {
  const theme = useColorScheme();
  const isDark = theme === 'dark';
  const insets = useSafeAreaInsets();
  const [user, setUser] = useState({}) as any;
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const _userContext = useContext(UserContext);

  const textColor = isDark ? '#fff' : '#1a1a1a';
  const mutedText = isDark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.4)';
  const cardBg = isDark ? '#16161e' : '#fff';
  const pageBg = isDark ? '#0a0a0f' : '#f2f3f7';

  useEffect(() => {
    getUser();
  }, [])

  useLayoutEffect(() => {
    navigation.setOptions({
      headerStyle: {
        backgroundColor: pageBg,
      },
      headerShadowVisible: false,
      headerTitleStyle: {
        fontWeight: '700',
        fontSize: 18,
      },
      headerRight: () => {
        return (
          <IconButton
            icon="message"
            iconColor={textColor}
            onPress={() => {
              navigation.navigate('NewConversationScreen' as any, { seller_user_id: parseInt(String(route.params.id)) });
            }}
          />
        );
      },
    });
  }, [navigation, pageBg, textColor]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    getUser();
  }, []);

  const getUser = () => {
    setLoading(true);
    axios.get(process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/wp/v2/users/' + route.params.id, {
      headers: {
        'Authorization': 'Basic ' + btoa((_userContext?.user as any)?.user_login + ":" + _userContext?.userApplicationPassword)
      },
    }).then((res) => {
      setUser(res.data);
      navigation.setOptions({ title: res.data.name || 'Seller Profile' });
    }).catch((err) => {
      console.log(err);
      alert('Error!! Please check your internet connection and try again.');
    })
      .finally(() => {
        setLoading(false);
        setRefreshing(false);
      });
  }

  const getAvatarUrl = () => {
    if (user?.mpp_avatar?.full) {
      const avatar = user.mpp_avatar.full;
      if (typeof avatar === 'string') return avatar;
      return avatar?.url || avatar?.src || '';
    }
    return '';
  };

  const avatarUrl = getAvatarUrl();

  return (
    <View style={[styles.container, { backgroundColor: pageBg }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 100 }]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {loading && (
          <View style={styles.loadingContainer}>
            <LoadingSpinner />
          </View>
        )}
        {!loading && (
          <>
            <View style={[styles.profileHeader, { backgroundColor: cardBg, ...cardShadow(isDark) }]}>
              <View style={styles.avatarContainer}>
                {avatarUrl ? (
                  <Image
                    source={{ uri: avatarUrl }}
                    style={[styles.avatar, { borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)' }]}
                  />
                ) : (
                  <View style={[styles.avatarPlaceholder, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)' }]}>
                    <Ionicons name="person" size={32} color={mutedText} />
                  </View>
                )}
              </View>
              <View style={styles.profileInfo}>
                <Text style={[styles.sellerName, { color: textColor }]} numberOfLines={1}>
                  {user.name || 'Seller'}
                </Text>
                {user.info?.email && (
                  <Text style={[styles.sellerEmail, { color: mutedText }]} numberOfLines={1}>
                    {user.info.email}
                  </Text>
                )}
              </View>
            </View>

            <View style={[styles.statsCard, { backgroundColor: cardBg, ...cardShadow(isDark) }]}>
              <View style={styles.statsRow}>
                <View style={[styles.statItem, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)' }]}>
                  <Text style={[styles.statValue, { color: textColor }]}>
                    {user.products?.length || 0}
                  </Text>
                  <Text style={[styles.statLabel, { color: mutedText }]}>Listed</Text>
                </View>
              </View>
            </View>

            {user.products && user.products.length > 0 ? (
              <View style={styles.productsSection}>
                <Text style={[styles.sectionTitle, { color: textColor }]}>Products</Text>
                {user.products.map((product: any, i: any) => {
                  return (
                    <Pressable
                      key={i}
                      style={styles.productItem}
                      onPress={() => {
                        navigation.navigate('SingleProductScreen', { id: parseInt(product.id) })
                      }}
                    >
                      <ProfileProductCard product={product} />
                    </Pressable>
                  );
                })}
              </View>
            ) : (
              <View style={[styles.emptyState, { backgroundColor: cardBg, ...cardShadow(isDark) }]}>
                <View style={[styles.emptyIcon, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)' }]}>
                  <Ionicons name="cube-outline" size={32} color={mutedText} />
                </View>
                <Text style={[styles.emptyTitle, { color: textColor }]}>No Products</Text>
                <Text style={[styles.emptySub, { color: mutedText }]}>
                  This seller hasn't listed any products yet
                </Text>
              </View>
            )}
          </>
        )}
      </ScrollView>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 12,
    gap: 12,
  },
  loadingContainer: {
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileHeader: {
    borderRadius: 18,
    padding: 20,
    alignItems: 'center',
    gap: 16,
  },
  avatarContainer: {
    marginBottom: 4,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 2,
  },
  avatarPlaceholder: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  profileInfo: {
    alignItems: 'center',
    gap: 4,
  },
  sellerName: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
  },
  sellerEmail: {
    fontSize: 14,
    fontWeight: '400',
    textAlign: 'center',
  },
  statsCard: {
    borderRadius: 18,
    padding: 16,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statItem: {
    flex: 1,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    gap: 6,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 13,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  productsSection: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    paddingHorizontal: 4,
    marginBottom: 4,
  },
  productItem: {
    marginBottom: 8,
  },
  emptyState: {
    borderRadius: 18,
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  emptySub: {
    fontSize: 14,
    textAlign: 'center',
  },
});
