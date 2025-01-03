
import { ProductCardStyles } from '@/constants/RootStyles';
import { formatCurrency } from '@/constants/Utilities';
import { useColorScheme, View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';

const ProductImageComponent = ({url}) => {
  return <Image
    style={ProductCardStyles.image}
    source={{uri:url}}
  />
}

export default function ProductCard ({ product }: any) {
  const theme = useColorScheme();

  return (
    <View style={[
      ProductCardStyles.card,
      (theme == 'dark' ? { backgroundColor: '#000000' } : { backgroundColor: '#ffffff' }),
      (theme == 'dark' ? { borderColor: '#ffffff' } : { borderColor: '#888' }),
    ]}>
      {(product.images && product?.images.length > 0) && (
        <ProductImageComponent url={product?.images[0]}/>
      )}
      {(!(product.images && product?.images.length > 0) && (product.gallery_image_urls && product?.gallery_image_urls.length)) && (
        <ProductImageComponent url={product?.gallery_image_urls[0]}/>
      )}
      <View style={ProductCardStyles.cardBody}>
        {product.stock_status == 'outofstock' && (
          <Text style={[
            ProductCardStyles.soldOut,
            (theme == 'dark' ? { color: '#fff' } : { color: '#000' }),
          ]}>Sold</Text>
        )}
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
