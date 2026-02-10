
import React, { useCallback, useEffect, useState, useLayoutEffect, useContext, useRef } from 'react';
import { StyleSheet, ScrollView, Pressable, View, useColorScheme, Platform, Alert, Image, Dimensions } from 'react-native';
import { UserContext } from '../context/user-context';
import { RootStackParamList } from '@/constants/RootStackParamList';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import axios from 'axios';
import { Text, IconButton } from 'react-native-paper';
import ProfileProductCard from '@/components/ProfileProductCard';
import ConfirmModal from '@/components/ConfirmModal';
import { ThemeStyles } from '@/constants/Theme';
import { breakpoints } from '@/constants/Utilities';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

const USE_DUMMY_DATA = false;

const DUMMY_PRODUCTS: Product[] = [
  {
    id: 1,
    title: '2020 Lamborghini Aventador',
    price: '450000',
    sale_price: '',
    status: 'publish',
    stock_status: 'instock',
    gallery_image_urls: ['https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=800'],
  },
  {
    id: 2,
    title: 'Luxury Penthouse Suite',
    price: '2500000',
    sale_price: '',
    status: 'pending',
    stock_status: 'instock',
    gallery_image_urls: ['https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800'],
  },
  {
    id: 3,
    title: 'Rolex Submariner 2023',
    price: '12500',
    sale_price: '',
    status: 'publish',
    stock_status: 'outofstock',
    gallery_image_urls: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800'],
  },
  {
    id: 4,
    title: '2022 Ferrari 488 GTB',
    price: '320000',
    sale_price: '',
    status: 'publish',
    stock_status: 'instock',
    gallery_image_urls: ['https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=800'],
  },
  {
    id: 5,
    title: 'Beachfront Villa',
    price: '5800000',
    sale_price: '',
    status: 'pending',
    stock_status: 'instock',
    gallery_image_urls: ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800'],
  },
  {
    id: 6,
    title: 'Patek Philippe Nautilus',
    price: '85000',
    sale_price: '',
    status: 'publish',
    stock_status: 'outofstock',
    gallery_image_urls: ['https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800'],
  },
];

interface Product {
  id: number;
  title: string;
  title_formatted?: string;
  price: string;
  sale_price: string;
  status: string;
  stock_status: string;
  link?: string;
  gallery_image_urls: string[];
}

export default function ProfileTab({navigation}:any) {
  const theme = useColorScheme();
  const isDark = theme === 'dark';
  const insets = useSafeAreaInsets();
  const tabBarHeight = Platform.OS === 'ios' ? 88 : 64;
  const bottomPadding = tabBarHeight + insets.bottom + 20;
  const [loading, setLoading] = useState(true);
  const {user, userApplicationPassword} = useContext(UserContext);
  const [userProfile, setUserProfile] = useState<any>({});
  const [avatarURL, setAvatarURL] = useState<any>({});
  const [sellerName, setSellerName] = useState('');
  const [confirmModalShow, setConfirmModalShow] = useState(false);
  const [productIDToDelete, setProductIDToDelete] = useState(null);
  const [inReviewCount, setInReviewCount] = useState(0);
  const [soldCount, setSoldCount] = useState(0);
  const [listingStatus, setListingStatus] = useState('all');

  const textColor = isDark ? '#fff' : '#1a1a1a';
  const mutedText = isDark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.4)';
  const cardBg = isDark ? '#16161e' : '#fff';
  const pageBg = isDark ? '#0a0a0f' : '#f2f3f7';

  useEffect(() => {
    if (USE_DUMMY_DATA) {
      setTimeout(() => {
        setSellerName('John Smith');
        setAvatarURL('https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200');
        const dummyProfile = { products: DUMMY_PRODUCTS };
        setUserProfile(dummyProfile);
        let in_review_count = 0;
        let sold_count = 0;
        DUMMY_PRODUCTS.forEach((product: Product) => {
          if (product.status == 'pending') in_review_count++;
          if (product.stock_status == 'outofstock') sold_count++;
        });
        setInReviewCount(in_review_count);
        setSoldCount(sold_count);
        setLoading(false);
      }, 500);
    } else {
      loadUserData();
    }
    navigationOptions();
  }, []);

  useEffect(() => {
    if (!USE_DUMMY_DATA) {
      setSellerName(user?.display_name)
    }
  }, [user])

  async function loadUserData() {
    if (!user) return;
    const time = new Date().getTime();
    axios.get(process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/wp/v2/users/me?timestamp=' + time, {
      headers: {
        'Authorization': 'Basic ' + btoa(user.user_login + ":" + userApplicationPassword)
      },
    }).then((res) => {
      if (res.data) {
        setUserProfile(res.data);
        if (res.data.mpp_avatar && !res.data.mpp_avatar.error_data && res.data.mpp_avatar.full) {
          const avatarUrl = typeof res.data.mpp_avatar.full === 'string'
            ? res.data.mpp_avatar.full
            : (res.data.mpp_avatar.full?.url || res.data.mpp_avatar.full?.src || null);
          if (avatarUrl) setAvatarURL(avatarUrl);
        }
        if (res.data.products?.length > 0) {
          let in_review_count = 0;
          let sold_count = 0;
          res.data.products.forEach((product: Product) => {
            if (product.status == 'pending') in_review_count++;
            if (product.stock_status == 'outofstock') sold_count++;
          });
          setInReviewCount(in_review_count);
          setSoldCount(sold_count);
        }
      }
    }).catch(err => {
      console.error(err);
      Alert.alert('Error', 'Failed to fetch user data.');
    }).finally(() => {
      setLoading(false);
    });
  }

  const handleDeleteProduct = async (product_id: any) => {
    if (USE_DUMMY_DATA) {
      const updatedProducts = DUMMY_PRODUCTS.filter(p => p.id !== product_id);
      setUserProfile({ products: updatedProducts });
      let in_review_count = 0;
      let sold_count = 0;
      updatedProducts.forEach((product: Product) => {
        if (product.status == 'pending') in_review_count++;
        if (product.stock_status == 'outofstock') sold_count++;
      });
      setInReviewCount(in_review_count);
      setSoldCount(sold_count);
      return;
    }
    setLoading(true);
    axios.delete(process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/wc/v3/products/' + product_id, {
      headers: {
        'Authorization': 'Basic ' + btoa(user.user_login + ":" + userApplicationPassword)
      },
    }).then(() => {
      loadUserData();
    }).catch((err) => {
      console.error(err);
    });
  }

  function navigationOptions() {
    navigation.setOptions({
      title: 'Profile',
      headerStyle: {
        backgroundColor: pageBg,
        borderBottomWidth: 0,
        elevation: 0,
        shadowOpacity: 0,
      },
      headerShadowVisible: false,
      headerTitleStyle: {
        fontWeight: '700',
        fontSize: 20,
      },
      headerRight: () => (
        <IconButton
          icon={'pencil'}
          onPress={() => navigation.navigate('EditProfile')}
        />
      ),
    });
  }

  const totalProducts = userProfile?.products?.length || 0;
  const listedCount = totalProducts - inReviewCount;

  const statTabs = [
    { key: 'all', label: 'All', value: totalProducts, icon: 'grid-outline' },
    { key: 'review', label: 'Review', value: inReviewCount, icon: 'time-outline' },
    { key: 'sold', label: 'Sold', value: soldCount, icon: 'checkmark-done-outline' },
  ];

  return (
    <View style={[styles.screen, { backgroundColor: pageBg }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPadding }]}
        showsVerticalScrollIndicator={false}
      >
        {loading && <LoadingSpinner />}
        {(!loading && (user || USE_DUMMY_DATA)) && (
          <>
            <View style={[styles.profileCard, { backgroundColor: cardBg, ...cardShadow(isDark) }]}>
              <View style={styles.profileHeader}>
                {avatarURL && String(avatarURL).trim() !== '' ? (
                  <View style={[styles.avatarRing, { borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)' }]}>
                    <Image
                      style={styles.avatar}
                      source={{ uri: String(avatarURL) }}
                      resizeMode="cover"
                    />
                  </View>
                ) : (
                  <View style={[styles.avatarRing, styles.avatarPlaceholder, { borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)', backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)' }]}>
                    <Ionicons name="person" size={36} color={mutedText} />
                  </View>
                )}
                <View style={styles.profileInfo}>
                  <Text style={[styles.profileName, { color: textColor }]}>
                    {sellerName}
                  </Text>
                  <Text style={[styles.profileMeta, { color: mutedText }]}>
                    {totalProducts} {totalProducts === 1 ? 'listing' : 'listings'}
                  </Text>
                </View>
              </View>
              {totalProducts > 0 && (
                <View style={styles.statsRow}>
                  {statTabs.map((tab) => {
                    const isActive = listingStatus === tab.key;
                    return (
                      <Pressable
                        key={tab.key}
                        onPress={() => setListingStatus(tab.key)}
                        style={[
                          styles.statItem,
                          {
                            backgroundColor: isActive
                              ? (isDark ? '#fff' : '#1a1a1a')
                              : (isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)'),
                            borderColor: isActive
                              ? 'transparent'
                              : (isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)'),
                          }
                        ]}
                      >
                        <Text style={[
                          styles.statValue,
                          { color: isActive ? (isDark ? '#0a0a0f' : '#fff') : textColor }
                        ]}>
                          {tab.value}
                        </Text>
                        <Text style={[
                          styles.statLabel,
                          { color: isActive ? (isDark ? 'rgba(10,10,15,0.6)' : 'rgba(255,255,255,0.7)') : mutedText }
                        ]}>
                          {tab.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>
            {totalProducts === 0 && (
              <View style={[styles.emptyState, { backgroundColor: cardBg, ...cardShadow(isDark) }]}>
                <View style={[styles.emptyIcon, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)' }]}>
                  <Ionicons name="bag-outline" size={32} color={mutedText} />
                </View>
                <Text style={[styles.emptyTitle, { color: textColor }]}>No listings yet</Text>
                <Text style={[styles.emptySub, { color: mutedText }]}>Start selling by creating your first product</Text>
                <Pressable
                  onPress={() => navigation.navigate('CreateProductScreen')}
                  style={[styles.emptyButton, { backgroundColor: isDark ? '#fff' : '#1a1a1a' }]}
                >
                  <Ionicons name="add" size={18} color={isDark ? '#0a0a0f' : '#fff'} />
                  <Text style={[styles.emptyButtonText, { color: isDark ? '#0a0a0f' : '#fff' }]}>Create Listing</Text>
                </Pressable>
              </View>
            )}

            {userProfile?.products?.length > 0 && (
              <View style={styles.productsGrid}>
                {userProfile.products.map((product: Product, i: number) => {
                  if (
                    (listingStatus === 'sold' && product.stock_status !== 'outofstock') ||
                    (listingStatus === 'review' && product.status !== 'pending')
                  ) {
                    return null;
                  }
                  return (
                    <View
                      key={product.id || i}
                      style={[
                        styles.productCard,
                        { backgroundColor: cardBg, ...cardShadow(isDark) },
                        isDark && { borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' },
                      ]}
                    >
                      <ProfileProductCard product={product} />
                      <View style={styles.actionRow}>
                        <Pressable
                          onPress={() => navigation.navigate('SingleProductScreen', {id: parseInt(product.id as any)})}
                          style={[styles.actionBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)' }]}
                        >
                          <Ionicons name="eye-outline" size={16} color={isDark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.6)'} />
                        </Pressable>
                        <Pressable
                          onPress={() => navigation.navigate('EditProductScreen', {id: parseInt(product.id as any)})}
                          style={[styles.actionBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)' }]}
                        >
                          <Ionicons name="create-outline" size={16} color={isDark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.6)'} />
                        </Pressable>
                        <Pressable
                          onPress={() => {
                            setProductIDToDelete(parseInt(product.id as any));
                            setConfirmModalShow(true);
                          }}
                          style={[styles.actionBtn, { backgroundColor: isDark ? 'rgba(255,60,60,0.1)' : 'rgba(220,38,38,0.06)' }]}
                        >
                          <Ionicons name="trash-outline" size={16} color="#dc2626" />
                        </Pressable>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}

          </>
        )}
      </ScrollView>
      <ConfirmModal
        text="Are you sure you want to delete this product?"
        visible={confirmModalShow}
        onConfirm={async () => {
          setConfirmModalShow(false);
          await handleDeleteProduct(productIDToDelete);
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
  profileCard: {
    borderRadius: 20,
    padding: 20,
    gap: 20,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatarRing: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
  },
  avatarPlaceholder: {
    width: 76,
    height: 76,
    borderRadius: 38,
  },
  profileInfo: {
    flex: 1,
    gap: 4,
  },
  profileName: {
    fontSize: 22,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  profileMeta: {
    fontSize: 14,
    fontWeight: '500',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 2,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  emptyState: {
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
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
    lineHeight: 20,
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 4,
  },
  emptyButtonText: {
    fontSize: 15,
    fontWeight: '700',
  },
  productsGrid: {
    gap: 12,
  },
  productCard: {
    borderRadius: 18,
    overflow: 'hidden',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 14,
  },
  actionBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
  },
});
