import { RootStackParamList } from '@/constants/RootStackParamList';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import axios from 'axios';
import React, { useLayoutEffect, useEffect, useState, useContext, useRef } from 'react';
import { StyleSheet, ScrollView, View, Image, useWindowDimensions, useColorScheme, Pressable, NativeSyntheticEvent, NativeScrollEvent } from 'react-native';
import { Button, IconButton, Text, Card } from 'react-native-paper';
import RenderHTML from 'react-native-render-html';
import { Ionicons } from '@expo/vector-icons';
import { SingleProductStyles } from '@/constants/RootStyles';
import { formatCurrency } from '@/constants/Utilities';
import { ThemeStyles } from '@/constants/Theme';
import { FavoriteContext } from '../context/favorite-context';
import LoadingSpinner from '@/components/LoadingSpinner';
import { breakpoints } from '@/constants/Utilities';
import VehicleDetails from '@/components/VehicleDetails';
import { ProtectedConversationScreen } from '@/components/ProtectedConversationScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'SingleProductScreen'>;

// Vehicle specifications component
const VehicleSpecsCard = ({ productData, theme }) => {
  const text_color = (theme == 'dark' ? '#fff' : '#000');
  const card_bg = (theme == 'dark' ? '#1a1a1a' : '#f5f5f5');
  const border_color = (theme == 'dark' ? '#333' : '#e0e0e0');

  // Define the vehicle specs from your create product form
  const specs = [
    { label: 'Year', value: productData?.year, icon: 'calendar-outline' },
    { label: 'Make', value: productData?.make, icon: 'car-outline' },
    { label: 'Model', value: productData?.model, icon: 'car-sport-outline' },
    { label: 'Mileage', value: productData?.mileage ? `${productData.mileage} km` : null, icon: 'speedometer-outline' },
    { label: 'Horsepower', value: productData?.horsepower ? `${productData.horsepower} HP` : null, icon: 'flash-outline' },
    { label: 'Transmission', value: productData?.transmissionType, icon: 'settings-outline' },
    { label: 'Exterior Color', value: productData?.exteriorColor, icon: 'color-palette-outline' },
    { label: 'Interior Color', value: productData?.interiorColor, icon: 'car-outline' },
  ];

  // Filter out specs that don't have values and ensure they're not empty strings
  const availableSpecs = specs.filter(spec =>
    spec.value &&
    spec.value.toString().trim() !== '' &&
    spec.value.toString().trim() !== 'undefined' &&
    spec.value.toString().trim() !== 'null'
  );

  if (availableSpecs.length === 0) {
    return null;
  }

  return (
    <View style={styles.specsContainer}>
      <Text style={[styles.specsTitle, { color: text_color }]}>Vehicle Specifications</Text>
      <View style={[styles.specsListContainer, { backgroundColor: card_bg }]}>
        {availableSpecs.map((spec, index) => (
          <View key={index}>
            <View style={styles.specRow}>
              <View style={styles.specLeft}>
                <Ionicons name={spec.icon} size={20} color={text_color} />
                <Text style={[styles.specLabel, { color: text_color }]}>{spec.label}</Text>
              </View>
              <Text style={[styles.specValue, { color: text_color }]} numberOfLines={2}>
                {spec.value}
              </Text>
            </View>
            {index < availableSpecs.length - 1 && (
              <View style={[styles.specDivider, { backgroundColor: border_color }]} />
            )}
          </View>
        ))}
      </View>
    </View>
  );
};

// Image indicator component (for photo count badge)
const ImageIndicator = ({ images, theme }) => {
  const text_color = (theme == 'dark' ? '#fff' : '#000');

  if (!images || images.length <= 1) {
    return null;
  }

  return (
    <View style={styles.imageIndicatorContainer}>
      <View style={[styles.imageIndicator, { backgroundColor: 'rgba(0,0,0,0.7)' }]}>
        <Ionicons name="images-outline" size={16} color="white" />
        <Text style={styles.imageIndicatorText}>{images.length} Photos</Text>
      </View>
    </View>
  );
};

// Fixed Image slider with dot indicators
const ImageSliderWithDots = ({ images, theme }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);
  const { width: screenWidth } = useWindowDimensions();

  if (!images || images.length === 0) {
    return null;
  }

  // Handle scroll event to detect which image is currently visible
  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const newIndex = Math.round(contentOffsetX / screenWidth);

    // Only update if the index actually changed to avoid unnecessary re-renders
    if (newIndex !== currentIndex && newIndex >= 0 && newIndex < images.length) {
      setCurrentIndex(newIndex);
    }
  };

  return (
    <View>
      {/* Image Slider */}
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScroll}
        onScrollEndDrag={handleScroll}
        style={{ width: screenWidth, height: 300 }}
        decelerationRate="fast"
      >
        {images.map((image, index) => (
          <Image
            key={index}
            source={{ uri: image.src || image.url || image }}
            style={{
              width: screenWidth,
              height: 300,
              resizeMode: 'cover',
            }}
          />
        ))}
      </ScrollView>

      {/* Dot Indicators */}
      {images.length > 1 && (
        <View style={styles.dotContainer}>
          {images.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                {
                  backgroundColor: index === currentIndex ? '#fff' : 'rgba(255,255,255,0.5)',
                }
              ]}
            />
          ))}
        </View>
      )}
    </View>
  );
};

export const SingleProductScreen = ({ route, navigation }: Props) => {
  // Move useWindowDimensions inside the component
  const { width } = useWindowDimensions();
  const { favorites, addFavorite, removeFavorite } = useContext(FavoriteContext);
  const theme = useColorScheme();
  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState({}) as any;
  const [favorited, setFavorited] = useState(false);
  const [userID, setUserID] = useState();

  const product_id = route.params?.id;

  const getUserID = async () => {
    let _userStr = await AsyncStorage.getItem('_user');
    // const application_password = await AsyncStorage.getItem('_user_application_password');
    if (!_userStr) {
      return null;
    }
    const _user = JSON.parse(_userStr);
    const userId = _user?.ID;
    setUserID(userId);
  }

  useEffect(() => {
    getUserID();
    getProduct();
  }, []);

  useEffect(() => {
    Array.from(Object.entries(favorites)).map((entry) => {
      const [key, value]: any = entry;
      if (value.id == product_id) {
        setFavorited(true);
      }
    });
  }, [favorites]);

  const getProduct = () => {
    const time = new Date().getTime();
    axios.get(process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/wc/v3/products/' + route.params?.id + '?timestamp=' + time, {
      headers: {
        'Authorization': 'Basic ' + process.env.EXPO_PUBLIC_WOOCOMMERCE_AUTH_CODE
      }
    }).then((res) => {
      // console.log(res.data.author);
      setProduct(res.data);
      setLoading(false);
      navigation.setOptions({ title: res.data.name });
    }).catch(err => {
      alert(err.message);
    });
  }

  function changeFavoriteStatusHandler() {
    if (favorited) {
      removeFavorite(product_id);
      setFavorited(false);
    } else {
      addFavorite(product_id)
      setFavorited(true);
    }
  }

  useLayoutEffect(() => {
    let icon = 'star'
    const is_seller = !loading && (product?.author.id == userID)
    if (!is_seller) {
      icon = favorited ? 'star' : 'star-outline'
    } else {
      icon = 'pencil'
    }
    navigation.setOptions({
      // title: res.data.name,
      headerRight: () => {
        return (
          <IconButton
            icon={icon}
            iconColor="white"
            onPress={() => {
              if (!is_seller) {
                changeFavoriteStatusHandler()
              } else {
                navigation.navigate('EditProductScreen', { id: parseInt(route.params?.id) });
              }
            }}
          />
        );
      },
    });
  }, [navigation, changeFavoriteStatusHandler, favorited, loading, product?.author?.id, userID, route.params?.id]);

  if (loading) {
    return (
      <View>
        <LoadingSpinner />
      </View>
    );
  }

  const text_color = (theme == 'dark' ? '#fff' : '#000');
  const htmlStyles = {
    p: {
      color: text_color,
    },
  };

  // Check if this is a vehicle
  const isVehicle = product.categories && product.categories.length > 0 &&
    product.categories[0].name === 'Vehicles';

  return (
    <ProtectedConversationScreen navigation={navigation}>
      <View style={{ flex: 1, backgroundColor: (theme == 'dark' ? '#000' : '#fff') }}>
        <ScrollView>
          {(product.images && product?.images.length) && (
            <View style={styles.imageContainer}>
              <ImageSliderWithDots images={product.images} theme={theme} />
              <ImageIndicator images={product.images} theme={theme} />
            </View>
          )}
          <View
            style={[
              styles.content,
              (theme == 'dark' ? ThemeStyles.textWhite : ThemeStyles.textBlack),
            ]}
          >
            {(product.categories && product?.categories.length) && (
              <Text style={[
                styles.category,
                { color: text_color }
              ]}>{product?.categories[0].name}</Text>
            )}
            <Text style={[
              styles.title,
              { color: text_color }
            ]}>{product.name}</Text>
            {(product.author.id != userID) ? (
              <View style={[
                styles.sellerInfo,
                { border: (theme == 'dark' ? '#fff' : '#d8d8d8') },
              ]}>
                {product.author.image_url && (
                  <Image
                    source={{ uri: product.author.image_url }}
                    resizeMode='cover' style={styles.sellerImage}
                  />
                )}
                <View style={styles.sellerInfoConainer}>
                  <Pressable style={styles.sellerNameConainer} onPress={() => {
                    console.log('Navigate to sellersScreen');
                  }}>
                    <Text style={{ color: text_color, fontSize: 10 }}>Listed by</Text>
                    <Text style={{ color: text_color, textTransform: 'capitalize' }}>{product.author.name}</Text>
                  </Pressable>
                  <Pressable style={{ flexDirection: 'row', columnGap: 8, padding: 8 }} onPress={() => {
                    navigation.navigate('ConversationScreen', {
                      'coversation_id': null, 'seller_user_id': parseInt(product.author.id)
                    });
                  }}>
                    <Ionicons name="chatbubbles-outline" size={24} color={text_color} />
                    {width >= breakpoints.md && (
                      <Text style={{ color: text_color }}>Message</Text>
                    )}
                  </Pressable>
                </View>
              </View>
            ) : (
              <View style={styles.sellerInfo}>
                {product.author.image_url && (
                  <Image
                    source={{ uri: product.author.image_url }}
                    resizeMode='cover' style={styles.sellerImage}
                  />
                )}
                <View style={styles.sellerInfoConainer}>
                  <View style={styles.sellerNameConainer}>
                    <Text style={{ fontSize: 10, color: text_color }}>Listed by</Text>
                    <Text style={{ fontSize: 10, color: text_color }}>You</Text>
                  </View>
                </View>
              </View>
            )}
            <Text style={[
              SingleProductStyles.price,
              { color: text_color }
            ]}>{formatCurrency(product.price)}</Text>

            {/* Vehicle Specifications Cards - Only for Vehicles */}
            {isVehicle && product.product && (
              <VehicleSpecsCard productData={product.product} theme={theme} />
            )}

            {/* Keep the existing VehicleDetails component if needed */}
            {(product && product?.categories && product?.categories.length) && (
              <>
                {(product?.categories[0].name == 'Vehicles') && (
                  <VehicleDetails
                    productData={product.product}
                  />
                )}
              </>
            )}

            {product.description && (
              <RenderHTML
                contentWidth={width}
                source={{ html: product.description }}
                tagsStyles={htmlStyles}
              />
            )}
          </View>
        </ScrollView>
        {(product.author.id != userID) && (
          <View
            style={[
              styles.toolbar,
              { backgroundColor: (theme == 'dark' ? '#121212' : '#fff') },
            ]}
          >
            <View style={styles.buttonContainer}>
              <Button onPress={() => {
                navigation.navigate('ConversationScreen', {
                  'coversation_id': null, 'seller_user_id': parseInt(product.author.id)
                });
              }}
                icon="mail" mode="contained"
              >
                Contact Seller
              </Button>
            </View>
          </View>
        )}
      </View>
    </ProtectedConversationScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    flex: 1,
  },
  category: {
    fontSize: 14,
    marginBottom: 4,
  },
  title: {
    fontSize: 24,
    marginBottom: 4,
  },
  sellerInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 16,
    marginBottom: 16,
  },
  sellerInfoConainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sellerNameConainer: {
    flexDirection: 'column',
  },
  sellerImage: {
    height: 40,
    width: 40,
    backgroundColor: '#fff',
    borderRadius: 20, // Changed from '50%' to numeric value for React Native
  },
  sellerNameContainer: {
    flexDirection: 'row',
  },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
  },
  buttonContainer: {
    flex: 1,
  },
  // New styles for image indicator (kept for photo count)
  imageContainer: {
    position: 'relative',
  },
  imageIndicatorContainer: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 1,
  },
  imageIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    columnGap: 6,
  },
  imageIndicatorText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
  },
  // Dot indicator styles
  dotContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    columnGap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  // New styles for vehicle specs (vertical list layout)
  specsContainer: {
    marginVertical: 20,
  },
  specsTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  specsListContainer: {
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 16,
    minHeight: 50,
  },
  specLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 12,
    flex: 0.6,
    maxWidth: '60%',
  },
  specLabel: {
    fontSize: 15,
    fontWeight: '500',
    flexShrink: 1,
  },
  specValue: {
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'right',
    flex: 0.4,
    maxWidth: '40%',
    flexWrap: 'wrap',
  },
  specDivider: {
    height: 1,
    marginHorizontal: 16,
  },
});