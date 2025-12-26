import React, { useEffect, useState, useContext, useMemo } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  ScrollView,
  useColorScheme,
  Alert,
  Platform,
  Linking,
} from 'react-native';
import axios from 'axios';
import { UserContext } from '../context/user-context';
import { Card, Button, IconButton } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRoute, RouteProp, useFocusEffect, useNavigation } from '@react-navigation/native';
import { formatDate } from '@/constants/Utilities';
import { useIAP } from '@/hooks/useIAP';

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
  const route = useRoute<MembershipScreenRouteProp>();
  const navigation = useNavigation();
  const [membership, setMembership] = useState<Membership | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [error, setError] = useState('');
  const _userContext = useContext(UserContext) as UserContextType;
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'annual'>('annual');
  
  // IAP integration
  const { offerings, isReady: iapReady, isProcessing: iapProcessing, error: iapError, buy, restorePurchases, getCustomerInfo, hasActiveSubscription } = useIAP({
    onPurchase: async (purchase) => {
      // Confirm purchase with backend to activate membership
      try {
        if (!_userContext.user || !_userContext.userApplicationPassword) return;
        await axios.post(
          `${process.env.EXPO_PUBLIC_API_BASE_URL}/wp-json/lux/v1/iap/confirm`,
          {
            platform: Platform.OS,
            productId: purchase.productId,
            transactionReceipt: (purchase as any).transactionReceipt || (purchase as any).transactionReceiptIOS || (purchase as any).originalJson,
            // Useful identifiers for backend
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

        // After server confirms, refetch membership
        await fetchMembershipWithRetry();
        // Show success alert
        Alert.alert('🎉 Welcome to LUX Premium!', 'Your membership has been activated successfully.');
      } catch (e) {
        console.error('IAP confirm error', e);
        Alert.alert('Error', 'We could not activate your membership. Please try Restore Purchases or contact support.');
      }
    }
  });

  // Handle purchase success
  useEffect(() => {
    if (route.params?.purchaseSuccess) {
      console.log('Purchase successful! Order ID:', route.params.orderId);

      // Clear the error state
      setError('');

      // Show success message with delay to ensure screen is focused
      setTimeout(() => {
        Alert.alert(
          '🎉 Welcome to LUX Premium!',
          'Your membership has been activated successfully.',
          [
            {
              text: 'Great!',
              onPress: async () => {
                // Clear the params to prevent showing again
                navigation.setParams({ purchaseSuccess: undefined, orderId: undefined } as any);
              }
            }
          ]
        );
      }, 500);
    }
  }, [route.params?.purchaseSuccess]);

  // Refetch membership when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      console.log('MembershipScreen focused, checking membership...');

      if (_userContext.user) {
        // If coming from purchase, add a small delay for backend processing
        if (route.params?.purchaseSuccess) {
          setLoading(true);
          setTimeout(() => {
            fetchMembershipWithRetry();
          }, 1500);
        } else {
          fetchMembership();
        }
      }

      return () => {
        // Cleanup if needed
      };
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
    console.log('Fetching membership data...');
    setLoading(true);
    setError(''); // Clear any previous errors
    try {
      // Primary: check subscription via RevenueCat / Apple in-app method
      const { hasActive, info } = await hasActiveSubscription();
      if (hasActive) {
        // Build a lightweight membership object from local info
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
        // No active in-app subscription found. If you still want server-side verification
        // for cross-device account linking, uncomment the axios call below as a fallback.

        // const response = await axios.get(`${process.env.EXPO_PUBLIC_API_BASE_URL}/wp-json/lux/v1/users/${_userContext.user.ID}/membership`, {
        //   headers: { 'Authorization': 'Basic ' + btoa(_userContext.user.user_login + ":" + _userContext.userApplicationPassword) }
        // });
        // setMembership(response.data.membership);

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

  // Fetch with retry for purchase returns
  const fetchMembershipWithRetry = async (retries = 3, delay = 2000) => {
    if (!_userContext.user) {
      return;
    }

    console.log(`Fetching membership data with retry...`);

    for (let i = 0; i < retries; i++) {
      try {
        const { hasActive, info } = await hasActiveSubscription();
        console.log(`In-app subscription check (attempt ${i + 1}): hasActive=${hasActive}`);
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
          // wait and retry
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

  const initiateCheckout = () => {
    // New flow: use native IAP subscriptions
    if (!_userContext.user || !_userContext.userApplicationPassword) {
      Alert.alert('Error', 'Please log in to continue');
      return;
    }
    buy(selectedPlan).then(() => {
      console.log('Purchase successful');
    }).catch((errors) => {
      console.log(errors);
      console.error('Purchase failed:', error);
    });
  };

  // Compute products for monthly and annual packages separately so we can
  // render them as two selectable cards (one per row).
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

  const selectedStoreProduct = selectedPlan === 'monthly' ? monthlyProduct : annualProduct;

  const styles = StyleSheet.create({
    container: {
      padding: 20,
      flexGrow: 1,
      backgroundColor: theme === 'dark' ? '#000' : '#fff',
      justifyContent: 'center',
      alignItems: 'center',
    },
    title: {
      fontSize: 24,
      fontWeight: 'bold',
      marginBottom: 15,
      color: theme === 'dark' ? '#fff' : '#000',
      textAlign: 'center',
    },
    toggleContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 20,
    },
    toggleText: {
      color: theme === 'dark' ? '#fff' : '#000',
      fontSize: 16,
      marginHorizontal: 10,
    },
    card: {
      width: '100%',
      padding: 16,
      marginBottom: 20,
    },
    centered: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: theme === 'dark' ? '#000' : '#fff',
    },
    cardHeader: {
      alignItems: 'center',
      marginBottom: 10,
    },
    planTitle: {
      fontSize: 24,
      fontWeight: 'bold',
      textAlign: 'center',
      color: theme === 'dark' ? '#fff' : '#000',
      marginBottom: 10,
    },
    planPrice: {
      fontSize: 32,
      fontWeight: 'bold',
      textAlign: 'center',
      color: theme === 'dark' ? '#fff' : '#000',
    },
    planDescription: {
      textAlign: 'center',
      color: theme === 'dark' ? '#fff' : '#000',
      marginBottom: 10,
    },
    membershipInfo: {
      marginVertical: 5,
    },
    membershipText: {
      fontSize: 16,
      color: theme === 'dark' ? '#fff' : '#000',
    },
    membershipBadge: {
      backgroundColor: '#00c951',
      borderRadius: 16,
      paddingVertical: 4,
      paddingHorizontal: 8,
      textTransform: 'uppercase'
    },
    cardSelected: {
      borderWidth: 2,
      borderColor: theme === 'dark' ? '#F8BD2A' : '#F8BD2A',
      elevation: 4,
    },
    // Minimalist plan card styles
    planCard: {
      borderRadius: 12,
      marginBottom: 12,
      overflow: 'hidden',
    },
    planCardSelected: {
      backgroundColor: theme === 'dark' ? 'rgba(248,189,42,0.12)' : 'rgba(248,189,42,0.12)',
      borderWidth: 0,
    },
    planCardUnselected: {
      backgroundColor: theme === 'dark' ? '#0b0b0b' : '#ffffff',
      borderWidth: 1,
      borderColor: '#e6e6e6',
    },
    planCardContent: {
      paddingVertical: 10,
      paddingHorizontal: 12,
    },
    planRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    planTitleSmall: {
      fontSize: 16,
      fontWeight: '700',
      color: theme === 'dark' ? '#fff' : '#111',
    },
    planTitleSelected: {
      // color: '#000000ff',
      // elevation: 0,
      // shadowOpacity: 0,
    },
    planSubtitle: {
      fontSize: 13,
      color: '#666',
      marginTop: 2,
    },
    planSubtitleSelected: {
      // color: '#000000ff',
      // elevation: 0,
      // shadowOpacity: 0,
    },
    noticeContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      padding: 16,
      borderWidth: 2,
      borderColor: '#fb2c36',
      borderRadius: 8,
      marginBottom: 16,
    },
    noticeText: {
      fontSize: 16,
      fontWeight: '600',
      color: theme === 'dark' ? '#fff' : '#000',
      marginLeft: 8,
    },
    subtitle: {
      fontSize: 14,
      color: theme === 'dark' ? '#ddd' : '#444',
      textAlign: 'center',
      marginBottom: 12,
    },
    featureList: {
      width: '100%',
      marginBottom: 12,
      paddingHorizontal: 6,
    },
    featureItem: {
      fontSize: 16,
      color: theme === 'dark' ? '#fff' : '#000',
      marginBottom: 6,
    },
    infoText: {
      fontSize: 14,
      color: theme === 'dark' ? '#fff' : '#000',
      marginBottom: 4,
    },
    legalText: {
      fontSize: 12,
      color: theme === 'dark' ? '#aaa' : '#666',
      textAlign: 'center',
      marginTop: 6,
    },
    linkText: {
      color: '#007aff',
      textDecorationLine: 'underline',
    },
  });

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error || !membership) {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        {/* <View style={styles.noticeContainer}>
          <IconButton
            icon="lock"
            size={48}
            iconColor="#fb2c36"
            style={{ margin: 0 }}
          />
          <Text style={styles.noticeText}>
            Unlock premium features with a LUX Membership.
          </Text>
        </View> */}

        <Text style={styles.title}>Choose a membership</Text>

        <Text style={styles.subtitle}>Pick a plan that works for you. Prices shown below are billed through Apple and will appear on your Apple ID.</Text>

        <View style={styles.featureList}>
          <Text style={styles.featureItem}>• Unlimited messaging</Text>
          <Text style={styles.featureItem}>• Access to exclusive listings</Text>
          <Text style={styles.featureItem}>• Priority customer support</Text>
        </View>

        {/* Minimalist radio-style plan cards */}
        <View style={{ width: '100%' }}>
          <Card
            onPress={() => setSelectedPlan('annual')}
            style={[
              styles.planCard,
              selectedPlan === 'annual' ? styles.planCardSelected : styles.planCardUnselected,
            ]}
          >
            <Card.Content style={styles.planCardContent}>
              <View style={styles.planRow}>
                <View>
                  <Text style={[styles.planTitleSmall, selectedPlan === 'annual' && styles.planTitleSelected]}>Yearly</Text>
                  <Text style={[styles.planSubtitle, selectedPlan === 'annual' && styles.planSubtitleSelected]}>{annualProduct?.priceString ?? '$59.99 ($4.99/mo)'}</Text>
                </View>
                <View>
                  {selectedPlan === 'annual' ? (
                    <IconButton icon="check-circle" size={22} iconColor="#F8BD2A" />
                  ) : (
                    <IconButton icon="checkbox-blank-circle-outline" size={18} iconColor="#bdbdbd" />
                  )}
                </View>
              </View>
            </Card.Content>
          </Card>

          <Card
            onPress={() => setSelectedPlan('monthly')}
            style={[
              styles.planCard,
              selectedPlan === 'monthly' ? styles.planCardSelected : styles.planCardUnselected,
            ]}
          >
            <Card.Content style={styles.planCardContent}>
              <View style={styles.planRow}>
                <View>
                  <Text style={[styles.planTitleSmall, selectedPlan === 'monthly' && styles.planTitleSelected]}>Monthly</Text>
                  <Text style={[styles.planSubtitle, selectedPlan === 'monthly' && styles.planSubtitleSelected]}>{monthlyProduct?.priceString ?? '$12.99/mo'}</Text>
                </View>
                <View>
                  {selectedPlan === 'monthly' ? (
                    <IconButton icon="check-circle" size={22} iconColor="#F8BD2A" />
                  ) : (
                    <IconButton icon="checkbox-blank-circle-outline" size={18} iconColor="#bdbdbd" />
                  )}
                </View>
              </View>
            </Card.Content>
          </Card>

          <View style={{ width: '100%', marginTop: 8 }}>
            <Button
              mode="contained"
              contentStyle={{ paddingVertical: 10 }}
              style={{ borderRadius: 30 }}
              onPress={() => buy(selectedPlan)}
              loading={iapProcessing}
              disabled={iapProcessing || !iapReady}
            >
              {iapProcessing ? 'Processing...' : 'Subscribe'}
            </Button>

            <Button mode="text" onPress={async () => {
              try {
                const info = await restorePurchases();
                if (info) {
                  await axios.post(`${process.env.EXPO_PUBLIC_API_BASE_URL}/wp-json/lux/v1/iap/restore`, { info }, { headers: { 'Authorization': 'Basic ' + btoa((_userContext.user?.user_login || '') + ":" + (_userContext.userApplicationPassword || '')), 'Content-Type': 'application/json' } });
                  setMembership(null);
                  Alert.alert('Restored', 'Your purchases have been restored.');
                } else {
                  Alert.alert('No Purchases', 'No previous purchases found to restore.');
                }
              } catch (e) {
                Alert.alert('Restore Failed', 'Could not restore your purchases.');
              }
            }}>
              Restore purchases
            </Button>
            <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 8 }}>
              <Text style={styles.legalText} onPress={() => Linking.openURL('https://luxapp.biz/terms/')}>
                <Text style={styles.linkText}>Terms & Conditions</Text>
              </Text>
              <Text style={[styles.legalText, { marginHorizontal: 10 }]}>•</Text>
              <Text style={styles.legalText} onPress={() => Linking.openURL('https://luxapp.biz/privacy-policy/')}>
                <Text style={styles.linkText}>Privacy Policy</Text>
              </Text>
            </View>
          </View>
        </View>

        <View style={{marginTop: 16, alignItems: 'center'}}>
          {/* <Button mode="outlined" onPress={() => Linking.openSettings()}>Manage Subscriptions (Settings)</Button> */}
          <Text style={{fontSize: 13, color: '#888', textAlign: 'center', marginTop: 12}}>You can also manage subscriptions in your Apple ID settings. For help, contact support at <Text style={styles.linkText} onPress={() => Linking.openURL('mailto:support@luxapp.biz')}>support@luxapp.biz</Text>.</Text>
        </View>

      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={{ fontSize: 16, color: 'white' }}>Current Membership</Text>
      {membership && (
        <>
          <View style={styles.membershipInfo}>
            {/* <Text style={styles.membershipText}>{membership.product_name}</Text> */}
            <Text style={styles.title}>{membership.billing_period == 'month' ? 'Monthly Membership' : 'Annual Membership'}</Text>
          </View>
          <View style={styles.membershipInfo}>
            <Text style={styles.membershipBadge}>{membership.status}</Text>
          </View>
          <View style={styles.membershipInfo}>
            <Text style={styles.membershipText}>Renews for ${membership.total} on {formatDate(membership.next_payment)}</Text>
          </View>
          <View style={styles.membershipInfo}>
            {membership.billing_period === 'month' ? (
              <Button mode="outlined" onPress={() => Alert.alert('Upgrade', 'Upgrade to annual plan')}>
                Upgrade to Annual
              </Button>
            ) : (
              <Button mode="outlined" onPress={() => Alert.alert('Downgrade', 'Downgrade to monthly plan')}>
                Downgrade to Monthly
              </Button>
            )}
          </View>
          {/* 
          <View style={styles.membershipInfo}>
            <Text style={styles.membershipText}>Start Date: {formatDate(membership.start_date)}</Text>
          </View>
          <View style={styles.membershipInfo}>
            <Text style={styles.membershipText}>Next Payment: {formatDate(membership.next_payment)}</Text>
          </View>
          <View style={styles.membershipInfo}>
            <Text style={styles.membershipText}>Total: {membership.total} {membership.currency}</Text>
          </View>
          <View style={styles.membershipInfo}>
            <Text style={styles.membershipText}>End Date: {formatDate(membership.end_date)}</Text>
          </View> */}
        </>
      )}
    </ScrollView>
  );
};

export default MembershipScreen;
