import React from 'react';
import { formatCurrency } from '@/constants/Utilities';
import { useColorScheme, View, Text, Image, StyleSheet } from 'react-native';

export default function ProductCardFavorite({ product }: any) {
  const theme = useColorScheme();
  const isDark = theme === 'dark';
  const textColor = isDark ? '#fff' : '#000';

  const imageUrl = product.images?.[0] || product.gallery_image_urls?.[0];

  return (
    <View>
      {imageUrl ? (
        <Image style={styles.productImage} source={{ uri: imageUrl }} />
      ) : (
        <View style={[styles.productImage, styles.placeholderImage]}>
          <Text style={{ color: 'rgba(128,128,128,0.5)', fontSize: 12 }}>No Image</Text>
        </View>
      )}
      <View style={styles.cardBody}>
        <Text style={[styles.cardTitle, { color: textColor }]} numberOfLines={2}>
          {product.name}
        </Text>
        <Text style={[styles.price, { color: textColor }]}>
          {formatCurrency(product.price)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  productImage: {
    width: '100%',
    height: 180,
    backgroundColor: 'rgba(128,128,128,0.1)',
  },
  placeholderImage: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardBody: {
    padding: 14,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 6,
    lineHeight: 22,
  },
  price: {
    fontSize: 18,
    fontWeight: '700',
  },
});
