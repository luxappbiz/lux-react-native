import React, { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, useColorScheme, View, Alert, Dimensions } from 'react-native';
import { UserContext } from '../context/user-context';
import { ActivityIndicator, Dialog, RadioButton, List, IconButton } from 'react-native-paper';
import axios from 'axios';
import RBSheet from 'react-native-raw-bottom-sheet';
import ProductCard from '@/components/ProductCard';
import Search from '@/components/Search';
import LoadingSpinner from '@/components/LoadingSpinner';
import SelectOptionsDialog from '@/components/SelectOptionsDialog';
import ModernText from '@/components/ModernText';
import ModernView from '@/components/ModernView';
import ModernButton from '@/components/ModernButton';
import { breakpoints } from '@/constants/Utilities';
import { getThemeColors } from '@/constants/Colors';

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

  const theme_colors = getThemeColors(theme);
  const isDark = theme === 'dark';

  return (
    <ModernView
      variant="background"
      style={[
        styles.container,
        { backgroundColor: theme_colors.background },
      ]}
    >
      {/* Filter Section */}
      <ModernView
        variant="surface"
        style={[
          styles.filterSection,
          {
            backgroundColor: isDark ? theme_colors.surfaceVariant : theme_colors.surface,
          },
        ]}
        paddingHorizontal={12}
        paddingVertical={12}
        gap={12}
      >
        <Search onSearch={handleSearch} searchText={searchStr} setSearchText={setSearchStr} />
        
        <View style={styles.sortFilterButtons}>
          <IconButton
            icon={order === 'asc' ? 'sort-descending' : 'sort-ascending'}
            mode="outlined"
            onPress={handleSort}
            style={styles.filterButton}
            size={24}
          />
          <IconButton
            icon="filter-outline"
            mode="outlined"
            onPress={() => setCategoriesDialogShow(true)}
            style={styles.filterButton}
            size={24}
          />
        </View>
      </ModernView>

      {/* Results Section */}
      {(!loading && products.length !== 0) && (
        <ModernView variant="none" paddingHorizontal={12} paddingVertical={8}>
          <ModernText
            variant="labelMedium"
            color="onSurfaceVariant"
            weight="medium"
          >
            {results_text}
          </ModernText>
        </ModernView>
      )}

      {/* Empty State */}
      {(!loading && products.length === 0) && (
        <ModernView
          variant="none"
          style={styles.emptyState}
        >
          <ModernText
            variant="bodyLarge"
            color="onSurface"
            align="center"
            weight="medium"
          >
            No products found
          </ModernText>
          <ModernText
            variant="bodyMedium"
            color="onSurfaceVariant"
            align="center"
            style={{ marginTop: 8 }}
          >
            Try adjusting your search or filters
          </ModernText>
        </ModernView>
      )}

      {/* Products List */}
      {loading ? (
        <LoadingSpinner />
      ) : (
        <FlatList
          data={products}
          renderItem={renderItem}
          onEndReached={fetchNextPage}
          onEndReachedThreshold={0.8}
          ListFooterComponent={ListEndLoader}
          style={[
            { backgroundColor: theme_colors.background },
            styles.productsList,
          ]}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={theme_colors.primary}
            />
          }
          numColumns={width >= breakpoints.md ? '3' : '1'}
          contentContainerStyle={{
            flexGrow: 1,
            rowGap: 8,
            columnGap: 16,
            paddingHorizontal: 8,
          }}
        />
      )}
      <RBSheet
        ref={refRBSheet}
        useNativeDriver={false}
        customStyles={{
          wrapper: {
            backgroundColor: 'transparent',
          },
          draggableIcon: {
            backgroundColor: '#000',
          },
        }}
        customModalProps={{
          animationType: 'slide',
          statusBarTranslucent: true,
        }}
        height={100}
        customAvoidingViewProps={{
          enabled: false,
        }}>
        <View
          style={{
            backgroundColor: theme_colors.background,
            flex: 1,
            paddingHorizontal: 12
          }}>
          <List.Section>
            <List.Item
              title="Report"
              left={() => <List.Icon icon="flag" />}
              onPress={() => {
                refRBSheet?.current?.close()
                setReportModalVisible(true)
              }}
            />
          </List.Section>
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
    </ModernView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  filterSection: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.12)',
  },
  sortFilterButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  filterButton: {
    marginHorizontal: 0,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  productsList: {
    flex: 1,
    marginBottom: 96,
  },
  searchContainer: {
    flex: 1,
  },
});
