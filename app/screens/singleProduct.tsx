import { RootStackParamList } from '@/constants/RootStackParamList';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import axios from 'axios';
import React, { useLayoutEffect, useEffect, useState, useContext } from 'react';
import { StyleSheet, ScrollView, View, Image, useWindowDimensions, useColorScheme, Pressable } from 'react-native';
import { IconButton } from 'react-native-paper';
import RenderHTML from 'react-native-render-html';
import { Ionicons } from '@expo/vector-icons';
import { formatCurrency } from '@/constants/Utilities';
import { FavoriteContext } from '../context/favorite-context';
import LoadingSpinner from '@/components/LoadingSpinner';
import ImageSlider from '@/components/ImageSlider';
import { breakpoints } from '@/constants/Utilities';
import VehicleDetails from '@/components/VehicleDetails';
import ModernText from '@/components/ModernText';
import ModernButton from '@/components/ModernButton';
import ModernView from '@/components/ModernView';
import { LIGHT_THEME, DARK_THEME } from '@/constants/Colors';

type Props = NativeStackScreenProps<RootStackParamList, 'SingleProductScreen'>;

const useWindowWidth = () => useWindowDimensions().width;

export const SingleProductScreen = ({ route, navigation }: Props) => {
  const { favorites, addFavorite, removeFavorite } = useContext(FavoriteContext);
  const theme = useColorScheme();
  const width = useWindowWidth();
  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState({}) as any;
  const [favorited, setFavorited] = useState(false);
  const [userID, setUserID] = useState();

  const product_id = route.params?.id;

  const getUserID = async () => {
    let _userStr = await AsyncStorage.getItem('_user');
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
  }, [navigation, favorited]);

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
      <ModernView variant="background" style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <LoadingSpinner />
      </ModernView>
    );
  }

  const colors = theme === 'dark' ? DARK_THEME : LIGHT_THEME;
  const htmlStyles = {
    p: {
      color: colors.onSurface,
    },
  };

  return (
    <ModernView variant="background" style={{ flex: 1 }}>
      <ScrollView>
        {(product.images && product?.images.length) && (
          <ImageSlider images={product.images} />
        )}
        <ModernView variant="surface" padding={16}>
          {(product.categories && product?.categories.length) && (
            <ModernText
              variant="labelMedium"
              weight="semibold"
              color="secondary"
              style={{ marginBottom: 4 }}
            >
              {product?.categories[0].name}
            </ModernText>
          )}
          <ModernText
            variant="headlineSmall"
            weight="bold"
            color="onSurface"
            style={{ marginBottom: 16 }}
          >
            {product.name}
          </ModernText>

          <ModernText
            variant="bodyLarge"
            weight="bold"
            color="secondary"
            style={{ marginBottom: 16 }}
          >
            {formatCurrency(product.price)}
          </ModernText>

          {/* Seller Info Section */}
          {(product.author.id != userID) ? (
            <ModernView
              variant="none"
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                columnGap: 16,
                marginBottom: 16,
                paddingVertical: 12,
                paddingHorizontal: 0,
                borderBottomWidth: 1,
                borderBottomColor: colors.outlineVariant,
              }}
            >
              {product.author.image_url && (
                <Image
                  source={{ uri: product.author.image_url }}
                  resizeMode='cover'
                  style={{
                    height: 48,
                    width: 48,
                    borderRadius: 24,
                  }}
                />
              )}
              <View style={{ flex: 1 }}>
                <ModernText variant="labelSmall" color="onSurfaceVariant">Listed by</ModernText>
                <ModernText variant="bodyMedium" weight="semibold" color="onSurface">
                  {product.author.name}
                </ModernText>
              </View>
              <Pressable style={{ padding: 8 }} onPress={() => {
                navigation.navigate('ConversationScreen', {
                  'coversation_id': null, 'seller_user_id': parseInt(product.author.id)
                });
              }}>
                <Ionicons name="chatbubbles-outline" size={24} color={colors.onSurface} />
              </Pressable>
            </ModernView>
          ) : (
            <ModernView
              variant="none"
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                columnGap: 16,
                marginBottom: 16,
                paddingVertical: 12,
                paddingHorizontal: 0,
                borderBottomWidth: 1,
                borderBottomColor: colors.outlineVariant,
              }}
            >
              {product.author.image_url && (
                <Image
                  source={{ uri: product.author.image_url }}
                  resizeMode='cover'
                  style={{
                    height: 48,
                    width: 48,
                    borderRadius: 24,
                  }}
                />
              )}
              <View>
                <ModernText variant="labelSmall" color="onSurfaceVariant">Listed by</ModernText>
                <ModernText variant="bodyMedium" weight="semibold" color="onSurface">You</ModernText>
              </View>
            </ModernView>
          )}

          {/* Vehicle Details Section */}
          {(product && product?.categories && product?.categories.length) && (
            <>
              {(product?.categories[0].name == 'Vehicles') && (
                <VehicleDetails
                  productData={product.product}
                />
              )}
            </>
          )}

          {/* Description Section */}
          {product.description && (
            <ModernView variant="none" style={{ marginTop: 16 }}>
              <RenderHTML
                contentWidth={width}
                source={{ html: product.description }}
                tagsStyles={htmlStyles}
              />
            </ModernView>
          )}
        </ModernView>
      </ScrollView>

      {/* Contact Seller Button */}
      {(product.author.id != userID) && (
        <ModernView
          variant="surface"
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            padding: 16,
            borderTopWidth: 1,
            borderTopColor: colors.outlineVariant,
          }}
        >
          <ModernButton
            label="Contact Seller"
            onPress={() => {
              navigation.navigate('ConversationScreen', {
                'coversation_id': null, 'seller_user_id': parseInt(product.author.id)
              });
            }}
            variant="primary"
            fullWidth
          />
        </ModernView>
      )}
    </ModernView>
  );
}
