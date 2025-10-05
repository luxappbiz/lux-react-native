import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';
import * as ExpoIAP from 'expo-iap';

type PlanKey = 'monthly' | 'annual';

export type IapProduct = ExpoIAP.Product;

type UseIapOptions = {
  onPurchase?: (purchase: ExpoIAP.Purchase) => Promise<void> | void;
};

export function useIAP(options?: UseIapOptions) {
  const [isReady, setIsReady] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [products, setProducts] = useState<IapProduct[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);

  const purchaseUpdateSub = useRef<any>(null);
  const purchaseErrorSub = useRef<any>(null);
  const initRef = useRef(false);
  const onPurchaseRef = useRef(options?.onPurchase);

  // Update the ref when options change
  useEffect(() => {
    onPurchaseRef.current = options?.onPurchase;
  }, [options?.onPurchase]);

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
    
    const filteredIds = ids.filter(Boolean);
    return filteredIds;
  }, []);

  useEffect(() => {
    let mounted = true;
    
    const init = async () => {
      // Prevent multiple initializations
      if (initRef.current) {
        console.log('IAP already initialized, skipping...');
        return;
      }
      
      try {
        initRef.current = true;
        setError(null);
        setIsLoadingProducts(true);
        
        console.log('Initializing expo-iap... (first time only)');
        console.log('Product IDs to fetch:', productIds);
        
        // Initialize expo-iap connection
        await ExpoIAP.initConnection();
        
        if (!mounted) return;

        // Only fetch products if we have product IDs
        if (productIds.length > 0) {
          console.log('Fetching products for IDs:', productIds);
          const fetchedProducts = await ExpoIAP.fetchProducts({ skus: productIds });
          console.log('Fetched products:', fetchedProducts);
          if (!mounted) return;
          if (fetchedProducts) {
            setProducts(fetchedProducts);
          }
        } else {
          console.warn('No product IDs found. Check environment variables.');
          setError('No product IDs configured. Please check environment variables.');
        }

        // Set up purchase listeners
        purchaseUpdateSub.current = ExpoIAP.purchaseUpdatedListener(async (purchase) => {
          try {
            console.log('Purchase received:', purchase);
            
            if (onPurchaseRef.current) {
              await onPurchaseRef.current(purchase);
            }
          } catch (e: any) {
            console.error('purchaseUpdatedListener error', e);
            setError(e?.message || 'Purchase handling failed');
          } finally {
            setIsProcessing(false);
          }
        });

        purchaseErrorSub.current = ExpoIAP.purchaseErrorListener((error) => {
          console.warn('purchaseErrorListener', error);
          setError(error.message);
          setIsProcessing(false);
        });

        setIsReady(true);
      } catch (e: any) {
        console.error('IAP init error', e);
        if (e.message?.includes('cancelled')) {
          // Don't show cancelled errors to user, just retry
          console.log('IAP init cancelled, will retry...');
          initRef.current = false;
          setTimeout(() => {
            if (mounted) {
              init();
            }
          }, 1000);
        } else {
          setError(e?.message || 'IAP initialization failed');
        }
      } finally {
        setIsLoadingProducts(false);
      }
    };

    init();

    return () => {
      mounted = false;
      try {
        purchaseUpdateSub.current?.remove();
        purchaseErrorSub.current?.remove();
      } catch {}
      // Only end connection when component truly unmounts
      ExpoIAP.endConnection().catch(() => {});
    };
  }, []); // Remove dependencies to prevent re-initialization

  const getProductForPlan = useCallback(
    (plan: PlanKey) => {
      const id =
        Platform.select({
          ios: plan === 'monthly' ? process.env.EXPO_PUBLIC_IOS_SUB_MONTHLY : process.env.EXPO_PUBLIC_IOS_SUB_ANNUAL,
          android:
            plan === 'monthly' ? process.env.EXPO_PUBLIC_ANDROID_SUB_MONTHLY : process.env.EXPO_PUBLIC_ANDROID_SUB_ANNUAL,
        }) || '';
      return products.find((p) => p.id === id);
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
        const result = await ExpoIAP.requestPurchase(product.id as any);
        console.log('Purchase result:', result);
      } catch (e: any) {
        console.error('requestPurchase error', e);
        setError(e?.message || 'Purchase request failed');
        setIsProcessing(false);
      }
    },
    [getProductForPlan, isReady]
  );

  const restorePurchases = useCallback(async () => {
    setError(null);
    try {
      setIsProcessing(true);
      const history = await ExpoIAP.getAvailablePurchases();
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
    isLoadingProducts,
    error,
    products,
    buy,
    restorePurchases,
  };
}

