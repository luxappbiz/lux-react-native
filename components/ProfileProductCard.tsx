
import { ProductCardStyles } from '@/constants/RootStyles';
import { formatCurrency } from '@/constants/Utilities';
import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';

type Product = {
  id: number;
  name: string;
  price: number;
  image: string;
};

type ProductCardProps = {
  product: Product;
};

const ProductImageComponent = ({url}) => {
  return <Image
    style={ProductCardStyles.image}
    source={{uri:url}}
  />
}

const ProfileProductCard: React.FC<ProductCardProps> = ({ product }: any) => (
  <View>
    {(product.images && product?.images.length) && (
      <ProductImageComponent url={product?.images[0]}/>
    )}
    {(!(product.images && product?.images.length) && (product.gallery_image_urls && product?.gallery_image_urls.length)) && (
      <ProductImageComponent url={product?.gallery_image_urls[0]}/>
    )}
    <View style={ProductCardStyles.cardBody}>
      <Text style={ProductCardStyles.cardTitle}>{product.title}</Text>
      <Text style={ProductCardStyles.price}>{formatCurrency(product.price)}</Text>
    </View>
  </View>
);

export default ProfileProductCard;
