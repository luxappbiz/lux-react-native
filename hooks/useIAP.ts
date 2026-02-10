import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import Purchases, { PurchasesPackage, PurchasesOffering, CustomerInfo as PurchasesCustomerInfo } from 'react-native-purchases';

type PlanKey = 'monthly' | 'annual';

type UseIapOptions = {
  // onPurchase receives a normalized purchase-like object to be compatible with previous expo-iap usage
  onPurchase?: (purchase: any) => Promise<void> | void;
};

export function useIAP(options?: UseIapOptions) {
  const [isReady, setIsReady] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [offerings, setOfferings] = useState<PurchasesOffering | null>(null);
  const [error, setError] = useState<string | null>(null);
  console.log(process.env.EXPO_PUBLIC_IAP_REVENUECAT)
  // RevenueCat API keys (replace with your own)
  const REVENUECAT_API_KEY_IOS = process.env.EXPO_PUBLIC_IAP_REVENUECAT || '';
  const REVENUECAT_API_KEY_ANDROID = process.env.EXPO_PUBLIC_IAP_REVENUECAT || '';

  useEffect(() => {
    const init = async () => {
      const apiKey = Platform.OS === 'ios' ? REVENUECAT_API_KEY_IOS : REVENUECAT_API_KEY_ANDROID;
      
      if (!apiKey || apiKey.trim() === '') {
        console.log('RevenueCat API key not configured. Skipping initialization.');
        return;
      }

      try {
        await Purchases.configure({
          apiKey: apiKey,
        });
        setIsReady(true);

        const offeringsResult = await Purchases.getOfferings();
        setOfferings(offeringsResult.current ?? null);
      } catch (e: any) {
        const errorMessage = e?.message || 'RevenueCat initialization failed';
        if (errorMessage.includes('Expo Go') || errorMessage.includes('Test Store')) {
          console.log('RevenueCat not available in Expo Go. This is expected.');
        } else {
          console.warn('RevenueCat initialization error:', errorMessage);
          setError(errorMessage);
        }
      }
    };
    init();
  }, []);

  const getPackageForPlan = useCallback(
    (plan: PlanKey): PurchasesPackage | undefined => {
      if (!offerings || !offerings.availablePackages) return undefined;
      const type = plan === 'monthly' ? 'MONTHLY' : 'ANNUAL';
  return offerings.availablePackages.find((pkg: any) => pkg.packageType === type);
    },
    [offerings]
  );

  const buy = async (plan: PlanKey) => {
      console.log('Buying plan:', plan);
      setError(null);
      if (!isReady) {
        console.log('Store not ready');
        setError('Store not ready');
        return;
      }
      const pkg = getPackageForPlan(plan);
      if (!pkg) {
        console.log('Package not found');
        setError('Package not found');
        return;
      }
      try {
        setIsProcessing(true);
        console.log('before purchhase');
        const result: any = await Purchases.purchasePackage(pkg);
        // result may contain customerInfo and other metadata
        const customerInfo = result?.customerInfo ?? result?.purchaserInfo ?? null;
        console.log('Purchase successful:', customerInfo || result);

        // Normalize a purchase object so older code that expects productId and receipt can work
        const normalized = {
          productId: pkg?.product?.productIdentifier || pkg?.product?.identifier || pkg?.product?.productId || pkg?.product?.id || pkg?.identifier || null,
          transactionReceipt: (customerInfo && (customerInfo?.latestReceipt || customerInfo?.originalReceipt)) || null,
          orderId: null,
          purchaseToken: null,
          transactionId: null,
          raw: result,
        };

        if (options?.onPurchase) {
          await options.onPurchase(normalized);
        }
      } catch (e: any) {
        console.log('Purchase request failed');
        setError(e?.message || 'Purchase request failed');
      } finally {
        setIsProcessing(false);
      }
    };

  const restorePurchases = useCallback(async () => {
    if (!isReady) {
      console.log('Store not ready');
      return null;
    }
    setError(null);
    try {
      setIsProcessing(true);
      const customerInfo = await Purchases.restorePurchases();
      return customerInfo;
    } catch (e: any) {
      setError(e?.message || 'Restore failed');
      return null;
    } finally {
      setIsProcessing(false);
    }
  }, [isReady]);

  const getCustomerInfo = useCallback(async () => {
    if (!isReady) {
      return null;
    }
    try {
      const info = await Purchases.getCustomerInfo();
      return info;
    } catch (e: any) {
      setError(e?.message || 'Failed to get customer info');
      return null;
    }
  }, [isReady]);

  const hasActiveSubscription = useCallback(async () => {
    if (!isReady) {
      return { hasActive: false, info: null };
    }
    try {
      const info: any = await Purchases.getCustomerInfo();
      // RevenueCat exposes active entitlements and activeSubscriptions
      const activeEntitlements = info?.entitlements?.active || {};
      const activeSubscriptions = info?.activeSubscriptions || [];
      const hasActive = (Object.keys(activeEntitlements).length > 0) || (Array.isArray(activeSubscriptions) && activeSubscriptions.length > 0);
      return { hasActive, info };
    } catch (e: any) {
      setError(e?.message || 'Failed to check subscription');
      return { hasActive: false, info: null };
    }
  }, [isReady]);

  return {
    isReady,
    isProcessing,
    error,
    offerings,
    buy,
    restorePurchases,
    getCustomerInfo,
    hasActiveSubscription,
  };
}