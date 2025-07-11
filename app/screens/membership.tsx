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
import { Card, Button } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';

const MembershipScreen = () => {
  const theme = useColorScheme();
  const [membership, setMembership] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [error, setError] = useState('');
  const _userContext = useContext(UserContext);
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'annual'>('annual');

  useEffect(() => {
    if (!_userContext.user) {
      return;
    }
    fetchMembership();
  }, [_userContext.user]); // Add dependency

  const fetchMembership = async () => {
    if (!_userContext.user) {
      return;
    }
    try {
      const response = await axios.get(
        `${process.env.EXPO_PUBLIC_API_BASE_URL}/wp-json/lux/v1/users/${_userContext.user.ID}/membership`,
        {
          headers: {
            'Authorization': 'Basic ' + btoa(_userContext.user.user_login + ":" + _userContext.userApplicationPassword)
          }
        }
      );
      setMembership(response.data.membership);

      // Store membership data with timestamp
      if (response.data.membership) {
        await storeMembershipData(response.data.membership);
      }
    } catch (err) {
      console.error('Membership fetch error:', err);
      setError('Failed to load membership.');
    } finally {
      setLoading(false);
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
        <Text style={styles.title}>Choose Membership</Text>
        <View style={styles.toggleContainer}>
          <Text style={styles.toggleText}>Monthly</Text>
          <Switch
            value={selectedPlan === 'annual'}
            onValueChange={(value) => setSelectedPlan(value ? 'annual' : 'monthly')}
            trackColor={{ false: '#767577', true: '#81b0ff' }}
            thumbColor={selectedPlan === 'annual' ? '#f5dd4b' : '#f4f3f4'}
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
      <Text style={styles.title}>Membership Details</Text>
      <View style={styles.membershipInfo}>
        <Text style={styles.membershipText}>Status: {membership.status}</Text>
      </View>
      <View style={styles.membershipInfo}>
        <Text style={styles.membershipText}>Start Date: {membership.start_date}</Text>
      </View>
      <View style={styles.membershipInfo}>
        <Text style={styles.membershipText}>Next Payment: {membership.next_payment}</Text>
      </View>
      <View style={styles.membershipInfo}>
        <Text style={styles.membershipText}>End Date: {membership.end_date}</Text>
      </View>
      <View style={styles.membershipInfo}>
        <Text style={styles.membershipText}>Total: {membership.total} {membership.currency}</Text>
      </View>
      <View style={styles.membershipInfo}>
        <Text style={styles.membershipText}>Product: {membership.product_name}</Text>
      </View>
      <View style={styles.membershipInfo}>
        <Text style={styles.membershipText}>Quantity: {membership.quantity}</Text>
      </View>
    </ScrollView>
  );
};

export default MembershipScreen;