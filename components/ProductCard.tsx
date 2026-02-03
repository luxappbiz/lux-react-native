import React from 'react';
import { formatCurrency } from '@/constants/Utilities';
import { useColorScheme, View, Text, Image, StyleSheet, Pressable } from 'react-native';
import { IconButton } from 'react-native-paper';
import { BlurView } from 'expo-blur';

export default function ProductCard ({ product, onProductClick, onMoreOptionClick, currentUser }: any) {
  const theme = useColorScheme();
  const isDark = theme === 'dark';
  const textColor = isDark ? '#fff' : '#000';

  return (
    <View style={[
      styles.cardContainer,
      {
        backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.9)',
        borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)',
      }
    ]}>
      <Pressable onPress={() => onProductClick(product.id)}>
        {(product.images && product?.images.length > 0) ? (
          <Image style={styles.productImage} source={{ uri: product.images[0] }} />
        ) : (product.gallery_image_urls && product?.gallery_image_urls.length > 0) ? (
          <Image style={styles.productImage} source={{ uri: product.gallery_image_urls[0] }} />
        ) : (
          <View style={[styles.productImage, styles.placeholderImage]}>
            <Text style={{ color: 'rgba(128,128,128,0.5)', fontSize: 12 }}>No Image</Text>
          </View>
        )}
      </Pressable>

      <BlurView
        intensity={isDark ? 20 : 40}
        tint={isDark ? 'dark' : 'light'}
        style={styles.glassCardBody}
      >
        <Pressable style={{ flex: 1 }} onPress={() => onProductClick(product.id)}>
          {product.stock_status === 'outofstock' && (
            <View style={styles.soldBadge}>
              <Text style={styles.soldBadgeText}>SOLD</Text>
            </View>
          )}
          <Text style={[styles.cardTitle, { color: textColor }]} numberOfLines={2}>
            {product.name}
          </Text>
          <Text style={[styles.cardPrice, { color: textColor }]}>
            {formatCurrency(product.price)}
          </Text>
        </Pressable>
      </BlurView>

      {currentUser && product?.author?.id != currentUser.ID && (
        <View style={styles.moreOptionsContainer}>
          <BlurView
            intensity={60}
            tint={isDark ? 'dark' : 'light'}
            style={[
              styles.moreOptionsButton,
              {
                backgroundColor: isDark ? 'rgba(0,0,0,0.3)' : 'rgba(255,255,255,0.6)',
              }
            ]}
          >
            <IconButton
              icon="dots-vertical"
              size={18}
              iconColor={textColor}
              onPress={() => onMoreOptionClick(product.id)}
              style={{ margin: 0 }}
            />
          </BlurView>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    width: '100%',
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
  },
  productImage: {
    width: '100%',
    height: 200,
    backgroundColor: 'rgba(128,128,128,0.1)',
  },
  placeholderImage: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  glassCardBody: {
    padding: 14,
    overflow: 'hidden',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 6,
    lineHeight: 22,
  },
  cardPrice: {
    fontSize: 18,
    fontWeight: '700',
  },
  soldBadge: {
    backgroundColor: 'rgba(239, 68, 68, 0.9)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  soldBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  moreOptionsContainer: {
    position: 'absolute',
    top: 10,
    right: 10,
  },
  moreOptionsButton: {
    borderRadius: 20,
    overflow: 'hidden',
  },
});
