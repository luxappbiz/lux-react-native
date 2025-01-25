
import { useColorScheme, View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { ProductCardStyles } from '@/constants/RootStyles';
import { formatCurrency } from '@/constants/Utilities';

const ProductImageComponent = ({url}) => {
  return <Image
    style={ProductCardStyles.image}
    source={{uri:url}}
  />
}

export default function ProfileProductCard ({ product }: any) {
  const theme = useColorScheme();
  const text_color = (theme == 'dark' ? '#fff' : '#000');
  return (
    <View>
      {(product.images && product?.images.length) && (
        <ProductImageComponent url={product?.images[0]}/>
      )}
      {(!(product.images && product?.images.length) && (product.gallery_image_urls && product?.gallery_image_urls.length)) && (
        <ProductImageComponent url={product?.gallery_image_urls[0]}/>
      )}
      <View style={ProductCardStyles.cardBody}>
        {product.status == 'pending' && (
          <Text style={[
            ProductCardStyles.status,
            { color: text_color },
          ]}>In Review</Text>
        )}
        {product.stock_status == 'outofstock' && (
          <Text style={[
            ProductCardStyles.soldOut,
            { color: text_color },
          ]}>Sold</Text>
        )}
        <Text style={[
          ProductCardStyles.cardTitle,
          { color: text_color },
        ]}>{product.title}</Text>
        <Text style={[
          ProductCardStyles.price,
          { color: text_color },
        ]}>{formatCurrency(product.price)}</Text>
      </View>
    </View>
  );
};
