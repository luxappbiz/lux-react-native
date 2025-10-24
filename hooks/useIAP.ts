import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import Purchases, { PurchasesPackage, PurchasesOffering, CustomerInfo as PurchasesCustomerInfo } from 'react-native-purchases';

type PlanKey = 'monthly' | 'annual';

type UseIapOptions = {
  onPurchase?: (customerInfo: PurchasesCustomerInfo) => Promise<void> | void;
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
      try {
        await Purchases.configure({
          apiKey: Platform.OS === 'ios' ? REVENUECAT_API_KEY_IOS : REVENUECAT_API_KEY_ANDROID,
        });
        setIsReady(true);

        const offeringsResult = await Purchases.getOfferings();
        setOfferings(offeringsResult.current ?? null);
      } catch (e: any) {
        setError(e?.message || 'RevenueCat initialization failed');
      }
    };
    init();
  }, []);

  const getPackageForPlan = useCallback(
    (plan: PlanKey): PurchasesPackage | undefined => {
      if (!offerings || !offerings.availablePackages) return undefined;
      const type = plan === 'monthly' ? 'MONTHLY' : 'ANNUAL';
      return offerings.availablePackages.find(pkg => pkg.packageType === type);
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
        const { customerInfo } = await Purchases.purchasePackage(pkg);
        console.log('Purchase successful:', customerInfo);
        if (options?.onPurchase) {
          await options.onPurchase(customerInfo);
        }
      } catch (e: any) {
        console.log('Purchase request failed');
        setError(e?.message || 'Purchase request failed');
      } finally {
        setIsProcessing(false);
      }
    };

  const restorePurchases = useCallback(async () => {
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
  }, []);

  return {
    isReady,
    isProcessing,
    error,
    offerings,
    buy,
    restorePurchases,
  };
}