import React, { useEffect, useState, useContext, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  useColorScheme,
  Alert,
  Platform,
  Linking,
  Pressable,
  Dimensions,
} from 'react-native';
import axios from 'axios';
import { UserContext } from '../context/user-context';
import { Button, IconButton } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRoute, RouteProp, useFocusEffect, useNavigation } from '@react-navigation/native';
import { formatDate } from '@/constants/Utilities';
import { useIAP } from '@/hooks/useIAP';
import { Ionicons } from '@expo/vector-icons';
import LoadingSpinner from '@/components/LoadingSpinner';

interface User {
  ID: string;
  user_login: string;
  email?: string;
  display_name?: string;
}

interface UserContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  userToken: string | null;
  setUserToken: (token: string) => void;
  userApplicationPassword: string | null;
  setUserApplicationPassword: (password: string) => void;
  isUserLoading: boolean;
  resetState?: () => void;
}

interface Membership {
  product_name: string;
  billing_period: string;
  status: string;
  total: string;
  next_payment: string;
  start_date: string;
  end_date: string | null;
  currency: string;
}

type MembershipScreenRouteProp = RouteProp<{
  Membership: { purchaseSuccess?: boolean; orderId?: string };
}, 'Membership'>;

const MembershipScreen = () => {
  const theme = useColorScheme();
  const isDark = theme === 'dark';
  const route = useRoute<MembershipScreenRouteProp>();
  const navigation = useNavigation();
  const [membership, setMembership] = useState<Membership | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const _userContext = useContext(UserContext) as UserContextType;
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'annual'>('annual');

  const textColor = isDark ? '#fff' : '#1a1a1a';
  const mutedText = isDark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.4)';
  const cardBg = isDark ? '#16161e' : '#fff';
  const pageBg = isDark ? '#0a0a0f' : '#f2f3f7';

  const { offerings, isReady: iapReady, isProcessing: iapProcessing, error: iapError, buy, restorePurchases, getCustomerInfo, hasActiveSubscription } = useIAP({
    onPurchase: async (purchase) => {
      try {
        if (!_userContext.user || !_userContext.userApplicationPassword) return;
        await axios.post(
          `${process.env.EXPO_PUBLIC_API_BASE_URL}/wp-json/lux/v1/iap/confirm`,
          {
            platform: Platform.OS,
            productId: purchase.productId,
            transactionReceipt: (purchase as any).transactionReceipt || (purchase as any).transactionReceiptIOS || (purchase as any).originalJson,
            orderId: (purchase as any).orderId,
            purchaseToken: (purchase as any).purchaseToken,
            transactionId: (purchase as any).transactionId,
          },
          {
            headers: {
              'Authorization': 'Basic ' + btoa(_userContext.user.user_login + ":" + _userContext.userApplicationPassword),
              'Content-Type': 'application/json'
            }
          }
        );
        await fetchMembershipWithRetry();
        Alert.alert('Success', 'Your membership has been activated successfully.');
      } catch (e) {
        console.error('IAP confirm error', e);
        Alert.alert('Error', 'We could not activate your membership. Please try Restore Purchases or contact support.');
      }
    }
  });

  useEffect(() => {
    if (route.params?.purchaseSuccess) {
      setError('');
      setTimeout(() => {
        Alert.alert(
          'Success',
          'Your membership has been activated successfully.',
          [
            {
              text: 'Great!',
              onPress: async () => {
                navigation.setParams({ purchaseSuccess: undefined, orderId: undefined } as any);
              }
            }
          ]
        );
      }, 500);
    }
  }, [route.params?.purchaseSuccess]);

  useFocusEffect(
    React.useCallback(() => {
      if (_userContext.user) {
        if (route.params?.purchaseSuccess) {
          setLoading(true);
          setTimeout(() => {
            fetchMembershipWithRetry();
          }, 1500);
        } else {
          fetchMembership();
        }
      }
      return () => {};
    }, [_userContext.user, route.params?.purchaseSuccess])
  );

  useEffect(() => {
    if (!_userContext.user) {
      return;
    }
    fetchMembership();
  }, [_userContext.user]);

  const fetchMembership = async () => {
    if (!_userContext.user) {
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { hasActive, info } = await hasActiveSubscription();
      if (hasActive) {
        const activeEntitlements = info?.entitlements?.active || {};
        const entitlementKeys = Object.keys(activeEntitlements);
        const productId = (info?.activeSubscriptions && info.activeSubscriptions[0]) || entitlementKeys[0] || null;
        const expiration = entitlementKeys.length > 0 ? activeEntitlements[entitlementKeys[0]]?.expirationDate : info?.latestExpirationDate;
        const membershipLocal: Membership = {
          product_name: productId || 'subscription',
          billing_period: 'unknown',
          status: 'active',
          total: '0.00',
          next_payment: expiration || '',
          start_date: '',
          end_date: null,
          currency: 'USD',
        };
        setMembership(membershipLocal);
        await storeMembershipData(membershipLocal);
        setError('');
      } else {
        setMembership(null);
        setError('No active membership');
      }
    } catch (err) {
      console.error('Membership fetch error:', err);
      setError('Failed to load membership.');
    } finally {
      setLoading(false);
    }
  };

  const fetchMembershipWithRetry = async (retries = 3, delay = 2000) => {
    if (!_userContext.user) {
      return;
    }
    for (let i = 0; i < retries; i++) {
      try {
        const { hasActive, info } = await hasActiveSubscription();
        if (hasActive) {
          const activeEntitlements = info?.entitlements?.active || {};
          const entitlementKeys = Object.keys(activeEntitlements);
          const productId = (info?.activeSubscriptions && info.activeSubscriptions[0]) || entitlementKeys[0] || null;
          const expiration = entitlementKeys.length > 0 ? activeEntitlements[entitlementKeys[0]]?.expirationDate : info?.latestExpirationDate;
          const membershipLocal: Membership = {
            product_name: productId || 'subscription',
            billing_period: 'unknown',
            status: 'active',
            total: '0.00',
            next_payment: expiration || '',
            start_date: '',
            end_date: null,
            currency: 'USD',
          };
          setMembership(membershipLocal);
          await storeMembershipData(membershipLocal);
          setError('');
          setLoading(false);
          return;
        } else if (i < retries - 1) {
          await new Promise(resolve => setTimeout(resolve, delay));
        } else {
          setMembership(null);
          setError('No active membership');
          setLoading(false);
        }
      } catch (err) {
        console.error(`Membership fetch error (attempt ${i + 1}):`, err);
        if (i === retries - 1) {
          setError('Failed to load membership.');
          setLoading(false);
        } else {
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }
  };

  const storeMembershipData = async (membershipData: any) => {
    try {
      const dataToStore = {
        ...membershipData,
        lastCheckedAt: new Date().toISOString()
      };
      await AsyncStorage.setItem('lux_membership_data', JSON.stringify(dataToStore));
    } catch (error) {
      console.error('Error storing membership data:', error);
    }
  };

  const monthlyProduct = useMemo(() => {
    if (!offerings || !offerings.availablePackages) return undefined;
    const pkg = offerings.availablePackages.find((p: any) => p.packageType === 'MONTHLY');
    return pkg ? pkg.product : undefined;
  }, [offerings]);

  const annualProduct = useMemo(() => {
    if (!offerings || !offerings.availablePackages) return undefined;
    const pkg = offerings.availablePackages.find((p: any) => p.packageType === 'ANNUAL');
    return pkg ? pkg.product : undefined;
  }, [offerings]);

  if (loading) {
    return (
      <View style={[styles.screen, { backgroundColor: pageBg }]}>
        <LoadingSpinner />
      </View>
    );
  }

  if (error || !membership) {
    return (
      <View style={[styles.screen, { backgroundColor: pageBg }]}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.headerCard, { backgroundColor: cardBg, ...cardShadow(isDark) }]}>
            <View style={[styles.headerIcon, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)' }]}>
              <Ionicons name="diamond-outline" size={32} color={isDark ? '#fff' : '#1a1a1a'} />
            </View>
            <Text style={[styles.headerTitle, { color: textColor }]}>LUX Premium</Text>
            <Text style={[styles.headerSub, { color: mutedText }]}>
              Unlock exclusive features and elevate your experience
            </Text>
          </View>

          <View style={[styles.featuresCard, { backgroundColor: cardBg, ...cardShadow(isDark) }]}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>Premium Features</Text>
            <View style={styles.featuresList}>
              <View style={styles.featureItem}>
                <Ionicons name="checkmark-circle" size={20} color={isDark ? '#fff' : '#1a1a1a'} />
                <Text style={[styles.featureText, { color: textColor }]}>Unlimited messaging</Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons name="checkmark-circle" size={20} color={isDark ? '#fff' : '#1a1a1a'} />
                <Text style={[styles.featureText, { color: textColor }]}>Access to exclusive listings</Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons name="checkmark-circle" size={20} color={isDark ? '#fff' : '#1a1a1a'} />
                <Text style={[styles.featureText, { color: textColor }]}>Priority customer support</Text>
              </View>
            </View>
          </View>

          <View style={[styles.plansCard, { backgroundColor: cardBg, ...cardShadow(isDark) }]}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>Choose Your Plan</Text>
            <Text style={[styles.sectionSub, { color: mutedText }]}>
              Prices shown are billed through Apple and will appear on your Apple ID
            </Text>

            <Pressable
              onPress={() => setSelectedPlan('annual')}
              style={[
                styles.planCard,
                {
                  backgroundColor: selectedPlan === 'annual'
                    ? (isDark ? '#fff' : '#1a1a1a')
                    : (isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)'),
                  borderColor: selectedPlan === 'annual'
                    ? 'transparent'
                    : (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'),
                  ...cardShadow(isDark && selectedPlan === 'annual' ? false : isDark),
                }
              ]}
            >
              <View style={styles.planHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={[
                    styles.planTitle,
                    { color: selectedPlan === 'annual' ? (isDark ? '#0a0a0f' : '#fff') : textColor }
                  ]}>
                    Annual
                  </Text>
                  <Text style={[
                    styles.planPrice,
                    { color: selectedPlan === 'annual' ? (isDark ? 'rgba(10,10,15,0.6)' : 'rgba(255,255,255,0.7)') : mutedText }
                  ]}>
                    {annualProduct?.priceString ?? '$59.99'}
                  </Text>
                  <Text style={[
                    styles.planSubtitle,
                    { color: selectedPlan === 'annual' ? (isDark ? 'rgba(10,10,15,0.5)' : 'rgba(255,255,255,0.5)') : mutedText }
                  ]}>
                    Save 17% vs monthly
                  </Text>
                </View>
                <View style={[
                  styles.planCheck,
                  {
                    backgroundColor: selectedPlan === 'annual'
                      ? (isDark ? '#0a0a0f' : '#fff')
                      : (isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)'),
                  }
                ]}>
                  {selectedPlan === 'annual' && (
                    <Ionicons name="checkmark" size={16} color={isDark ? '#fff' : '#1a1a1a'} />
                  )}
                </View>
              </View>
            </Pressable>

            <Pressable
              onPress={() => setSelectedPlan('monthly')}
              style={[
                styles.planCard,
                {
                  backgroundColor: selectedPlan === 'monthly'
                    ? (isDark ? '#fff' : '#1a1a1a')
                    : (isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)'),
                  borderColor: selectedPlan === 'monthly'
                    ? 'transparent'
                    : (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'),
                  ...cardShadow(isDark && selectedPlan === 'monthly' ? false : isDark),
                }
              ]}
            >
              <View style={styles.planHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={[
                    styles.planTitle,
                    { color: selectedPlan === 'monthly' ? (isDark ? '#0a0a0f' : '#fff') : textColor }
                  ]}>
                    Monthly
                  </Text>
                  <Text style={[
                    styles.planPrice,
                    { color: selectedPlan === 'monthly' ? (isDark ? 'rgba(10,10,15,0.6)' : 'rgba(255,255,255,0.7)') : mutedText }
                  ]}>
                    {monthlyProduct?.priceString ?? '$12.99'}
                  </Text>
                  <Text style={[
                    styles.planSubtitle,
                    { color: selectedPlan === 'monthly' ? (isDark ? 'rgba(10,10,15,0.5)' : 'rgba(255,255,255,0.5)') : mutedText }
                  ]}>
                    Billed monthly
                  </Text>
                </View>
                <View style={[
                  styles.planCheck,
                  {
                    backgroundColor: selectedPlan === 'monthly'
                      ? (isDark ? '#0a0a0f' : '#fff')
                      : (isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)'),
                  }
                ]}>
                  {selectedPlan === 'monthly' && (
                    <Ionicons name="checkmark" size={16} color={isDark ? '#fff' : '#1a1a1a'} />
                  )}
                </View>
              </View>
            </Pressable>

            <Pressable
              onPress={() => buy(selectedPlan)}
              disabled={iapProcessing || !iapReady}
              style={[
                styles.subscribeButton,
                {
                  backgroundColor: isDark ? '#fff' : '#1a1a1a',
                  opacity: (iapProcessing || !iapReady) ? 0.6 : 1,
                }
              ]}
            >
              {iapProcessing ? (
                <Text style={[styles.subscribeButtonText, { color: isDark ? '#0a0a0f' : '#fff' }]}>
                  Processing...
                </Text>
              ) : (
                <>
                  <Ionicons name="lock-closed" size={18} color={isDark ? '#0a0a0f' : '#fff'} />
                  <Text style={[styles.subscribeButtonText, { color: isDark ? '#0a0a0f' : '#fff' }]}>
                    Subscribe Now
                  </Text>
                </>
              )}
            </Pressable>

            <Pressable
              onPress={async () => {
                try {
                  const info = await restorePurchases();
                  if (info) {
                    await axios.post(
                      `${process.env.EXPO_PUBLIC_API_BASE_URL}/wp-json/lux/v1/iap/restore`,
                      { info },
                      {
                        headers: {
                          'Authorization': 'Basic ' + btoa((_userContext.user?.user_login || '') + ":" + (_userContext.userApplicationPassword || '')),
                          'Content-Type': 'application/json'
                        }
                      }
                    );
                    setMembership(null);
                    Alert.alert('Restored', 'Your purchases have been restored.');
                  } else {
                    Alert.alert('No Purchases', 'No previous purchases found to restore.');
                  }
                } catch (e) {
                  Alert.alert('Restore Failed', 'Could not restore your purchases.');
                }
              }}
              style={styles.restoreButton}
            >
              <Text style={[styles.restoreButtonText, { color: mutedText }]}>Restore Purchases</Text>
            </Pressable>
          </View>

          <View style={[styles.footerCard, { backgroundColor: cardBg, ...cardShadow(isDark) }]}>
            <Text style={[styles.footerText, { color: mutedText }]}>
              You can manage subscriptions in your Apple ID settings. For help, contact{' '}
              <Text
                style={[styles.linkText, { color: isDark ? '#fff' : '#1a1a1a' }]}
                onPress={() => Linking.openURL('mailto:support@luxapp.biz')}
              >
                support@luxapp.biz
              </Text>
            </Text>
            <View style={styles.footerLinks}>
              <Pressable onPress={() => Linking.openURL('https://luxapp.biz/terms/')}>
                <Text style={[styles.linkText, { color: isDark ? '#fff' : '#1a1a1a' }]}>Terms & Conditions</Text>
              </Pressable>
              <Text style={[styles.footerSeparator, { color: mutedText }]}>•</Text>
              <Pressable onPress={() => Linking.openURL('https://luxapp.biz/privacy-policy/')}>
                <Text style={[styles.linkText, { color: isDark ? '#fff' : '#1a1a1a' }]}>Privacy Policy</Text>
              </Pressable>
            </View>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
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
        <View style={[styles.activeCard, { backgroundColor: cardBg, ...cardShadow(isDark) }]}>
          <View style={[styles.activeHeader, { backgroundColor: isDark ? 'rgba(0,255,0,0.1)' : 'rgba(0,200,0,0.08)' }]}>
            <Ionicons name="checkmark-circle" size={24} color="#00c951" />
            <Text style={[styles.activeTitle, { color: textColor }]}>Active Membership</Text>
          </View>

          <View style={styles.activeInfo}>
            <Text style={[styles.activePlan, { color: textColor }]}>
              {membership.billing_period === 'month' ? 'Monthly' : 'Annual'} Plan
            </Text>
            <View style={[styles.activeBadge, { backgroundColor: isDark ? 'rgba(0,255,0,0.15)' : 'rgba(0,200,0,0.1)' }]}>
              <Text style={[styles.activeBadgeText, { color: '#00c951' }]}>
                {membership.status.toUpperCase()}
              </Text>
            </View>
          </View>

          <View style={styles.activeDetails}>
            <View style={styles.activeDetailRow}>
              <Ionicons name="calendar-outline" size={18} color={mutedText} />
              <Text style={[styles.activeDetailText, { color: mutedText }]}>
                Renews on {formatDate(membership.next_payment)}
              </Text>
            </View>
            <View style={styles.activeDetailRow}>
              <Ionicons name="cash-outline" size={18} color={mutedText} />
              <Text style={[styles.activeDetailText, { color: mutedText }]}>
                ${membership.total} {membership.currency}
              </Text>
            </View>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
};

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
  headerCard: {
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },
  headerIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
  },
  headerSub: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
  featuresCard: {
    borderRadius: 18,
    padding: 20,
    gap: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  sectionSub: {
    fontSize: 13,
    fontWeight: '400',
    marginTop: -8,
    lineHeight: 18,
  },
  featuresList: {
    gap: 12,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  featureText: {
    fontSize: 15,
    fontWeight: '500',
    flex: 1,
  },
  plansCard: {
    borderRadius: 18,
    padding: 20,
    gap: 16,
  },
  planCard: {
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  planTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  planPrice: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 2,
  },
  planSubtitle: {
    fontSize: 13,
    fontWeight: '500',
  },
  planCheck: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subscribeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 4,
  },
  subscribeButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  restoreButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  restoreButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  footerCard: {
    borderRadius: 18,
    padding: 20,
    gap: 12,
  },
  footerText: {
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },
  footerLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginTop: 4,
  },
  footerSeparator: {
    fontSize: 14,
  },
  linkText: {
    fontSize: 13,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  activeCard: {
    borderRadius: 20,
    padding: 24,
    gap: 20,
  },
  activeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 12,
  },
  activeTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  activeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  activePlan: {
    fontSize: 22,
    fontWeight: '700',
  },
  activeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  activeBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  activeDetails: {
    gap: 10,
  },
  activeDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  activeDetailText: {
    fontSize: 14,
    fontWeight: '500',
  },
});

export default MembershipScreen;
