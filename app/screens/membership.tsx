import React, { useEffect, useState, useContext } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  ScrollView,
  Linking,
  useColorScheme,
  Switch,
  Alert
} from 'react-native';
import axios from 'axios';
import { UserContext } from '../context/user-context';
import { Card, Button, IconButton } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRoute, RouteProp, useFocusEffect, useNavigation } from '@react-navigation/native';
import { formatDate } from '@/constants/Utilities';

type MembershipScreenRouteProp = RouteProp<{
  Membership: { purchaseSuccess?: boolean; orderId?: string };
}, 'Membership'>;

const MembershipScreen = () => {
  const theme = useColorScheme();
  const route = useRoute<MembershipScreenRouteProp>();
  const navigation = useNavigation();
  const [membership, setMembership] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [error, setError] = useState('');
  const _userContext = useContext(UserContext);
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'annual'>('annual');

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
      const response = await axios.get(
        `${process.env.EXPO_PUBLIC_API_BASE_URL}/wp-json/lux/v1/users/${_userContext.user.ID}/membership`,
        {
          headers: {
            'Authorization': 'Basic ' + btoa(_userContext.user.user_login + ":" + _userContext.userApplicationPassword)
          }
        }
      );
      console.log('User', _userContext.user.ID)
      console.log('Membership response:', response.data);
      setMembership(response.data.membership);
      // Store membership data with timestamp
      if (response.data.membership) {
        await storeMembershipData(response.data.membership);
        // Clear error if membership found
        setError('');
      } else {
        // Set error to show purchase options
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
        const response = await axios.get(
          `${process.env.EXPO_PUBLIC_API_BASE_URL}/wp-json/lux/v1/users/${_userContext.user.ID}/membership`,
          {
            headers: {
              'Authorization': 'Basic ' + btoa(_userContext.user.user_login + ":" + _userContext.userApplicationPassword)
            }
          }
        );

        console.log(`Membership response (attempt ${i + 1}):`, response.data);

        if (response.data.membership) {
          setMembership(response.data.membership);
          await storeMembershipData(response.data.membership);
          setError('');
          setLoading(false);
          return; // Success, exit
        } else if (i < retries - 1) {
          // No membership yet, wait and try again
          console.log(`No membership found, retrying in ${delay}ms...`);
          await new Promise(resolve => setTimeout(resolve, delay));
        } else {
          // Final attempt, no membership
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

  const initiateCheckout = async () => {
    if (!_userContext.user || !_userContext.userApplicationPassword) {
      Alert.alert('Error', 'Please log in to continue');
      return;
    }
    setCheckoutLoading(true);
    try {
      console.log('Creating checkout session...');
      console.log('User:', _userContext.user.user_login);

      // Create checkout session
      const response = await axios.post(
        `${process.env.EXPO_PUBLIC_API_BASE_URL}/wp-json/lux/v1/create-checkout-session`,
        {
          plan_type: selectedPlan
        },
        {
          headers: {
            'Authorization': 'Basic ' + btoa(_userContext.user.user_login + ":" + _userContext.userApplicationPassword),
            'Content-Type': 'application/json'
          }
        }
      );
      console.log('Checkout response:', response.data);
      if (response.data.success && response.data.checkout_url) {
        // Open checkout URL in browser - this will auto-login and add to cart
        const supported = await Linking.canOpenURL(response.data.checkout_url);

        if (supported) {
          await Linking.openURL(response.data.checkout_url);
        } else {
          Alert.alert('Error', 'Cannot open checkout page');
        }
      } else {
        Alert.alert('Error', response.data.error || 'Failed to create checkout session');
      }
    } catch (error: any) {
      console.error('Checkout error:', error);
      console.error('Error response:', error.response?.data);

      if (error.response?.status === 401) {
        Alert.alert('Error', 'Authentication failed. Please log in again.');
      } else {
        Alert.alert('Error', 'Failed to initiate checkout. Please try again.');
      }
    } finally {
      setCheckoutLoading(false);
    }
  };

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
        <View style={styles.noticeContainer}>
          <IconButton
            icon="lock"
            size={48}
            iconColor="#fb2c36"
            style={{ margin: 0 }}
          />
          <Text style={styles.noticeText}>
            Buy membership to access Messages.
          </Text>
        </View>
        <Text style={styles.title}>Choose Membership</Text>
        <View style={styles.toggleContainer}>
          <Text style={styles.toggleText}>Monthly</Text>
          <Switch
            value={selectedPlan === 'annual'}
            onValueChange={(value) => setSelectedPlan(value ? 'annual' : 'monthly')}
            trackColor={{ false: '#fff', true: '#fff' }}
            thumbColor={selectedPlan === 'annual' ? '#00c951' : 'gray'}
          />
          <Text style={styles.toggleText}>Annual</Text>
        </View>
        <Card style={styles.card}>
          <Card.Content style={styles.cardHeader}>
            <Text style={styles.planTitle}>
              {selectedPlan === 'monthly' ? 'Monthly Membership' : 'Annual Membership'}
            </Text>
            <Text style={styles.planPrice}>
              {selectedPlan === 'monthly' ? '$99/mo' : '$999/yr'}
            </Text>
          </Card.Content>
          <Card.Content>
            <Text style={styles.planDescription}>
              {selectedPlan === 'monthly'
                ? 'Enjoy full access billed monthly.'
                : 'Get 2 months free with annual billing.'}
            </Text>
          </Card.Content>
          <Card.Actions style={{ justifyContent: 'center' }}>
            <Button
              mode="contained"
              onPress={initiateCheckout}
              loading={checkoutLoading}
              disabled={checkoutLoading}
            >
              {checkoutLoading
                ? 'Processing...'
                : selectedPlan === 'monthly' ? 'Choose Monthly' : 'Choose Annual'
              }
            </Button>
          </Card.Actions>
        </Card>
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