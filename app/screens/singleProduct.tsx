import { RootStackParamList } from '@/constants/RootStackParamList';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import axios from 'axios';
import React, { useLayoutEffect, useEffect, useState, useContext } from 'react';
import { StyleSheet, ScrollView, View, Image, useWindowDimensions, useColorScheme, Pressable } from 'react-native';
import { Button, IconButton, Text } from 'react-native-paper';
import RenderHTML from 'react-native-render-html';
import { Ionicons } from '@expo/vector-icons';
import { SingleProductStyles } from '@/constants/RootStyles';
import { formatCurrency } from '@/constants/Utilities';
import { ThemeStyles } from '@/constants/Theme';
import { FavoriteContext } from '../context/favorite-context';
import LoadingSpinner from '@/components/LoadingSpinner';
import ImageSlider from '@/components/ImageSlider';
import { breakpoints } from '@/constants/Utilities';
import VehicleDetails from '@/components/VehicleDetails';
import { ProtectedConversationScreen } from '@/components/ProtectedConversationScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'SingleProductScreen'>;

const { width } = useWindowDimensions();

export const SingleProductScreen = ({ route, navigation }: Props) => {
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
            color="white"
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
  }, [navigation, changeFavoriteStatusHandler]);

  function changeFavoriteStatusHandler() {
    if (favorited) {
      removeFavorite(product_id);
      setFavorited(false);
    } else {
      addFavorite(product_id)
      setFavorited(true);
    }
  }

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

  return (
    <ProtectedConversationScreen navigation={navigation}>
      <View style={{ flex: 1, backgroundColor: (theme == 'dark' ? '#000' : '#fff') }}>
        <ScrollView>
          {(product.images && product?.images.length) && (
            <ImageSlider images={product.images} />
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
    borderRadius: '50%',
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
});
