import React from 'react';
import { Image, Pressable, View } from 'react-native';
import { IconButton } from 'react-native-paper';
import { formatCurrency } from '@/constants/Utilities';
import ModernText from './ModernText';
import ModernView from './ModernView';
import { useColorScheme } from '@/hooks/useColorScheme';
import { LIGHT_THEME, DARK_THEME } from '@/constants/Colors';

const ProductImageComponent = ({ url }: { url: string }) => {
  return (
    <Image
      style={{ width: '100%', height: 192, borderTopLeftRadius: 8, borderTopRightRadius: 8 }}
      source={{ uri: url }}
    />
  );
};

export default function ProductCard({ product, onProductClick, onMoreOptionClick, currentUser }: any) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const colors = isDark ? DARK_THEME : LIGHT_THEME;

  const productPrice = formatCurrency(product.price);
  const productLabel = `${product.name}, ${productPrice}`;

  return (
    <ModernView
      variant="card"
      rounded="md"
      shadow
      style={{
        width: '100%',
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: colors.outlineVariant,
      }}
      accessible={true}
      accessibilityLabel={productLabel}
      accessibilityHint="Double tap to view product details"
      accessibilityRole="button"
    >
      <Pressable 
        onPress={() => onProductClick(product.id)}
        accessible={true}
        accessibilityLabel={`Product image for ${product.name}`}
        accessibilityRole="image"
      >
        {product.images && product.images.length > 0 ? (
          <ProductImageComponent url={product.images[0]} />
        ) : product.gallery_image_urls && product.gallery_image_urls.length > 0 ? (
          <ProductImageComponent url={product.gallery_image_urls[0]} />
        ) : null}
      </Pressable>

      <View style={{ padding: 16, position: 'relative', flex: 1 }}>
        <Pressable
          style={{ flex: 1 }}
          onPress={() => onProductClick(product.id)}
          accessible={false}
        >
          {product.stock_status === 'outofstock' && (
            <ModernText
              variant="labelMedium"
              weight="bold"
              color="error"
              style={{ marginBottom: 8, textTransform: 'uppercase' }}
              accessibilityRole="text"
            >
              Sold Out
            </ModernText>
          )}

          <ModernText
            variant="titleSmall"
            weight="semibold"
            color="onSurface"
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
        </Pressable>

        {currentUser && product?.author?.id !== currentUser.ID && (
          <View style={{ position: 'absolute', top: 0, right: 0 }}>
            <IconButton
              icon="dots-vertical"
              size={20}
              onPress={() => onMoreOptionClick(product.id)}
              accessibilityLabel={`More options for ${product.name}`}
              testID={`product-menu-${product.id}`}
            />
          </View>
        )}
      </View>
    </ModernView>
  );
}
