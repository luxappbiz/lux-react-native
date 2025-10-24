import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';
import * as ExpoIAP from 'expo-iap';
import * as Application from 'expo-application';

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
          console.log('=== Fetching Products Debug ===');
          console.log('Platform:', Platform.OS);
          console.log('Product IDs to fetch:', productIds);
          console.log('Environment variables:');
          console.log('  iOS Monthly:', process.env.EXPO_PUBLIC_IOS_SUB_MONTHLY);
          console.log('  iOS Annual:', process.env.EXPO_PUBLIC_IOS_SUB_ANNUAL);
          console.log('  Android Monthly:', process.env.EXPO_PUBLIC_ANDROID_SUB_MONTHLY);
          console.log('  Android Annual:', process.env.EXPO_PUBLIC_ANDROID_SUB_ANNUAL);
          
          // Check device info
          console.log('=== Device & Environment Info ===');
          console.log('Platform:', Platform.OS);
          console.log('Is real device: YES (confirmed by user)');
          console.log('Expected bundle identifier: biz.luxapp');
          
          // Get actual bundle ID for comparison
          try {
            const actualBundleId = Application.applicationId;
            console.log('Actual bundle identifier:', actualBundleId);
            console.log('Bundle ID match:', actualBundleId === 'biz.luxapp' ? '✅ YES' : '❌ NO');
            
            if (actualBundleId !== 'biz.luxapp') {
              console.error('🚨 CRITICAL: Bundle ID mismatch detected!');
              console.error('   Expected: biz.luxapp');
              console.error('   Actual:  ', actualBundleId);
              console.error('   → This will prevent App Store from finding your products');
              console.error('   → Update app.json or App Store Connect to match');
            }
          } catch (e: any) {
            console.log('Could not get actual bundle ID:', e?.message || 'Unknown error');
          }
          
          try {
            const fetchedProducts = await ExpoIAP.fetchProducts({ skus: productIds });
            console.log('Raw fetchProducts response:', fetchedProducts);
            console.log('Number of products found:', fetchedProducts?.length || 0);
            
            if (fetchedProducts && fetchedProducts.length > 0) {
              console.log('✅ SUCCESS: Products found!');
              console.log('Products details:', fetchedProducts.map(p => ({
                id: p.id,
                title: p.title,
                price: p.price,
                type: p.type
              })));
            } else {
              console.error('❌ FAILED: No products returned from App Store');
              
              // Check if environment variables are actually loaded
              console.log('=== Environment Variable Debug ===');
              console.log('Raw env vars:');
              console.log('EXPO_PUBLIC_IOS_SUB_MONTHLY exists:', !!process.env.EXPO_PUBLIC_IOS_SUB_MONTHLY);
              console.log('EXPO_PUBLIC_IOS_SUB_ANNUAL exists:', !!process.env.EXPO_PUBLIC_IOS_SUB_ANNUAL);
              console.log('Values (if any):');
              console.log('Monthly ID:', process.env.EXPO_PUBLIC_IOS_SUB_MONTHLY || 'NOT SET');
              console.log('Annual ID:', process.env.EXPO_PUBLIC_IOS_SUB_ANNUAL || 'NOT SET');
              
              console.log('=== Most Likely Solutions ===');
              console.log('🔍 Check #1: App Store Connect Products');
              console.log('   1. Go to App Store Connect → Your App → Features → In-App Purchases');
              console.log('   2. Verify products exist with EXACT IDs:');
              console.log('      - monthly_subscription');
              console.log('      - annual_subscription');
              console.log('   3. Product status can be "Waiting for Review" for testing');
              console.log('');
              console.log('🔍 Check #2: Apple ID & Sandbox');
              console.log('   1. Go to iOS Settings → App Store');
              console.log('   2. Sign out of current Apple ID');
              console.log('   3. Launch your app and try to purchase');
              console.log('   4. Sign in with sandbox test account when prompted');
              console.log('');
              console.log('🔍 Check #3: Bundle ID in App Store Connect');
              console.log('   1. Go to App Store Connect → Your App → App Information');
              console.log('   2. Verify Bundle ID is exactly: biz.luxapp');
              console.log('   3. Must match exactly (case sensitive)');
              
              console.log('=== Troubleshooting Checklist ===');
              console.log('1. Bundle ID Check:');
              console.log('   - App Store Connect bundle ID must be: biz.luxapp');
              console.log('   - Check App Store Connect → App Information → Bundle ID');
              console.log('');
              console.log('2. Product ID Check:');
              console.log('   - App Store Connect products must have EXACT IDs:');
              console.log('   - monthly_subscription');
              console.log('   - annual_subscription');
              console.log('');
              console.log('3. Device Check:');
              console.log('   - Must use REAL iOS device (not simulator)');
              console.log('   - Simulator cannot fetch subscription products');
              console.log('');
              console.log('4. Store Environment:');
              console.log('   - Sign in with Apple ID in iOS Settings → App Store');
              console.log('   - Use sandbox test account for testing');
              console.log('   - Products status: "Waiting for Review" is OK for testing');
              console.log('');
              console.log('5. App Build:');
              console.log('   - Ensure app was built with expo-iap (not react-native-iap)');
              console.log('   - Run: npx expo prebuild --clean && rebuild app');
              console.log('=== End Troubleshooting ===');
            }
            
            if (!mounted) return;
            if (fetchedProducts) {
              setProducts(fetchedProducts);
            }
          } catch (fetchError: any) {
            console.error('❌ fetchProducts error:', fetchError);
            console.error('Error details:', {
              message: fetchError.message,
              code: fetchError.code,
              domain: fetchError.domain,
              userInfo: fetchError.userInfo
            });
            
            // Specific error handling
            if (fetchError.message?.includes('No SKUs')) {
              console.error('💡 SOLUTION: Product IDs not found in App Store Connect');
              console.error('   → Check that products exist with IDs: monthly_subscription, annual_subscription');
            } else if (fetchError.message?.includes('bundle')) {
              console.error('💡 SOLUTION: Bundle ID mismatch');
              console.error('   → App Store Connect bundle ID must match: biz.luxapp');
            } else if (fetchError.message?.includes('sandbox')) {
              console.error('💡 SOLUTION: Store environment issue');
              console.error('   → Sign in with sandbox test account in iOS Settings');
            }
            
            setError(`Failed to fetch products: ${fetchError.message}`);
          }
          console.log('=== End Fetching Products Debug ===');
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

