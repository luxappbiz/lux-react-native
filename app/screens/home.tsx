import { RootStackParamList } from '@/constants/RootStackParamList';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useEffect, useRef, useState, useContext, useLayoutEffect } from 'react';
import axios from 'axios';
import { StyleSheet, Text, View, Image, Pressable, ScrollView, ViewStyle, useColorScheme, FlatList } from 'react-native';
import { ActivityIndicator, Button, IconButton } from 'react-native-paper';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RefreshControl } from 'react-native-gesture-handler';

import FavoritesTab from '../tabs/favorites';
import ProfileTab from '../tabs/profile';
import ConversationsTab from '../tabs/conversations';
import Search from '@/components/Search';
// import ProductListSortFilters from '@/components/ProductListSortFilters';
import SelectOptionsModal from '@/components/SelectOptionsModal';
import SkeletonLoader from '@/components/SkeletonLoader';
import ProductCard from '@/components/ProductCard';

import { ProductCardStyles, ProductsListingStyles } from '@/constants/RootStyles';
import { UserContext } from '../context/user-context';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

const Tab = createBottomTabNavigator();

function HomeScreenBody(navigation: any) {
  const theme = useColorScheme();
  const [loading, setLoading] = useState(true)
  const [products, setProducts] = useState([]);
  const [searchStr, setSearchStr] = useState(null);
  const [order, setOrder] = useState('desc');
  const [orderBy, setOrderBy] = useState('');
  const [category, setCategory] = useState(0); // category id
  const [refreshing, setRefreshing] = useState(true);
  const [selectOptionsModalShow, setSelectOptionsModalShow] = useState(false);
  const {user, setUser, userToken, setUserToken, userApplicationPassword, setUserApplicationPassword} = useContext(UserContext);
  const hasNextPage = useRef(true);
  const currentPage = useRef(1);
  const [isFirstPageReceived, setIsFirstPageReceived] = useState(false);

  // To do: Get categories from '/wp-json/wc/v3/products/categories'
  const categories = [
    { label: 'All Categories', value: 0 },
    { label: 'Real Estate', value: 33 },
    { label: 'Vehicles', value: 32 },
    { label: 'Watches', value: 21 },
  ];

  useEffect(() => {
    if (userToken) {
      getProducts();
      return
    }
    navigation.replace('Login');
    return;
  }, []);

  useEffect(() => {
    getProducts();
  }, [orderBy, order, category, searchStr]);

  useEffect(() => {
    if (!refreshing) {
      setLoading(true);
    }
    currentPage.current = 1
    hasNextPage.current = true;
    setProducts([]);
    getProducts(true);
  }, [orderBy, order, category]);

  const onRefresh = useCallback(() => {
    currentPage.current = 1
    hasNextPage.current = true;
    setSearchStr(null);
    setOrderBy('');
    setOrder('desc');
    setRefreshing(true);
    getProducts(true);
  }, []);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: 'Home',
      headerRight: () => {
        return (
          <IconButton
            icon="plus"
            onPress={() => {
              navigation.navigate('CreateProductScreen');
            }}
          />
        );
      },
    });
  }, [navigation]);

  const getProducts = (resetProducts = false) => {
    let api_url = process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/wc/v3/products?status=publish';
    if (orderBy !== '') {
      api_url += '&orderby=' + orderBy;
    }
    if (order !== '') {
      api_url += '&order=' + order;
    }
    if (category !== 0) {
      api_url += '&category=' + category;
    }
    if (searchStr) {
      api_url += '&search=' + searchStr;
    }
    api_url += '&page='+currentPage.current;
    api_url += '&per_page=4';
    console.log({api_url})
    axios.get(api_url, {
      headers: {
        'Authorization': 'Basic ' + process.env.EXPO_PUBLIC_WOOCOMMERCE_AUTH_CODE
      }
    }).then((res) => {
      const temp_products = res.data;
      if (temp_products && temp_products.length < 4) {
        hasNextPage.current = null;
      }
      !isFirstPageReceived && setIsFirstPageReceived(true);
      if (!resetProducts) {
        setProducts([
          ...products,
          ...temp_products
        ]);
      } else {
        setProducts(temp_products);
      }
    }).catch((err) => {
      alert('Error unable to load products.')
    }).finally(()=>{
      setLoading(false);
      setRefreshing(false)
    })
  }

  function handleSearch() {
    setLoading(true)
    setOrderBy('');
    setOrder('desc');
    currentPage.current = 1
    hasNextPage.current = true;
    getProducts(true);
  }

  function handleSort() {
    setOrder((order === 'desc') ? 'asc' : 'desc');
    setOrderBy('price');
  }

  function handleSelectCategory(category_id: number) {
    setCategory(category_id);
  }

  function onProductClick(productId: any) {
    navigation.navigate('SingleProductScreen', {id: parseInt(productId)})
  }

  const ListingProductCardStyles = {
    ...ProductCardStyles.card,
    marginBottom: 16,
  }

  const products_count = (!loading && products.length) ? products.length : 0;
  let results_text = 'Showing ' + products_count + ' results';
  if (category !== 0) {
    const selectedCategory = categories.find(item => item.value === category);
    results_text += ` in ${selectedCategory.label}`
  }
  if (orderBy !== '') {
    results_text += ' ordered by ' + orderBy
  }

  const ListEndLoader = () => {
    if (hasNextPage.current != null) {
      // Show loader at the end of list when fetching next page data.
      return <ActivityIndicator size={'large'} />;
    }
  };

  const renderItem = ({item}) => {
    const product = item;
    return (
      <Pressable style={ListingProductCardStyles} onPress={() => {
        onProductClick(product.id);
      }}>
        <ProductCard product={product} />
      </Pressable>
    );
  }

  const fetchNextPage = () => {
    if (hasNextPage.current == null) {
      return;
    }
    currentPage.current = currentPage.current+1
    getProducts();
  };
  
  return (
    <View style={(theme == 'dark' ? { backgroundColor: '#000000' } : { backgroundColor: '#f2f2f2' })}>
      <View
        style={[
          (theme == 'dark' ? { backgroundColor: '#000000' } : { backgroundColor: '#f2f2f2' }),
          styles.productsFiltersContainer
        ]}
      >
        <View style={styles.searchContainer}>
          <Search onSearch={handleSearch} searchText={searchStr} setSearchText={setSearchStr} />
          {/*
          <ProductListSortFilters order={order} categories={categories} onSort={handleSort}/>
          */}
        </View>
        {/*
          <View style={styles.filterButtonsContainer}>
            <Button mode="text"
              onPress={() => {
                handleSort();
              }}
              icon={order === 'asc' ? 'sort-descending' : 'sort-ascending'}
              style={styles.priceButton}
            >
              <Text style={{ margin: 0 }}>$</Text>
            </Button>
            <Button mode="text"
              onPress={() => {
                setSelectOptionsModalShow(true);
              }}
              icon="filter"
              style={styles.priceButton}
            >
              <Text style={{ margin: 0 }}>&#9871;</Text>
            </Button>
          </View>
        */}
      </View>
      <SelectOptionsModal 
        text="Select Category" 
        visible={selectOptionsModalShow} 
        options={categories}
        defaultSelected={0}
        onConfirm={async (value) => {
          setSelectOptionsModalShow(false);
          handleSelectCategory(value);
        }}
        onCancel={() => {
          setSelectOptionsModalShow(false);
        }}
      />
      {(!loading && products.length === 0) && (
        <Text style={(theme == 'dark' ? { color: '#ffffff' } : { color: '#000000' })}>No products found.</Text>
      )}
      {(!loading && products.length !== 0) && (
        <View style={{ marginHorizontal: 8 }}>
          <Text 
            style={[
              (theme == 'dark' ? { color: '#ffffff' } : { color: '#000000' }),
              styles.resultsText
            ]}
          >{results_text}</Text>
        </View>
      )}
      {!loading && products.length ? (
        <FlatList
          data={products}
          renderItem={renderItem}
          onEndReached={fetchNextPage}
          onEndReachedThreshold={0.8}
          ListFooterComponent={ListEndLoader} 
          style={[
            (theme == 'dark' ? { backgroundColor: '#000000' } : { backgroundColor: '#f2f2f2' }),
            styles.productsList
          ]}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      ) : (
        <View style={styles.productsList}>
          {Array.from({ length: 5 }).map((_, index) => (
            <SkeletonLoader key={index} width="100%" height={64} style={styles.skeletonLoaderItem} />
          ))}
        </View>
      )}
    </View>
  );
}

export default function HomeScreen({navigation}:Props) {
  return (
    <NavigationContainer independent={true}>
      <Tab.Navigator 
        screenOptions={{ headerShown: false, tabBarActiveTintColor: 'black' }}
      >
        <Tab.Screen name="Home" component={() => {
          navigation.setOptions({ title: 'Home' });
          return HomeScreenBody(navigation);
        }}
          options={{
            tabBarLabel: 'Home',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="home" color={color} size={size} />
            ),
          }}
        />
        <Tab.Screen name="Favorites" component={() => {
          navigation.setOptions({ title: 'Favorites' });
          return FavoritesTab(navigation);
        }}
          options={{
            tabBarLabel: 'Favorites',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="heart" color={color} size={size} />
            ),
          }}
        />
        <Tab.Screen name="Profile" component={() => {
          navigation.setOptions({ title: 'Profile' });
          return ProfileTab(navigation);
        }}
          options={{
            tabBarLabel: 'Profile',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="person" color={color} size={size} />
            ),
          }}
        />
        <Tab.Screen name="ConversationsTab" component={() => {
          navigation.setOptions({ title: 'Messages' });
          return ConversationsTab(navigation);
        }}
          options={{
            tabBarLabel: 'Messages',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="chatbubbles-sharp" color={color} size={size} />
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  )
}

const styles = StyleSheet.create({
  productsFiltersContainer: {
    flexDirection: "row",
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    padding: 8,
    marginBottom: 8,
  },
  searchContainer: {
    flex: 7,
  },
  filterButtonsContainer: {
    flex: 5,
    flexDirection: "row",
    gap: 4,
  },
  priceButton: {
    backgroundColor: "#ffffff",
    borderColor: '#d8d8d8',
    borderWidth: 1,
    borderRadius: 20,
  },
  productsList: {
    marginHorizontal: 8,
  },
  resultsText: {
    fontSize: 12,
    marginBottom: 8,
  },
  skeletonLoaderItem: {
    marginBottom: 16,
  },
});
