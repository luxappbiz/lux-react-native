import React from 'react';
import { FlatList, Image, StyleSheet, Dimensions } from 'react-native';
import { breakpoints } from '@/constants/Utilities';
import ModernView from './ModernView';

const { width } = Dimensions.get('window');

const ImageSlider = ({ images }: { images: string[] }) => {
  const SliderItem = ({ item }: { item: string }) => (
    <Image
      source={{ uri: item }}
      style={styles.image}
      resizeMode="cover"
    />
  );

  return (
    <ModernView variant="none">
      <FlatList
        data={images}
        renderItem={SliderItem}
        horizontal={true}
        showsHorizontalScrollIndicator={false}
        pagingEnabled={true}
        keyExtractor={(item, index) => index.toString()}
      />
    </ModernView>
  );
};

const styles = StyleSheet.create({
  image: {
    width: width - 32,
    padding: 16,
    height: width >= breakpoints.md ? 512 : 256,
    borderRadius: 8,
    margin: 16,
  },
});

export default ImageSlider;