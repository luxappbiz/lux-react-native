import React from 'react';
import { Image, View } from 'react-native';
import { formatCurrency } from '@/constants/Utilities';
import ModernText from './ModernText';
import ModernView from './ModernView';
import { useColorScheme } from '@/hooks/useColorScheme';

export default function ProductCardFavorite({ product }: any) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const productPrice = formatCurrency(product.price);

  return (
    <ModernView
      variant="card"
      rounded="md"
      shadow
      style={{
        width: '100%',
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: isDark ? 'rgb(83, 67, 65)' : 'rgb(216, 194, 190)',
      }}
      accessible={true}
      accessibilityLabel={`${product.name}, ${productPrice}`}
      accessibilityHint="Favorite product"
      accessibilityRole="button"
    >
      {product.images && product?.images.length ? (
        <Image
          style={{ width: '100%', height: 192, borderTopLeftRadius: 8, borderTopRightRadius: 8 }}
          source={{ uri: product?.images[0] }}
          accessibilityLabel={`Product image for ${product.name}`}
        />
      ) : product.gallery_image_urls && product?.gallery_image_urls.length ? (
        <Image
          style={{ width: '100%', height: 192, borderTopLeftRadius: 8, borderTopRightRadius: 8 }}
          source={{ uri: product?.gallery_image_urls[0] }}
          accessibilityLabel={`Product image for ${product.name}`}
        />
      ) : null}

      <View style={{ padding: 16 }}>
        <ModernText
          variant="titleSmall"
          weight="semibold"
          style={{ marginBottom: 8 }}
          accessibilityRole="text"
        >
          {product.name}
        </ModernText>

        <ModernText
          variant="bodyMedium"
          weight="bold"
          color="secondary"
          accessibilityRole="text"
        >
          {productPrice}
        </ModernText>
      </View>
    </ModernView>
  );
}
