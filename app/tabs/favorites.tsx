import { useCallback, useContext, useEffect, useState } from 'react';
import { StyleSheet, Pressable, ScrollView, Text, View, useColorScheme } from 'react-native';
import { RefreshControl } from 'react-native-gesture-handler';
import { Button } from 'react-native-paper';

import ProductCardFavorite from '@/components/ProductCardFavorite';
import SkeletonLoader from '@/components/SkeletonLoader';
import { ProductCardStyles, ProductsListingStyles } from '@/constants/RootStyles';
import { FavoriteContext } from '../context/favorite-context';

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
          styles.productsList,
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
            <Text style={{ color: (theme == 'dark' ? '#ffffff' : '#000000') }}>No favorites yet...</Text>
          </View>
        )}
        {(!loadingFavorite && favorites) && Array.from(Object.entries(favorites)).map((entry) => {
          const [key, product]:any = entry;
          return (
            <View key={key} style={[
              styles.productItem,
              (theme == 'dark' ? { backgroundColor: '#000000' } : { backgroundColor: '#ffffff' }),
              (theme == 'dark' ? { borderColor: '#ffffff' } : { borderColor: '#000000' }),
            ]}>
              <ProductCardFavorite product={product}/>
              <View style={styles.productButtons}>
                <Button onPress={() => {
                    navigation.navigate('SingleProductScreen', {id: parseInt(product.id)});
                  }}
                  icon="eye" mode="outlined"
                  style={(theme == 'dark' ? { backgroundColor: '#000000' } : { backgroundColor: '#f2f2f2' })}
                >
                  View
                </Button>
                <Button onPress={() => {
                    removeFavorite(product.id); 
                  }}
                  icon="close" mode="outlined"
                  style={(theme == 'dark' ? { backgroundColor: '#000000' } : { backgroundColor: '#f2f2f2' })}
                >
                  Remove Favorite
                </Button>
              </View>
            </View>
          );
        })}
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
  productsList: {
    marginTop: 8,
    marginHorizontal: 8,
    paddingBottom: 96,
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
