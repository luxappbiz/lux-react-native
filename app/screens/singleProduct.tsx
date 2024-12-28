import { RootStackParamList } from '@/constants/RootStackParamList';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import axios from 'axios';
import { useLayoutEffect, useEffect, useState, useContext } from 'react';
import { StyleSheet, ScrollView, View, Image, useWindowDimensions, useColorScheme, Pressable } from 'react-native';
import { Button, IconButton, Text } from 'react-native-paper';
import RenderHTML from 'react-native-render-html';
import { Ionicons } from '@expo/vector-icons';
import { SingleProductStyles } from '@/constants/RootStyles';
import { formatCurrency } from '@/constants/Utilities';
import { ThemeStyles } from '@/constants/Theme';
import { FavoriteContext } from '../context/favorite-context';
import ImageSlider from '@/components/ImageSlider';
import SkeletonLoader from '@/components/SkeletonLoader';
import SellerItem from '@/components/SellerItem';

type Props = NativeStackScreenProps<RootStackParamList, 'SingleProductScreen'>;

export const SingleProductScreen = ({route, navigation}:Props) => {
  const {loadingFavorite, favorites, refreshingFavorite, error, getFavorites, removeFavorite, onFavoriteRefresh, addFavorite} = useContext(FavoriteContext);
  const theme = useColorScheme();
  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState({}) as any;
  const [favorited, setFavorited] = useState(false);
  const [userID, setUserID] = useState();

  const { width } = useWindowDimensions();

  const product_id = route.params?.id;

  const getUserID = async () => {
    let _user = await AsyncStorage.getItem('_user');
    const application_password = await AsyncStorage.getItem('_user_application_password');
    if (!_user) {
      return null;
    }
    _user = JSON.parse(_user)
    const userId = _user.ID;
    setUserID(userId);
  }

  useEffect(() => {
    getUserID();
    getProduct();
  }, []);

  useEffect(() => {
    Array.from(Object.entries(favorites)).map((entry) => {
      const [key, value]:any = entry;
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
      // console.log(res.data);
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
                navigation.navigate('EditProductScreen', {id: parseInt(route.params?.id)});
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

  return (
    <View style={{ flex: 1 }}>
      {!loading ? (
        <>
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
                <Text style={styles.category}>{product?.categories[0].name}</Text>
              )}
              <Text style={styles.title}>{product.name}</Text>
              {(product.author.id != userID) ? (
                <View style={[
                  styles.sellerInfo,
                  { border: (theme == 'dark' ? '#fff' : '#d8d8d8')},
                ]}>
                  <Image 
                    source={require('@/assets/images/lux-logo.png')}
                    // source={product.author.image_url}
                    resizeMode='contain' style={styles.sellerImage}
                  />
                  <View style={styles.sellerInfoConainer}>
                    <Pressable style={styles.sellerNameConainer} onPress={() => {
                      console.log('Navigate to sellersScreen');
                    }}>
                      <Text style={{ fontSize: 10 }}>Listed by</Text>
                      <Text style={{ textTransform: 'capitalize' }}>{product.author.name}</Text>
                    </Pressable>
                    <Pressable style={{ padding: 8 }} onPress={() => {
                      navigation.navigate('ConversationScreen', {'coversation_id': null, 'seller_user_id': parseInt(product.author.id)});
                    }}>
                      <Ionicons name="chatbubbles-outline" size={24} color="#888" />
                    </Pressable>
                  </View>
                </View>
              ) : (
                <View style={styles.sellerInfo}>
                  <Image 
                    source={require('@/assets/images/lux-logo.png')}
                    // source={product.author.image_url}
                    resizeMode='contain' style={styles.sellerImage}
                  />
                  <View style={styles.sellerInfoConainer}>
                    <View style={styles.sellerNameConainer}>
                      <Text style={{ fontSize: 10 }}>Listed by</Text>
                      <Text>You</Text>
                    </View>
                  </View>
                </View>
              )}
              <Text style={SingleProductStyles.price}>{formatCurrency(product.price)}</Text>
              {product.description && (
                <RenderHTML 
                  contentWidth={width}
                  source={{ html: product.description }}
                  style={[
                    (theme == 'dark' ? ThemeStyles.textWhite : ThemeStyles.textBlack),
                  ]}
                />
              )}
            </View>
          </ScrollView>
          {(product.author.id != userID) && (
            <View 
              style={[
                styles.toolbar,
                (theme == 'dark' ? {backgroundColor: '#121212'} : {backgroundColor: '#ffffff'}),
              ]}
            >
              <View style={styles.buttonContainer}>
                <Button onPress={() => {
                    navigation.navigate('ConversationScreen', {'coversation_id': null, 'seller_user_id': parseInt(product.author.id)});
                  }}
                  icon="mail" mode="contained"
                >
                  Contact Seller
                </Button>
              </View>
            </View>
          )}
        </>
      ) : (
        <View style={{ margin: 8 }}>
          <SkeletonLoader width="100%" height={128} style={{ marginBottom: 16 }} />
          <SkeletonLoader width="100%" height={64} style={{ marginBottom: 16 }} />
          <SkeletonLoader width="100%" height={32} style={{ marginBottom: 16 }} />
          <SkeletonLoader width="100%" height={32} style={{ marginBottom: 16 }} />
          <SkeletonLoader width="100%" height={32} style={{ marginBottom: 16 }} />
        </View>
      )}
    </View>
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
