import React, { useCallback, useContext, useEffect, useState } from 'react';
import { StyleSheet, Pressable, ScrollView, View, useColorScheme, Dimensions } from 'react-native';
import { RefreshControl } from 'react-native-gesture-handler';
import { Button } from 'react-native-paper';
import ProductCardFavorite from '@/components/ProductCardFavorite';
import SkeletonLoader from '@/components/SkeletonLoader';
import { ProductCardStyles, ProductsListingStyles } from '@/constants/RootStyles';
import { FavoriteContext } from '../context/favorite-context';
import { breakpoints } from '@/constants/Utilities';
import ModernText from '@/components/ModernText';

const { width } = Dimensions.get('window');

export default function FavoritesTab({navigation}:any) {
  const theme = useColorScheme();
  const {loadingFavorite, favorites, refreshingFavorite, error, getFavorites, removeFavorite, onFavoriteRefresh} = useContext(FavoriteContext);
  return (
    <View 
      style={[
        styles.container,
        (theme == 'dark' ? { backgroundColor: '#000000' } : { backgroundColor: '#f2f2f2' }),
      ]}>
      <ScrollView
        style={[
          // (theme == 'dark' ? { backgroundColor: '#000000' } : { backgroundColor: '#f2f2f2' }),
          styles.scrollContainer,
        ]}
      >
        {loadingFavorite && (
          <View style={styles.productsList}>
            {Array.from({ length: 5 }).map((_, index) => (
              <SkeletonLoader key={index} width="100%" height={64} style={styles.skeletonLoaderItem} />
            ))}
          </View>
        )}
        {(!loadingFavorite && favorites.length == 0) && (
          <View style={styles.emptyContainer}>
            <ModernText variant="bodyLarge" color="onSurface">No favorites yet...</ModernText>
          </View>
        )}
        {(!loadingFavorite && favorites.length) && (
          <View style={styles.productsList}>
            {(Array.from(Object.entries(favorites)).map((entry) => {
              const [key, product]:any = entry;
              return (
                <View
                  style={{
                    width: (width >= breakpoints.md ? '33.33%' : '100%'),
                    paddingHorizontal: (width >= breakpoints.md ? 8 : 0),
                  }}
                >
                  <View key={key} style={[
                    styles.productItem,
                    {
                      backgroundColor: (theme == 'dark' ? '#000'  : '#fff'),
                      borderColor: (theme == 'dark' ? '#fff' : '#000'),
                    },
                  ]}>
                    <ProductCardFavorite product={product}/>
                    <View style={styles.productButtons}>
                      <Button onPress={() => {
                          navigation.navigate('SingleProductScreen', {
                            id: parseInt(product.id)
                          });
                        }}
                        icon="eye" mode="outlined"
                        style={{ backgroundColor: (theme == 'dark' ? '#000' : '#f2f2f2')}}
                      >
                        View
                      </Button>
                      <Button onPress={() => {
                          removeFavorite(product.id); 
                        }}
                        icon="close" mode="outlined"
                        style={{ backgroundColor: (theme == 'dark' ? '#000' : '#f2f2f2')}}
                      >
                        Remove Favorite
                      </Button>
                    </View>
                  </View>
                </View>
              );
            }))}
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContainer: {
    marginTop: 8,
    marginHorizontal: 8,
    paddingBottom: 96,
  },
  productsList: {
    flexDirection: 'row',
    rowGap: 16,
  },
  productItem: {
    ...ProductCardStyles.card,
    marginBottom: 16,
  },
  productButtons: {
    flexDirection: 'row',
    marginHorizontal: 8,
    marginBottom: 8,
    gap: 4, 
    justifyContent: 'center',
  },
  skeletonLoaderItem: {
    marginBottom: 16,
  },
});
