import React from 'react';
import { ProductCardStyles } from '@/constants/RootStyles';
import { formatCurrency } from '@/constants/Utilities';
import { useColorScheme, View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';

const ProductImageComponent = ({url}) => {
  return <Image
    style={ProductCardStyles.image}
    source={{uri:url}}
  />
}

export default function ProductCardFavorite ({ product }: any) {
  const theme = useColorScheme();
  return (
    <View>
      {(product.images && product?.images.length) && (
        <ProductImageComponent url={product?.images[0]}/>
      )}
      {(!(product.images && product?.images.length) && (product.gallery_image_urls && product?.gallery_image_urls.length)) && (
        <ProductImageComponent url={product?.gallery_image_urls[0]}/>
      )}
      <View style={ProductCardStyles.cardBody}>
        <Text style={[
          ProductCardStyles.cardTitle,
          (theme == 'dark' ? { color: '#fff' } : { color: '#000' }),
        ]}>{product.name}</Text>
        <Text style={[
          ProductCardStyles.price,
          (theme == 'dark' ? { color: '#fff' } : { color: '#000' }),
        ]}>{formatCurrency(product.price)}</Text>
      </View>
    </View>
  );
};
