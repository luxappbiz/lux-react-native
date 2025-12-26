// hooks/useSubscriptionValidator.ts
import { useEffect, useState, useRef, useContext } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { UserContext } from '@/app/context/user-context';

interface SubscriptionData {
  subscription_id: string;
  status: string;
  start_date: string;
  next_payment?: string;
  end_date?: string;
  total: string;
  currency: string;
  product_name: string;
  billing_period: string;
  lastCheckedAt?: string;
}

export const useSubscriptionValidator = (checkInterval: number = 5 * 60 * 1000) => { // 5 minutes default
  const [isValid, setIsValid] = useState<boolean | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [subscriptionData, setSubscriptionData] = useState<SubscriptionData | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const _userContext = useContext(UserContext);
  const skipCheck = process.env.EXPO_PUBLIC_SKIP_SUBSCRIPTION_CHECK === 'true';

  const validateSubscription = async () => {
    // Skip validation if disabled via env
    if (skipCheck) {
      setIsValid(true);
      setIsChecking(false);
      return;
    }
    if (!_userContext.user || !_userContext.userApplicationPassword) {
      setIsValid(false);
      return;
    }

    setIsChecking(true);
    
    try {
      // Check cached data first
      const cachedData = await AsyncStorage.getItem('lux_membership_data');
      if (cachedData) {
        const parsed = JSON.parse(cachedData);
        const lastChecked = new Date(parsed.lastCheckedAt);
        const now = new Date();
        
        // If checked within last minute, use cached result
        if (now.getTime() - lastChecked.getTime() < 60000) {
          setIsValid(parsed.status === 'active' || parsed.status === 'pending-cancel');
          setSubscriptionData(parsed);
          setIsChecking(false);
          return;
        }
      }

      // Make API call to validate
      const response = await axios.get(
        `${process.env.EXPO_PUBLIC_API_BASE_URL}/wp-json/lux/v1/validate-subscription/${_userContext.user.ID}`,
        {
          headers: {
            'Authorization': 'Basic ' + btoa(_userContext.user.user_login + ":" + _userContext.userApplicationPassword)
          }
        }
      );

      console.log('Subscription validation response:', response.data);

      if (response.data.success) {
        const isActive = response.data.is_active;
        setIsValid(isActive);
        setSubscriptionData(response.data.subscription_data);
        
        // Store the result with timestamp
        if (response.data.subscription_data) {
          const dataToStore = {
            ...response.data.subscription_data,
            lastCheckedAt: new Date().toISOString()
          };
          await AsyncStorage.setItem('lux_membership_data', JSON.stringify(dataToStore));
        } else {
          // No subscription
          await AsyncStorage.removeItem('lux_membership_data');
        }
      }
    } catch (error) {
      console.error('Subscription validation error:', error);
      // On error, check cached data
      const cachedData = await AsyncStorage.getItem('lux_membership_data');
      if (cachedData) {
        const parsed = JSON.parse(cachedData);
        setIsValid(parsed.status === 'active' || parsed.status === 'pending-cancel');
        setSubscriptionData(parsed);
      } else {
        setIsValid(false);
      }
    } finally {
      setIsChecking(false);
    }
  };

  // Handle app state changes
  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        // Validate when app comes to foreground
        validateSubscription();
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    
    return () => {
      subscription.remove();
    };
  }, [_userContext.user]);

  // Set up interval checking
  useEffect(() => {
    if (!_userContext.user) {
      setIsValid(false);
      return;
    }

    // Initial check
    validateSubscription();

    // Set up interval
    intervalRef.current = setInterval(() => {
      console.log('Running periodic subscription validation...');
      validateSubscription();
    }, checkInterval);

    // Cleanup
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [_userContext.user, checkInterval]);

  return { 
    isValid, 
    isChecking, 
    subscriptionData,
    revalidate: validateSubscription 
  };
};