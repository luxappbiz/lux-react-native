import React from 'react';
import { ProductCardStyles } from '@/constants/RootStyles';
import { formatCurrency } from '@/constants/Utilities';
import { useColorScheme, View, Text, Image, StyleSheet, TouchableOpacity, Pressable } from 'react-native';
import { Button, IconButton } from 'react-native-paper';

const ProductImageComponent = ({url}) => {
  return <Image
    style={ProductCardStyles.image}
    source={{uri:url}}
  />
}

export default function ProductCard ({ product, onProductClick, onMoreOptionClick, currentUser }: any) {
  const theme = useColorScheme();

  return (
    <View style={[
      ProductCardStyles.card,
      {
        width: '100%',
        position: 'relative',
        backgroundColor: (theme == 'dark' ? '#000' : '#fff'),
        borderColor: (theme == 'dark' ? 'silver' : '#888'),
      },
    ]}>
      <Pressable
        onPress={() => {
          onProductClick(product.id);
          // refRBSheet?.current?.open()
        }}
      >
        {(product.images && product?.images.length > 0) && (
          <ProductImageComponent url={product?.images[0]}/>
        )}
        {(!(product.images && product?.images.length > 0) && (product.gallery_image_urls && product?.gallery_image_urls.length)) && (
          <ProductImageComponent url={product?.gallery_image_urls[0]}/>
        )}
      </Pressable>
      <View style={ProductCardStyles.cardBody}>
        <Pressable
          style={{ flex: 3 }}
          onPress={() => {
            console.log('on Product click')
            onProductClick(product.id);
            // refRBSheet?.current?.open()
          }}
        >
        {product.stock_status == 'outofstock' && (
          <Text style={[
            ProductCardStyles.soldOut,
            { color: (theme == 'dark' ? '#fff' : '#000') },
          ]}>Sold</Text>
        )}
        <Text style={[
          ProductCardStyles.cardTitle,
          { color: (theme == 'dark' ? '#fff' : '#000') },
        ]}>{product.name}</Text>
        <Text style={[
          ProductCardStyles.price,
          { color: (theme == 'dark' ? '#fff' : '#000') },
        ]}>{formatCurrency(product.price)}</Text>
        </Pressable>
      </View>
      {currentUser && product?.author?.id != currentUser.ID && (
        <View style={styles.moreOptionsContainer}>
          <IconButton
            icon="dots-vertical" 
            size={20}
            onPress={() => {
              onMoreOptionClick(product.id)
            }}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  moreOptionsContainer: {
    position: 'absolute',
    top: 0,
    right: 0,
  },
});
