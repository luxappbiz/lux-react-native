import React, { useEffect, useState, useContext } from 'react';
import { View, Text, ActivityIndicator, StyleSheet, ScrollView, Linking, useColorScheme, Switch } from 'react-native';
import axios from 'axios';
import { UserContext } from '../context/user-context';
import { Card, Button } from 'react-native-paper';

const MembershipScreen = () => {
  const theme = useColorScheme();
  const [membership, setMembership] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const _userContext = useContext(UserContext);
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'annual'>('annual');

  useEffect(() => {
    if (!_userContext.user) {
      return;
    }
    fetchMembership();
  }, []);

  const fetchMembership = async () => {
    if (!_userContext.user) {
      return;
    }
    try {
      const response = await axios.get(process.env.EXPO_PUBLIC_API_BASE_URL + `/wp-json/lux/v1/users/${_userContext.user.ID}/membership`, {
      headers: {
        'Authorization': 'Basic ' + btoa(_userContext?.user?.user_login + ":" + _userContext?.userApplicationPassword)
      }
    });
      setMembership(response.data.membership);
    } catch (err) {
      setError('Failed to load membership.');
    } finally {
      setLoading(false);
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
      justifyContent: 'space-between',
      marginBottom: 20,
    },
    toggleButton: {
      flex: 1,
      marginHorizontal: 5,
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
      rowGap: 10,
    },
    planTitle: {
      fontSize: 24,
      fontWeight: 'bold',
      textAlign: 'center',
      color: theme === 'dark' ? '#fff' : '#000',
    },
    planPrice: {
      fontSize: 32,
      fontWeight: 'bold',
      textAlign: 'center',
      marginTop: 4,
      color: theme === 'dark' ? '#fff' : '#000',
    },
    planDescription: {
      textAlign: 'center',
      color: theme === 'dark' ? '#fff' : '#000',
      marginBottom: 10,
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
          <Text>Monthly</Text>
          <Switch
            value={selectedPlan === 'annual'}
            onValueChange={(value) => setSelectedPlan(value ? 'annual' : 'monthly')}
          />
          <Text>Annual</Text>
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
              onPress={() =>
                Linking.openURL(
                  selectedPlan === 'monthly'
                    ? 'https://luxapp.biz/checkout?add-to-cart=482&variation_id=841'
                    : 'https://luxapp.biz/checkout/?add-to-cart=482&variation_id=842'
                )
              }
            >
              {selectedPlan === 'monthly' ? 'Choose Monthly' : 'Choose Annual'}
            </Button>
          </Card.Actions>
        </Card>
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Membership Details</Text>
      <Text>Status: {membership.status}</Text>
      <Text>Start Date: {membership.start_date}</Text>
      <Text>Next Payment: {membership.next_payment}</Text>
      <Text>End Date: {membership.end_date}</Text>
      <Text>Total: {membership.total} {membership.currency}</Text>
      <Text>Product: {membership.product_name}</Text>
      <Text>Quantity: {membership.quantity}</Text>
    </ScrollView>
  );
};

export default MembershipScreen;