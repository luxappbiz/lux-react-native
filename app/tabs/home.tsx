import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, useColorScheme, View, Alert, Dimensions, ScrollView, Platform, Animated } from 'react-native';
import { UserContext } from '../context/user-context';
import { ActivityIndicator, Button, Dialog, RadioButton, Text } from 'react-native-paper';
import axios from 'axios';
import RBSheet from 'react-native-raw-bottom-sheet';
import ProductCard from '@/components/ProductCard';
import Search from '@/components/Search';
import LoadingSpinner from '@/components/LoadingSpinner';
import SelectOptionsDialog from '@/components/SelectOptionsDialog';
import { breakpoints } from '@/constants/Utilities';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

export default function HomeTab({ navigation }: any) {
  const theme = useColorScheme();
  const isDark = theme === 'dark';
  const _userContext = useContext(UserContext);
  const insets = useSafeAreaInsets();
  const tabBarHeight = Platform.OS === 'ios' ? 88 : 64;
  const bottomPadding = tabBarHeight + insets.bottom + 20;
  const [loading, setLoading] = useState(true)
  const [products, setProducts] = useState([]);
  const [searchStr, setSearchStr] = useState(null);
  const [order, setOrder] = useState('desc');
  const [orderBy, setOrderBy] = useState('');
  const [category, setCategory] = useState(0);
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

  const categories = [
    { label: 'All', value: 0, icon: 'grid-outline' },
    { label: 'Real Estate', value: 33, icon: 'home-outline' },
    { label: 'Vehicles', value: 32, icon: 'car-outline' },
    { label: 'Watches', value: 21, icon: 'watch-outline' },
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
  const selectedCategory = categories.find(item => item.value === category);
  let results_text = `${products_count} ${products_count === 1 ? 'item' : 'items'}`;
  if (category !== 0 && selectedCategory) {
    results_text += ` in ${selectedCategory.label}`;
  }
  if (orderBy !== '') {
    const sortLabel = order === 'asc' ? 'Low to High' : 'High to Low';
    results_text += ` · Price: ${sortLabel}`;
  }

  const ListEndLoader = () => {
    if (hasNextPage.current != null) {
      return <ActivityIndicator size={'large'} style={{ paddingVertical: 20 }} />;
    }
  };

  const renderItem = ({ item }) => {
    const product = item;
    return (
      <View style={{ flex: 1, marginHorizontal: (width >= breakpoints.md ? 6 : 0) }}>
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
      Alert.alert('Error', 'Failed to report product. Check your internet connection and try again.');
    }).finally(() => {
      setReportModalSubmitting(false);
    });
  }

  const text_color = isDark ? '#fff' : '#000';
  const priceSort = orderBy === 'price';

  const ListHeader = () => (
    <View>
      <View style={styles.searchRow}>
        <View style={{ flex: 1 }}>
          <Search onSearch={handleSearch} searchText={searchStr} setSearchText={setSearchStr} />
        </View>
        <Pressable
          onPress={handleSort}
          style={[
            styles.iconButton,
            {
              backgroundColor: priceSort
                ? (isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.07)')
                : (isDark ? 'rgba(255,255,255,0.07)' : '#fff'),
              borderColor: priceSort
                ? (isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.12)')
                : (isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)'),
              ...Platform.select({
                ios: {
                  shadowColor: isDark ? '#000' : 'rgba(0,0,0,0.06)',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: isDark ? 0.2 : 1,
                  shadowRadius: 6,
                },
                android: { elevation: isDark ? 0 : 1 },
              }),
            }
          ]}
        >
          <Ionicons
            name={order === 'asc' ? 'arrow-up' : 'arrow-down'}
            size={16}
            color={priceSort ? (isDark ? '#fff' : '#000') : (isDark ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.45)')}
          />
          <Text style={[
            styles.iconButtonLabel,
            { color: priceSort ? (isDark ? '#fff' : '#000') : (isDark ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.45)') }
          ]}>$</Text>
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipScrollContent}
        style={styles.chipScroll}
      >
        {categories.map((cat) => {
          const isActive = category === cat.value;
          return (
            <Pressable
              key={cat.value}
              onPress={() => handleSelectCategory(cat.value)}
              style={[
                styles.chip,
                {
                  backgroundColor: isActive
                    ? (isDark ? '#fff' : '#1a1a1a')
                    : (isDark ? 'rgba(255,255,255,0.07)' : '#fff'),
                  borderColor: isActive
                    ? 'transparent'
                    : (isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)'),
                  ...Platform.select({
                    ios: {
                      shadowColor: isActive ? '#000' : (isDark ? '#000' : 'rgba(0,0,0,0.05)'),
                      shadowOffset: { width: 0, height: isActive ? 3 : 1 },
                      shadowOpacity: isActive ? 0.3 : (isDark ? 0.2 : 1),
                      shadowRadius: isActive ? 8 : 4,
                    },
                    android: { elevation: isActive ? 4 : (isDark ? 0 : 1) },
                  }),
                }
              ]}
            >
              <Ionicons
                name={cat.icon as any}
                size={15}
                color={isActive ? (isDark ? '#0a0a0f' : '#fff') : (isDark ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.4)')}
              />
              <Text style={[
                styles.chipText,
                { color: isActive ? (isDark ? '#0a0a0f' : '#fff') : (isDark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.6)') }
              ]}>
                {cat.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {(!loading && products.length !== 0) && (
        <View style={styles.resultsContainer}>
          <Text style={[
            styles.resultsText,
            { color: isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)' }
          ]}>
            {results_text}
          </Text>
        </View>
      )}
    </View>
  );

  return (
    <View style={[
      styles.mainContainer,
      { backgroundColor: isDark ? '#0a0a0f' : '#f2f3f7' }
    ]}>
      {loading ? (
        <View>
          <ListHeader />
          <LoadingSpinner />
        </View>
      ) : products.length === 0 ? (
        <View>
          <ListHeader />
          <View style={[
            styles.emptyState,
            {
              backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : '#fff',
              ...Platform.select({
                ios: {
                  shadowColor: isDark ? '#000' : 'rgba(0,0,0,0.06)',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: isDark ? 0.2 : 1,
                  shadowRadius: 8,
                },
                android: { elevation: isDark ? 0 : 2 },
              }),
            }
          ]}>
            <View style={[
              styles.emptyIconContainer,
              { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)' }
            ]}>
              <Ionicons
                name="search-outline"
                size={32}
                color={isDark ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.35)'}
              />
            </View>
            <Text style={[styles.emptyTitle, { color: text_color }]}>
              No items found
            </Text>
            <Text style={[styles.emptySubtitle, { color: isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)' }]}>
              Try adjusting your search or filters
            </Text>
          </View>
        </View>
      ) : (
        <FlatList
          data={products}
          renderItem={renderItem}
          onEndReached={fetchNextPage}
          onEndReachedThreshold={0.8}
          ListHeaderComponent={ListHeader}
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
          contentContainerStyle={[styles.productsListContent, { paddingBottom: bottomPadding }]}
        />
      )}

      <RBSheet
        ref={refRBSheet}
        useNativeDriver={false}
        customStyles={{
          wrapper: {
            backgroundColor: 'rgba(0,0,0,0.5)',
          },
          draggableIcon: {
            backgroundColor: isDark ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.15)',
            width: 36,
          },
          container: {
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            backgroundColor: isDark ? '#1a1a24' : '#fff',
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
        <View style={styles.bottomSheetContent}>
          <Pressable
            onPress={() => {
              refRBSheet?.current?.close()
              setReportModalVisible(true)
            }}
            style={[
              styles.sheetItem,
              {
                backgroundColor: isDark ? 'rgba(239,68,68,0.08)' : 'rgba(239,68,68,0.04)',
                borderColor: isDark ? 'rgba(239,68,68,0.15)' : 'rgba(239,68,68,0.1)',
              }
            ]}
          >
            <View style={[styles.sheetItemIconContainer, { backgroundColor: 'rgba(239,68,68,0.1)' }]}>
              <Ionicons name="flag-outline" size={18} color="#ef4444" />
            </View>
            <Text style={[styles.sheetItemText, { color: text_color }]}>Report Product</Text>
            <Ionicons
              name="chevron-forward"
              size={16}
              color={isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.25)'}
              style={{ marginLeft: 'auto' }}
            />
          </Pressable>
        </View>
      </RBSheet>
      <Dialog
        visible={reportModalVisible}
        onDismiss={() => {
          setReportModalVisible(false)
        }}>
        <Dialog.Title>Report</Dialog.Title>
        <Dialog.Content>
          <RadioButton.Group onValueChange={value => setReportModalSelectedValue(value)} value={reportModalSelectedValue}>
            <RadioButton.Item label="Violent or repulsive content" value="violent-or-repulsive-content" />
            <RadioButton.Item label="Hateful or abusive content" value="hateful-or-abusive-content" />
            <RadioButton.Item label="Misinformation" value="misinformation" />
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
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingTop: 12,
  },
  iconButton: {
    width: 48,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 2,
  },
  iconButtonLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
  chipScroll: {
    marginTop: 14,
  },
  chipScrollContent: {
    paddingHorizontal: 12,
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  resultsContainer: {
    paddingHorizontal: 14,
    paddingTop: 16,
    paddingBottom: 4,
  },
  resultsText: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  productsList: {
    flex: 1,
    marginBottom: 96,
  },
  productsListContent: {
    flexGrow: 1,
    rowGap: 16,
    columnGap: 12,
    paddingHorizontal: 12,
    paddingTop: 4,
  },
  emptyState: {
    marginHorizontal: 12,
    marginTop: 24,
    padding: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 14,
    fontWeight: '400',
  },
  bottomSheetContent: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  sheetItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  sheetItemIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetItemText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
