import { View } from 'react-native';
import { Image } from 'react-native';
import { formatCurrency } from '@/constants/Utilities';
import ModernText from './ModernText';
import ModernView from './ModernView';
import { useColorScheme } from '@/hooks/useColorScheme';

const ProductImageComponent = ({ url }: { url: string }) => {
  return (
    <Image
      style={{ width: '100%', height: 192, borderTopLeftRadius: 8, borderTopRightRadius: 8 }}
      source={{ uri: url }}
    />
  );
};

export default function ProfileProductCard({ product }: any) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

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
    >
      {product.images && product?.images.length ? (
        <ProductImageComponent url={product?.images[0]} />
      ) : product.gallery_image_urls && product?.gallery_image_urls.length ? (
        <ProductImageComponent url={product?.gallery_image_urls[0]} />
      ) : null}

      <View style={{ padding: 16 }}>
        {product.status === 'pending' && (
          <ModernText
            variant="labelMedium"
            weight="bold"
            color="tertiary"
            style={{ marginBottom: 8, textTransform: 'uppercase' }}
          >
            In Review
          </ModernText>
        )}

        {product.stock_status === 'outofstock' && (
          <ModernText
            variant="labelMedium"
            weight="bold"
            color="error"
            style={{ marginBottom: 8, textTransform: 'uppercase' }}
          >
            Sold
          </ModernText>
        )}

        <ModernText
          variant="titleSmall"
          weight="semibold"
          style={{ marginBottom: 8 }}
        >
          {product.title}
        </ModernText>

        <ModernText
          variant="bodyMedium"
          weight="bold"
          color="secondary"
        >
          {formatCurrency(product.price)}
        </ModernText>
      </View>
    </ModernView>
  );
}
