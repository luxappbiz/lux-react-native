
import { useColorScheme, View, Text, Image, StyleSheet, Platform } from 'react-native';
import { formatCurrency } from '@/constants/Utilities';
import { Ionicons } from '@expo/vector-icons';

export default function ProfileProductCard ({ product }: any) {
  const theme = useColorScheme();
  const isDark = theme === 'dark';

  let imageUrl: string | null = null;
  if (product?.images?.length && typeof product.images[0] === 'string') {
    imageUrl = product.images[0];
  } else if (product?.gallery_image_urls?.length && typeof product.gallery_image_urls[0] === 'string') {
    imageUrl = product.gallery_image_urls[0];
  }

  const isPending = product.status === 'pending';
  const isSold = product.stock_status === 'outofstock';

  return (
    <View>
      <View style={styles.imageContainer}>
        {imageUrl ? (
          <Image
            style={styles.image}
            source={{ uri: imageUrl }}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.image, styles.imagePlaceholder, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)' }]}>
            <Ionicons name="image-outline" size={32} color={isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.15)'} />
          </View>
        )}

        {isPending && (
          <View style={[styles.badge, styles.pendingBadge]}>
            <Ionicons name="time-outline" size={11} color="#92400e" />
            <Text style={styles.pendingBadgeText}>In Review</Text>
          </View>
        )}

        {isSold && (
          <View style={[styles.badge, styles.soldBadge]}>
            <Ionicons name="checkmark-circle" size={11} color="#fff" />
            <Text style={styles.soldBadgeText}>Sold</Text>
          </View>
        )}

        <View style={[styles.priceTag, { backgroundColor: isDark ? 'rgba(0,0,0,0.7)' : 'rgba(0,0,0,0.65)' }]}>
          <Text style={styles.priceText}>{formatCurrency(product.price)}</Text>
        </View>
      </View>

      <View style={styles.cardBody}>
        <Text
          style={[styles.cardTitle, { color: isDark ? '#fff' : '#1a1a1a' }]}
          numberOfLines={1}
        >
          {product.title}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  imageContainer: {
    position: 'relative',
  },
  image: {
    width: '100%',
    height: 180,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  imagePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  pendingBadge: {
    backgroundColor: '#fef3c7',
  },
  pendingBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#92400e',
  },
  soldBadge: {
    backgroundColor: '#1a1a1a',
  },
  soldBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#fff',
  },
  priceTag: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  priceText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  cardBody: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 4,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
});
