import { RootStackParamList } from '@/constants/RootStackParamList';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import axios from 'axios';
import { useLayoutEffect, useEffect, useState, useContext } from 'react';
import { StyleSheet, ScrollView, View, Image, useWindowDimensions, useColorScheme } from 'react-native';
import { Button, IconButton, Text } from 'react-native-paper';
import RenderHTML from 'react-native-render-html';

import { SingleProductStyles } from '@/constants/RootStyles';
import { formatCurrency } from '@/constants/Utilities';

import VideoPlayer from '@/components/VideoPlayer';
import ImageSlider from '@/components/ImageSlider';
import SkeletonLoader from '@/components/SkeletonLoader';
import { FavoriteContext } from '../context/favorite-context';

import { ThemeStyles } from '@/constants/Theme';

type Props = NativeStackScreenProps<RootStackParamList, 'SingleProductScreen'>;

export const SingleProductScreen = ({route, navigation}:Props) => {
  const {loadingFavorite, favorites, refreshingFavorite, error, getFavorites, removeFavorite, onFavoriteRefresh, addFavorite} = useContext(FavoriteContext);
  const theme = useColorScheme();
  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState({}) as any;
  const [favorited, setFavorited] = useState(false);

  const { width } = useWindowDimensions();

  const product_id = route.params?.id;

  useEffect(() => {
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
    axios.get(process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/wc/v3/products/' + route.params?.id, {
      headers: {
        'Authorization': 'Basic ' + process.env.EXPO_PUBLIC_WOOCOMMERCE_AUTH_CODE
      }
    }).then((res) => {
      // console.log(res.data);
      setProduct(res.data);
      setLoading(false);
      navigation.setOptions({ title: res.data.name });
    }).catch(err=>{
      alert(err.message);
    });
  }

  useLayoutEffect(() => {
    navigation.setOptions({
      // title: res.data.name,
      headerRight: () => {
        return (
          <IconButton
            icon={favorited ? 'star' : 'star-outline'}
            color="white"
            onPress={changeFavoriteStatusHandler}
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
    <View>
      {!loading ? (
        <>
          <ScrollView>
            {product.video && (
              <>
                <Text>{product.video}</Text>
                <VideoPlayer videoUrl={product.video}/>
              </>
            )}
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
              <Text style={SingleProductStyles.title}>{product.name}</Text>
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
          <View 
            style={[
              styles.toolbar,
              (theme == 'dark' ? {backgroundColor: '#121212'} : {backgroundColor: '#ffffff'}),
            ]}
          >
            {/*
            // To do: Check if product is owned by user then do not show Contact Seller button
            */}
            <View style={styles.buttonContainer}>
              <Button onPress={() => {
                  navigation.navigate('SellerProfileScreen', {id: parseInt(product.author.id)});
                }}
                icon="mail" mode="contained"
              >
                Contact Seller
              </Button>
            </View>
            {/*
            <View style={styles.buttonRightContainer}>
              {favorited ? (
                <Button onPress={removeFavorite}
                  icon="heart" mode="outlined"
                >
                  Unfavorite
                </Button>
              ) : (
                <Button onPress={addFavorite}
                  icon="heart" mode="outlined"
                >
                  Favorite
                </Button>
              )}
            </View>
            */}
          </View>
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
    marginBottom: 8,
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
