import React, { useCallback, useContext, useEffect, useState } from 'react';
import { StyleSheet, Pressable, ScrollView, View, useColorScheme, Dimensions } from 'react-native';
import { RefreshControl } from 'react-native-gesture-handler';
import ProductCardFavorite from '@/components/ProductCardFavorite';
import SkeletonLoader from '@/components/SkeletonLoader';
import { ProductCardStyles, ProductsListingStyles } from '@/constants/RootStyles';
import { FavoriteContext } from '../context/favorite-context';
import { breakpoints } from '@/constants/Utilities';
import ModernText from '@/components/ModernText';
import ModernView from '@/components/ModernView';
import ModernButton from '@/components/ModernButton';
import { LIGHT_THEME, DARK_THEME } from '@/constants/Colors';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

const { width } = Dimensions.get('window');

export default function FavoritesTab({navigation}:any) {
  const theme = useColorScheme();
  const colors = theme === 'dark' ? DARK_THEME : LIGHT_THEME;
  const {loadingFavorite, favorites, refreshingFavorite, error, getFavorites, removeFavorite, onFavoriteRefresh} = useContext(FavoriteContext);
  
  return (
    <ModernView 
      variant="background"
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <ScrollView
        style={styles.scrollContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshingFavorite}
            onRefresh={onFavoriteRefresh}
            tintColor={colors.primary}
          />
        }
      >
        {/* Loading State */}
        {loadingFavorite && (
          <ModernView variant="none" style={styles.skeleton}>
            {Array.from({ length: 5 }).map((_, index) => (
              <SkeletonLoader key={index} width="100%" height={64} style={styles.skeletonLoaderItem} />
            ))}
          </ModernView>
        )}

        {/* Empty State */}
        {(!loadingFavorite && favorites.length === 0) && (
          <ModernView variant="none" style={styles.emptyContainer}>
            <ModernText
              variant="headlineSmall"
              color="onSurface"
              weight="medium"
              align="center"
            >
              No Favorites Yet
            </ModernText>
            <ModernText
              variant="bodyMedium"
              color="onSurfaceVariant"
              align="center"
              style={{ marginTop: 8 }}
            >
              Start adding products to your favorites!
            </ModernText>
          </ModernView>
        )}

        {/* Favorites List */}
        {(!loadingFavorite && favorites.length > 0) && (
          <View style={styles.productsList}>
            {(Array.from(Object.entries(favorites)).map((entry, index) => {
              const [key, product]:any = entry;
              return (
                <View
                  key={key}
                  style={{
                    width: (width >= breakpoints.md ? '33.33%' : '100%'),
                    paddingHorizontal: (width >= breakpoints.md ? 8 : 0),
                  }}
                >
                  <ModernView
                    variant="card"
                    style={[styles.productItem]}
                    rounded="md"
                    shadow
                  >
                    <ProductCardFavorite product={product}/>
                    <View style={styles.productButtons}>
                      <ModernButton
                        label="View"
                        onPress={() => {
                          navigation.navigate('SingleProductScreen', {
                            id: parseInt(product.id)
                          });
                        }}
                        size="small"
                        variant="secondary"
                        style={{ flex: 1 }}
                      />
                      <ModernButton
                        label="Remove"
                        onPress={() => {
                          removeFavorite(product.id); 
                        }}
                        size="small"
                        variant="error"
                        style={{ flex: 1 }}
                      />
                    </View>
                  </ModernView>
                </View>
              );
            }))}
          </View>
        )}

        <View style={{ height: 96 }} />
      </ScrollView>
    </ModernView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 400,
    paddingHorizontal: 24,
  },
  scrollContainer: {
    marginTop: 8,
    marginHorizontal: 8,
    paddingBottom: 96,
  },
  skeleton: {
    paddingHorizontal: 8,
  },
  productsList: {
    flexDirection: 'row',
    rowGap: 16,
    flexWrap: 'wrap',
  },
  productItem: {
    marginBottom: 16,
    overflow: 'hidden',
  },
  productButtons: {
    flexDirection: 'row',
    marginHorizontal: 4,
    marginBottom: 8,
    gap: 4, 
    justifyContent: 'center',
  },
  actionButton: {
    flex: 1,
  },
  skeletonLoaderItem: {
    marginBottom: 16,
  },
});
