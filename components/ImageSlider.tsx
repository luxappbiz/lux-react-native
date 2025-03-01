import React from 'react';
import { View, FlatList, Image, StyleSheet, Dimensions } from 'react-native';
import { breakpoints } from '@/constants/Utilities';

// Get screen width for image sizing
const { width } = Dimensions.get('window');

const ImageSlider = ({ images }) => {

  const SliderItem = ({ item }) => (
    <Image
      source={{ uri: item }}
      style={styles.image}
      resizeMode="cover"
    />
  );

  return (
    <View>
      <FlatList
        data={images}
        renderItem={SliderItem}
        horizontal={true}
        showsHorizontalScrollIndicator={false}
        pagingEnabled={true}
        keyExtractor={(item, index) => index.toString()}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  image: {
    width: width - 32, // Full width of the screen
    padding: 16,
    height: (width >= breakpoints.md ? 512 : 256), // Adjust height as needed
    borderRadius: 4,
    margin: 16,
  },
});

export default ImageSlider;