import React, { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, useColorScheme, View, Alert, Dimensions, ImageBackground } from 'react-native';
import { UserContext } from '../context/user-context';
import { ActivityIndicator, Button, Card, Dialog, IconButton, List, Menu, Modal, RadioButton, Text } from 'react-native-paper';
import axios from 'axios';
import RBSheet from 'react-native-raw-bottom-sheet';
import ProductCard from '@/components/ProductCard';
import Search from '@/components/Search';
import LoadingSpinner from '@/components/LoadingSpinner';
import SelectOptionsDialog from '@/components/SelectOptionsDialog';
import { breakpoints } from '@/constants/Utilities';
import { BlurView } from 'expo-blur';

const { width } = Dimensions.get('window');

export default function HomeTab({ navigation }: any) {
  const theme = useColorScheme();
  const _userContext = useContext(UserContext);
  const [loading, setLoading] = useState(true)
  const [products, setProducts] = useState([]);
  const [searchStr, setSearchStr] = useState(null);
  const [order, setOrder] = useState('desc');
  const [orderBy, setOrderBy] = useState('');
  const [category, setCategory] = useState(0); // category id
  const [refreshing, setRefreshing] = useState(false);
  const [categoriesDialogShow, setCategoriesDialogShow] = useState(false);
  const hasNextPage = useRef(false);
  const currentPage = useRef(1);
  const [isFirstPageReceived, setIsFirstPageReceived] = useState(false);
  const refRBSheet = useRef();
  const [selectedProductForBottomSheet, setSelectedProductForBottomSheet] = useState();
  const [reportModalVisible, setReportModalVisible] = useState(false);
  const [reportModalSelectedValue, setReportModalSelectedValue] = useState('');
  const [reportModalSubmitting, setReportModalSubmitting] = useState(false);

  // To do: Get categories from '/wp-json/wc/v3/products/categories'
  const categories = [
    { label: 'All Categories', value: 0 },
    { label: 'Real Estate', value: 33 },
    { label: 'Vehicles', value: 32 },
    { label: 'Watches', value: 21 },
  ];

  useEffect(() => {
    navigation.replace('Login');
    return;
  }, []);

  useEffect(() => {
    if (_userContext.user && _userContext.user.user_login && _userContext.userApplicationPassword) {
      getProducts();
    }
  }, [_userContext, _userContext.user]);

  useEffect(() => {
    if (refreshing) {
      getProducts(true);
    }
  }, [refreshing]);

  useEffect(() => {
    if (!refreshing) {
      setLoading(true);
    }
    currentPage.current = 1
    hasNextPage.current = true;
    if (!refreshing) {
      getProducts(true);
    }
  }, [orderBy, order, category]);

  const onRefresh = useCallback(() => {
    currentPage.current = 1
    hasNextPage.current = true;
    setRefreshing(true);
  }, []);

  const getProducts = (resetProducts = false) => {
    if (!_userContext.user || !_userContext.user.user_login || !_userContext.userApplicationPassword) {
      return
    }
    // Exclude membership product id : 482
    let api_url = process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/wc/v3/products?status=publish&exclude=482';
    console.log(api_url)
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
    api_url += '&page=' + currentPage.current;
    if (width >= breakpoints.md) {
      api_url += '&per_page=12';
    } else {
      api_url += '&per_page=4';
    }
    axios.get(api_url, {
      headers: {
        'Authorization': 'Basic ' + btoa(_userContext.user.user_login + ":" + _userContext.userApplicationPassword)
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
        stopLoading();
      } else {
        setProducts(temp_products);
        stopLoading();
      }
    }).catch((err) => {
      console.log(err)
      // To Do: Investigate this alert was appearing even though it eventually succeeds in fetching
      // Alert.alert('Error', 'Failed to fetch products.');
      // stopLoading();
    })
      .finally(() => {
        stopLoading();
      });
  }

  function stopLoading() {
    setLoading(false);
    setRefreshing(false);
  }

  function handleSearch() {
    currentPage.current = 1
    hasNextPage.current = true;
    setLoading(true)
    setOrderBy('');
    setOrder('desc');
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
    navigation.navigate('SingleProductScreen', { id: parseInt(productId) })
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
  
  const renderItem = ({ item }) => {
    const product = item;
    return (
      <View style={{ flex: 1, marginHorizontal: (width >= breakpoints.md ? 4 : 0) }}>
        <ProductCard
          product={product}
          key={product.id}
          onProductClick={onProductClick}
          onMoreOptionClick={(productId) => {
            setSelectedProductForBottomSheet(productId)
            refRBSheet?.current?.open()
          }}
          currentUser={_userContext.user}
        />
      </View>
    );
  }

  const fetchNextPage = () => {
    if (hasNextPage.current == null || loading) {
      return;
    }
    currentPage.current = currentPage.current + 1
    getProducts();
  };

  const reportProduct = () => {
    if (reportModalSelectedValue == '') {
      setReportModalVisible(false);
      return false;
    }
    setReportModalSubmitting(true);
    // console.log({
    //   product_id:selectedProductForBottomSheet,
    //   report_reason:reportModalSelectedValue
    // })
    axios({
      url: process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/lux/v1/report-product/',
      method: 'POST',
      data: {
        product_id: selectedProductForBottomSheet,
        report_reason: reportModalSelectedValue
      },
      headers: {
        "Content-Type": "multipart/form-data",
        'Authorization': 'Basic ' + btoa(_userContext.user.user_login + ":" + _userContext.userApplicationPassword)
      },
    }).then((res) => {
      Alert.alert('Success', 'Product reported.');
      setReportModalVisible(false);
      setReportModalSelectedValue('');
    }).catch((err) => {
      // console.log(err.response.data)
      Alert.alert('Error', 'Failed to report product. Check your internet connection and try again.');
    }).finally(() => {
      setReportModalSubmitting(false);
    });
  }

  const text_color = (theme == 'dark' ? '#fff' : '#000');

  return (
    <View style={[
      styles.mainContainer,
      { backgroundColor: theme === 'dark' ? '#0a0a0f' : '#f0f2f5' }
    ]}>
      <BlurView
        intensity={theme === 'dark' ? 30 : 50}
        tint={theme === 'dark' ? 'dark' : 'light'}
        style={[
          styles.glassSearchBar,
          {
            backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.6)',
            borderColor: theme === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.06)',
          }
        ]}
      >
        <View style={styles.searchContainer}>
          <Search onSearch={handleSearch} searchText={searchStr} setSearchText={setSearchStr} />
        </View>
        <View style={styles.filterButtonsContainer}>
          <Pressable
            onPress={handleSort}
            style={[
              styles.glassButton,
              {
                backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
                borderColor: theme === 'dark' ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.08)',
              }
            ]}
          >
            <Text style={[styles.glassButtonText, { color: text_color }]}>
              {order === 'asc' ? '↑' : '↓'} $
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setCategoriesDialogShow(true)}
            style={[
              styles.glassButton,
              {
                backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
                borderColor: theme === 'dark' ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.08)',
              }
            ]}
          >
            <Text style={[styles.glassButtonText, { color: text_color }]}>⚙</Text>
          </Pressable>
        </View>
      </BlurView>

      {(!loading && products.length === 0) && (
        <BlurView
          intensity={25}
          tint={theme === 'dark' ? 'dark' : 'light'}
          style={[
            styles.glassEmptyState,
            {
              backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.7)',
              borderColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
            }
          ]}
        >
          <Text style={[styles.emptyStateText, { color: text_color }]}>
            No products found
          </Text>
        </BlurView>
      )}

      {(!loading && products.length !== 0) && (
        <View style={styles.resultsContainer}>
          <Text style={[
            styles.resultsText,
            { color: theme === 'dark' ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)' }
          ]}>
            {results_text}
          </Text>
        </View>
      )}

      {loading ? (
        <LoadingSpinner />
      ) : (
        <FlatList
          data={products}
          renderItem={renderItem}
          onEndReached={fetchNextPage}
          onEndReachedThreshold={0.8}
          ListFooterComponent={ListEndLoader}
          style={styles.productsList}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={text_color}
            />
          }
          numColumns={width >= breakpoints.md ? 3 : 1}
          contentContainerStyle={styles.productsListContent}
        />
      )}

      <RBSheet
        ref={refRBSheet}
        useNativeDriver={false}
        customStyles={{
          wrapper: {
            backgroundColor: 'rgba(0,0,0,0.4)',
          },
          draggableIcon: {
            backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)',
            width: 40,
          },
          container: {
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            backgroundColor: 'transparent',
            overflow: 'hidden',
          },
        }}
        customModalProps={{
          animationType: 'slide',
          statusBarTranslucent: true,
        }}
        height={140}
        customAvoidingViewProps={{
          enabled: false,
        }}>
        <BlurView
          intensity={80}
          tint={theme === 'dark' ? 'dark' : 'light'}
          style={styles.glassBottomSheet}
        >
          <Pressable
            onPress={() => {
              refRBSheet?.current?.close()
              setReportModalVisible(true)
            }}
            style={[
              styles.glassSheetItem,
              {
                backgroundColor: theme === 'dark' ? 'rgba(15,15,20,0.95)' : 'rgba(240,240,245,0.95)',
                borderColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)',
              }
            ]}
          >
            <Text style={[styles.sheetItemIcon, { color: '#ff6b6b' }]}>⚑</Text>
            <Text style={[styles.sheetItemText, { color: text_color }]}>Report Product</Text>
          </Pressable>
        </BlurView>
      </RBSheet>
      <Dialog
        visible={reportModalVisible}
        onDismiss={() => {
          setReportModalVisible(false)
        }}>
        <Dialog.Title>Report</Dialog.Title>
        <Dialog.Content>
          <RadioButton.Group onValueChange={value => setReportModalSelectedValue(value)} value={reportModalSelectedValue}>
            {/*<RadioButton.Item label="Sexual content" value="sexual-content" />*/}
            <RadioButton.Item label="Violent or repulsive content" value="violent-or-repulsive-content" />
            <RadioButton.Item label="Hateful or abusive content" value="hateful-or-abusive-content" />
            <RadioButton.Item label="Misinformation" value="misinformation" />
            {/*<RadioButton.Item label="Child abuse" value="child-abuse" />*/}
            {/*<RadioButton.Item label="Promotes terrorism" value="promotes-terrorism" />*/}
            <RadioButton.Item label="Spam or misleading" value="spam-or-misleading" />
            <RadioButton.Item label="Duplicate" value="duplicate" />
          </RadioButton.Group>
        </Dialog.Content>
        <Dialog.Actions>
          <Button
            disabled={reportModalSubmitting}
            onPress={() => {
              setReportModalVisible(false)
            }}>Cancel</Button>
          <Button
            disabled={reportModalSubmitting}
            onPress={() => {
              reportProduct()
            }}>Ok</Button>
        </Dialog.Actions>
      </Dialog>
      <SelectOptionsDialog
        title="Select Category"
        visible={categoriesDialogShow}
        options={categories}
        defaultSelected={0}
        onConfirm={async (value) => {
          setCategoriesDialogShow(false);
          handleSelectCategory(value);
        }}
        onCancel={() => {
          setCategoriesDialogShow(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    minHeight: '100%',
  },
  glassSearchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    marginHorizontal: 12,
    marginTop: 8,
    marginBottom: 12,
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
  },
  searchContainer: {
    flex: 1,
  },
  filterButtonsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  glassButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  glassButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  glassEmptyState: {
    margin: 12,
    padding: 32,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: '500',
  },
  resultsContainer: {
    marginHorizontal: 16,
    marginBottom: 8,
  },
  resultsText: {
    fontSize: 13,
    fontWeight: '500',
  },
  productsList: {
    flex: 1,
    marginHorizontal: 12,
    marginBottom: 96,
  },
  productsListContent: {
    flexGrow: 1,
    rowGap: 12,
    columnGap: 12,
    paddingBottom: 24,
  },
  glassBottomSheet: {
    flex: 1,
    padding: 16,
    paddingTop: 8,
  },
  glassSheetItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },
  sheetItemIcon: {
    fontSize: 20,
  },
  sheetItemText: {
    fontSize: 16,
    fontWeight: '500',
  },
});
