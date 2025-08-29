import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';
import * as RNIap from 'react-native-iap';

type PlanKey = 'monthly' | 'annual';

export type IapProduct = RNIap.Product;

type UseIapOptions = {
  onPurchase?: (purchase: RNIap.Purchase) => Promise<void> | void;
};

export function useIAP(options?: UseIapOptions) {
  const [isReady, setIsReady] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [products, setProducts] = useState<IapProduct[]>([]);
  const [error, setError] = useState<string | null>(null);

  const purchaseUpdateSub = useRef<RNIap.PurchaseUpdatedListener | null>(null);
  const purchaseErrorSub = useRef<RNIap.PurchaseErrorListener | null>(null);

  const productIds = useMemo(() => {
    // Expect product IDs via env. These should be App Store Connect / Play Console IDs.
    const ids: string[] = [];
    if (Platform.OS === 'ios') {
      if (process.env.EXPO_PUBLIC_IOS_SUB_MONTHLY) ids.push(process.env.EXPO_PUBLIC_IOS_SUB_MONTHLY);
      if (process.env.EXPO_PUBLIC_IOS_SUB_ANNUAL) ids.push(process.env.EXPO_PUBLIC_IOS_SUB_ANNUAL);
    } else {
      if (process.env.EXPO_PUBLIC_ANDROID_SUB_MONTHLY) ids.push(process.env.EXPO_PUBLIC_ANDROID_SUB_MONTHLY);
      if (process.env.EXPO_PUBLIC_ANDROID_SUB_ANNUAL) ids.push(process.env.EXPO_PUBLIC_ANDROID_SUB_ANNUAL);
    }
    return ids.filter(Boolean);
  }, []);

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      try {
        setError(null);
        await RNIap.initConnection();
        if (!mounted) return;

        // On iOS/Android, subscriptions are returned via getSubscriptions
        if (productIds.length > 0) {
          const subs = await RNIap.getSubscriptions({ skus: productIds });
          if (!mounted) return;
          setProducts(subs);
        }

        // Listeners
        purchaseUpdateSub.current = RNIap.purchaseUpdatedListener(async (purchase) => {
          try {
            // Always try to finish the transaction ASAP
            try {
              await RNIap.finishTransaction({ purchase, isConsumable: false });
            } catch (finishErr) {
              // Non-fatal: still run onPurchase callback
              console.warn('finishTransaction error', finishErr);
            }

            if (options?.onPurchase) {
              await options.onPurchase(purchase);
            }
          } catch (e: any) {
            console.error('purchaseUpdatedListener error', e);
            setError(e?.message || 'Purchase handling failed');
          } finally {
            setIsProcessing(false);
          }
        });

        purchaseErrorSub.current = RNIap.purchaseErrorListener((e) => {
          console.warn('purchaseErrorListener', e);
          setError(e.message);
          setIsProcessing(false);
        });

        setIsReady(true);
      } catch (e: any) {
        console.error('IAP init error', e);
        setError(e?.message || 'IAP initialization failed');
      }
    };

    init();

    return () => {
      mounted = false;
      try {
        purchaseUpdateSub.current?.remove();
        purchaseErrorSub.current?.remove();
      } catch {}
      RNIap.endConnection().catch(() => {});
    };
  }, [options?.onPurchase, productIds.join('|')]);

  const getProductForPlan = useCallback(
    (plan: PlanKey) => {
      const id =
        Platform.select({
          ios: plan === 'monthly' ? process.env.EXPO_PUBLIC_IOS_SUB_MONTHLY : process.env.EXPO_PUBLIC_IOS_SUB_ANNUAL,
          android:
            plan === 'monthly' ? process.env.EXPO_PUBLIC_ANDROID_SUB_MONTHLY : process.env.EXPO_PUBLIC_ANDROID_SUB_ANNUAL,
        }) || '';
      return products.find((p) => p.productId === id);
    },
    [products]
  );

  const buy = useCallback(
    async (plan: PlanKey) => {
      setError(null);
      if (!isReady) {
        setError('Store not ready');
        return;
      }
      const product = getProductForPlan(plan);
      if (!product) {
        setError('Product not found');
        return;
      }

      try {
        setIsProcessing(true);
        await RNIap.requestSubscription({
          sku: product.productId,
          // Android-specific options can be added here if needed
        });
      } catch (e: any) {
        console.error('requestSubscription error', e);
        setError(e?.message || 'Subscription request failed');
        setIsProcessing(false);
      }
    },
    [getProductForPlan, isReady]
  );

  const restorePurchases = useCallback(async () => {
    setError(null);
    try {
      setIsProcessing(true);
      const history = await RNIap.getPurchaseHistory();
      // No automatic activation here; app should validate with backend.
      return history;
    } catch (e: any) {
      console.error('restorePurchases error', e);
      setError(e?.message || 'Restore failed');
      return [];
    } finally {
      setIsProcessing(false);
    }
  }, []);

  return {
    isReady,
    isProcessing,
    error,
    products,
    buy,
    restorePurchases,
  };
}

