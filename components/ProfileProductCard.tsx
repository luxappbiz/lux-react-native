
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
  return (
    <View>
      {(product.images && product?.images.length) && (
        <ProductImageComponent url={product?.images[0]}/>
      )}
      {(!(product.images && product?.images.length) && (product.gallery_image_urls && product?.gallery_image_urls.length)) && (
        <ProductImageComponent url={product?.gallery_image_urls[0]}/>
      )}
      <View style={ProductCardStyles.cardBody}>
        {product.status == 'pending' && <Text style={[
            ProductCardStyles.status,
            (theme == 'dark' ? { color: '#fff' } : { color: '#000' }),
          ]}>Pending Review</Text>}

        {product.stock_status == 'outofstock' && (
          <Text style={[
            ProductCardStyles.soldOut,
            (theme == 'dark' ? { color: '#fff' } : { color: '#000' }),
          ]}>Sold</Text>
        )}
        <Text style={[
          ProductCardStyles.cardTitle,
          (theme == 'dark' ? { color: '#fff' } : { color: '#000' }),
        ]}>{product.title}</Text>
        <Text style={[
          ProductCardStyles.price,
          (theme == 'dark' ? { color: '#fff' } : { color: '#000' }),
        ]}>{formatCurrency(product.price)}</Text>
      </View>
    </View>
  );
};
