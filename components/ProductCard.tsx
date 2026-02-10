import React from 'react';
import { formatCurrency } from '@/constants/Utilities';
import { useColorScheme, View, Text, Image, StyleSheet, Pressable, Platform } from 'react-native';
import { IconButton } from 'react-native-paper';

export default function ProductCard ({ product, onProductClick, onMoreOptionClick, currentUser }: any) {
  const theme = useColorScheme();
  const isDark = theme === 'dark';
  const textColor = isDark ? '#f0f0f0' : '#1a1a1a';

  return (
    <Pressable
      onPress={() => onProductClick(product.id)}
      style={[
        styles.cardContainer,
        isDark ? styles.cardDark : styles.cardLight,
      ]}
    >
      <View style={styles.imageContainer}>
        {(product.images && product?.images.length > 0) ? (
          <Image style={styles.productImage} source={{ uri: product.images[0] }} />
        ) : (product.gallery_image_urls && product?.gallery_image_urls.length > 0) ? (
          <Image style={styles.productImage} source={{ uri: product.gallery_image_urls[0] }} />
        ) : (
          <View style={[styles.productImage, styles.placeholderImage, { backgroundColor: isDark ? '#1a1a24' : '#f0f0f4' }]}>
            <Text style={{ color: 'rgba(128,128,128,0.35)', fontSize: 13, fontWeight: '500' }}>No Image</Text>
          </View>
        )}

        {product.stock_status === 'outofstock' && (
          <View style={styles.soldBadge}>
            <Text style={styles.soldBadgeText}>SOLD</Text>
          </View>
        )}

        <View style={[
          styles.priceTag,
          { backgroundColor: isDark ? 'rgba(0,0,0,0.65)' : 'rgba(255,255,255,0.92)' }
        ]}>
          <Text style={[styles.cardPrice, { color: isDark ? '#fff' : '#1a1a1a' }]}>
            {formatCurrency(product.price)}
          </Text>
        </View>
      </View>

      <View style={[
        styles.cardBody,
        { backgroundColor: isDark ? '#16161e' : '#fff' }
      ]}>
        <Text style={[styles.cardTitle, { color: textColor }]} numberOfLines={2}>
          {product.name}
        </Text>
        {product?.author?.display_name && (
          <View style={styles.sellerRow}>
            {product?.author?.avatar_url ? (
              <View style={styles.sellerAvatar}>
                <Image 
                  source={{ uri: product.author.avatar_url }} 
                  style={styles.sellerAvatarImage}
                  resizeMode="cover"
                />
              </View>
            ) : (
              <View style={[styles.sellerAvatar, { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)' }]}>
                <Text style={{ fontSize: 9, fontWeight: '700', color: isDark ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.5)' }}>
                  {product.author.display_name.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
            <Text style={[styles.sellerName, { color: isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)' }]} numberOfLines={1}>
              {product.author.display_name}
            </Text>
          </View>
        )}
      </View>

      {currentUser && product?.author?.id != currentUser.ID && (
        <View style={styles.moreOptionsContainer}>
          <View
            style={[
              styles.moreOptionsButton,
              {
                backgroundColor: isDark ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.88)',
                ...Platform.select({
                  ios: {
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.15,
                    shadowRadius: 4,
                  },
                  android: { elevation: 3 },
                }),
              }
            ]}
          >
            <IconButton
              icon="dots-vertical"
              size={16}
              iconColor={isDark ? '#fff' : '#333'}
              onPress={() => onMoreOptionClick(product.id)}
              style={{ margin: 0 }}
            />
          </View>
        </View>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    width: '100%',
    borderRadius: 18,
    overflow: 'hidden',
  },
  cardLight: {
    backgroundColor: '#fff',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.08,
        shadowRadius: 16,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  cardDark: {
    backgroundColor: '#16161e',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 16,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  imageContainer: {
    position: 'relative',
  },
  productImage: {
    width: '100%',
    height: 220,
    backgroundColor: 'rgba(128,128,128,0.06)',
  },
  placeholderImage: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  priceTag: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  cardBody: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 14,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 21,
  },
  cardPrice: {
    fontSize: 16,
    fontWeight: '800',
  },
  sellerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
  },
  sellerAvatar: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sellerName: {
    fontSize: 12,
    fontWeight: '500',
    flex: 1,
  },
  soldBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: '#ef4444',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    zIndex: 1,
  },
  soldBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  moreOptionsContainer: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 2,
  },
  moreOptionsButton: {
    borderRadius: 20,
    overflow: 'hidden',
  },
});
