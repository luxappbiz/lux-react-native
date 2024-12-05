// ProductList.tsx
import React from 'react';
import { FlatList, StyleSheet, View, Text } from 'react-native';
import ProductCard from './ProductCard';

type Product = {
  id: number;
  name: string;
  price: number;
  image: string;
};

type ProductListProps = {
  products: Product[];
};

const ProductList: React.FC<ProductListProps> = ({ products }) => (
  <FlatList
    data={products}
    renderItem={({ item }) => <ProductCard product={item} />}
    keyExtractor={(item) => item.id.toString()}
    contentContainerStyle={styles.container}
    ListEmptyComponent={<Text style={styles.emptyText}>No products available</Text>}
  />
);

const styles = StyleSheet.create({
  container: {
    paddingTop: 0,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#888',
  },
});

export default ProductList;
