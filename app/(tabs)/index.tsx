import { Image, StyleSheet, Platform } from 'react-native';

import ParallaxScrollView from '@/components/ParallaxScrollView';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import ProductList from '@/components/ProductList';
import axios from 'axios';
import { useContext, useEffect } from 'react';
import { UserContext } from '../context/user-context';
import React from 'react';

export default function HomeScreen() {
  const { user, userToken, isUserLoading } = useContext(UserContext);

  const products = [
    { id: 1, name: 'Product 1', price: 29.99, image: 'https://via.placeholder.com/100' },
    { id: 2, name: 'Product 2', price: 19.99, image: 'https://via.placeholder.com/100' },
  ];

  useEffect(() => {
    if (!process.env.EXPO_PUBLIC_DISABLE_ONE_SIGNAL) {
      (async () => {
        console.log('async load')
        try {
          const OneSignalModule = await import('react-native-onesignal');
          const { OneSignal, LogLevel } = OneSignalModule;  
          const appId = process.env.EXPO_PUBLIC_ONE_SIGNAL_APP_ID?.toString() || '';
          OneSignal.Debug.setLogLevel(LogLevel.Verbose);
          OneSignal.initialize(appId);
      
          // Always set consent requirement BEFORE initialization if using GDPR mode
          OneSignal.setConsentRequired(true);
          OneSignal.setConsentGiven(true);
      
          // Request permission to show notifications
          const canRequest = await OneSignal.Notifications.canRequestPermission();
          if (canRequest) {
            const hasPermission = await OneSignal.Notifications.hasPermission();
            if (!hasPermission) {
              await OneSignal.Notifications.requestPermission(true);
            }
          }
      
          // Get OneSignal Player ID (onesignalId)
          const onesignalId = await OneSignal.User.getOnesignalId();
      
          // Set your app's external user ID (from your login/session user id)
          const externalUserId = user?.ID; // You should get this from your app’s user context/session
          await OneSignal.login(externalUserId);
      
          // Update your backend with both IDs
          updateUserOneSignalTokens(externalUserId, onesignalId);
      
          // Listen to changes (optional, but useful)
          OneSignal.User.addEventListener('change', (event) => {
            const extId = event.current.externalId;
            const osId = event.current.onesignalId;
            updateUserOneSignalTokens(extId, osId);
          });
        } catch (error) {
          console.log(error)
        }
      })();
    }
  }, []);

  const updateUserOneSignalTokens = (externalId: any, onesignalId:any)=> {
    if (!userToken || !user || !user.user_login) {
      return
    }
    let api_url = process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/app/v1/user/notification';
    axios.post(api_url, {
      externalId,
      onesignalId
    },{
      headers: {
        'Authorization': 'Basic ' + btoa(user?.user_login + ":" + userToken)
      }
    }).then((res) => {
      console.log('updateUserOneSignalTokens Response')
      console.log(res.data)
    }).catch((err) => {
      console.log('updateUserOneSignalTokens Error')
      console.log(err)
    })
  }

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#eee', dark: '#000' }}
      headerImage={
        <Image
          source={require('@/assets/images/lux-logo.png')}
          style={styles.reactLogo}
        />
      }>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">A membership marketplace that connects luxury buyers and sellers.</ThemedText>
      </ThemedView>
      <ThemedView style={styles.titleContainer}>
        <ProductList products={products}/>
      </ThemedView>
      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">Step 1: Try it</ThemedText>
        <ThemedText>
          Edit <ThemedText type="defaultSemiBold">app/(tabs)/index.tsx</ThemedText> to see changes.
          Press{' '}
          <ThemedText type="defaultSemiBold">
            {Platform.select({ ios: 'cmd + d', android: 'cmd + m' })}
          </ThemedText>{' '}
          to open developer tools.
        </ThemedText>
      </ThemedView>
      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">Step 2: Explore</ThemedText>
        <ThemedText>
          Tap the Explore tab to learn more about what's included in this starter app.
        </ThemedText>
      </ThemedView>
      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">Step 3: Get a fresh start</ThemedText>
        <ThemedText>
          When you're ready, run{' '}
          <ThemedText type="defaultSemiBold">npm run reset-project</ThemedText> to get a fresh{' '}
          <ThemedText type="defaultSemiBold">app</ThemedText> directory. This will move the current{' '}
          <ThemedText type="defaultSemiBold">app</ThemedText> to{' '}
          <ThemedText type="defaultSemiBold">app-example</ThemedText>.
        </ThemedText>
      </ThemedView>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepContainer: {
    gap: 8,
    marginBottom: 8,
  },
  reactLogo: {
    height: 178,
    width: 290,
    bottom: 0,
    left: 0,
    position: 'absolute',
    // backgroundImage: 'url(http://luxapp.biz/wp-content/uploads/2024/10/LUX.jpg)',
  },
});
