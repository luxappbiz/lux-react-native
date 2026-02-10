import React, { useContext } from 'react';
import { StyleSheet, Pressable, ScrollView, Text, View, useColorScheme, Dimensions, Platform } from 'react-native';
import { RefreshControl } from 'react-native-gesture-handler';
import ProductCardFavorite from '@/components/ProductCardFavorite';
import SkeletonLoader from '@/components/SkeletonLoader';
import { FavoriteContext } from '../context/favorite-context';
import { breakpoints } from '@/constants/Utilities';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

export default function FavoritesTab({ navigation }: any) {
  const theme = useColorScheme();
  const isDark = theme === 'dark';
  const insets = useSafeAreaInsets();
  const tabBarHeight = Platform.OS === 'ios' ? 88 : 64;
  const bottomPadding = tabBarHeight + insets.bottom + 20;
  const textColor = isDark ? '#fff' : '#000';
  const { loadingFavorite, favorites, refreshingFavorite, removeFavorite, onFavoriteRefresh } = useContext(FavoriteContext);

  return (
    <View style={[
      styles.container,
      { backgroundColor: isDark ? '#0a0a0f' : '#f0f2f5' }
    ]}>
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPadding }]}
        refreshControl={
          <RefreshControl
            refreshing={refreshingFavorite}
            onRefresh={onFavoriteRefresh}
            tintColor={textColor}
          />
        }
      >
        {loadingFavorite && (
          <View style={styles.loadingContainer}>
            {Array.from({ length: 3 }).map((_, index) => (
              <BlurView
                key={index}
                intensity={isDark ? 20 : 40}
                tint={isDark ? 'dark' : 'light'}
                style={[
                  styles.skeletonItem,
                  {
                    backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.7)',
                    borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)',
                  }
                ]}
              >
                <SkeletonLoader width="100%" height={180} style={{ borderRadius: 14 }} />
              </BlurView>
            ))}
          </View>
        )}

        {(!loadingFavorite && favorites.length === 0) && (
          <BlurView
            intensity={isDark ? 25 : 50}
            tint={isDark ? 'dark' : 'light'}
            style={[
              styles.glassEmptyState,
              {
                backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.7)',
                borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
              }
            ]}
          >
            <Ionicons
              name="star-outline"
              size={48}
              color={isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)'}
            />
            <Text style={[styles.emptyStateText, { color: textColor }]}>
              No favorites yet
            </Text>
            <Text style={[styles.emptyStateSubtext, { color: isDark ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.4)' }]}>
              Tap the star on products to save them here
            </Text>
          </BlurView>
        )}

        {(!loadingFavorite && favorites.length > 0) && (
          <View style={styles.productsList}>
            {Array.from(Object.entries(favorites)).map((entry) => {
              const [key, product]: any = entry;
              return (
                <View
                  key={key}
                  style={{
                    width: width >= breakpoints.md ? '33.33%' : '100%',
                    paddingHorizontal: width >= breakpoints.md ? 6 : 0,
                  }}
                >
                  <BlurView
                    intensity={isDark ? 15 : 30}
                    tint={isDark ? 'dark' : 'light'}
                    style={[
                      styles.glassProductItem,
                      {
                        backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.8)',
                        borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)',
                      }
                    ]}
                  >
                    <ProductCardFavorite product={product} />
                    <View style={styles.productButtons}>
                      <Pressable
                        onPress={() => navigation.navigate('SingleProductScreen', { id: parseInt(product.id) })}
                        style={[
                          styles.glassButton,
                          {
                            backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
                            borderColor: isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.1)',
                          }
                        ]}
                      >
                        <Ionicons name="eye-outline" size={18} color={textColor} />
                        <Text style={[styles.buttonText, { color: textColor }]}>View</Text>
                      </Pressable>
                      <Pressable
                        onPress={() => removeFavorite(product.id)}
                        style={[
                          styles.glassButton,
                          {
                            backgroundColor: isDark ? 'rgba(239,68,68,0.15)' : 'rgba(239,68,68,0.1)',
                            borderColor: isDark ? 'rgba(239,68,68,0.3)' : 'rgba(239,68,68,0.2)',
                          }
                        ]}
                      >
                        <Ionicons name="heart-dislike-outline" size={18} color="#ef4444" />
                        <Text style={[styles.buttonText, { color: '#ef4444' }]}>Remove</Text>
                      </Pressable>
                    </View>
                  </BlurView>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: 12,
  },
  loadingContainer: {
    gap: 12,
  },
  skeletonItem: {
    padding: 12,
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
  },
  glassEmptyState: {
    padding: 40,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 40,
    overflow: 'hidden',
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  productsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  glassProductItem: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 12,
  },
  productButtons: {
    flexDirection: 'row',
    padding: 12,
    gap: 8,
  },
  glassButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
