import { RootStackParamList } from '@/constants/RootStackParamList';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import axios from 'axios';
import { useContext, useEffect, useState, useLayoutEffect, useRef } from 'react';
import { StyleSheet, Pressable, View, useColorScheme, ScrollView, Alert, Platform, Dimensions } from 'react-native';
import { Button, Dialog, Text, TextInput, IconButton } from 'react-native-paper';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'react-native';
import { UserContext } from '@/app/context/user-context';
import SelectOptionsModal from '@/components/SelectOptionsModal';
import SkeletonLoader from '@/components/SkeletonLoader';
import React from 'react';
import { PaperSelect } from 'react-native-paper-select';
import { Ionicons } from '@expo/vector-icons';
import LoadingSpinner from '@/components/LoadingSpinner';

type Props = NativeStackScreenProps<RootStackParamList, 'EditProductScreen'>;

const GALLERY_SIZE = (Dimensions.get('window').width - 24 - 24 - 10) / 3;

export default function EditProductScreen({route, navigation}:Props) {
  const theme = useColorScheme();
  const isDark = theme === 'dark';
  const _userContext = useContext(UserContext);

  const [loading, setLoading] = useState(false);
  const [selectOptionsModalShow, setSelectOptionsModalShow] = useState(false);
  const [thumbnail, setThumbnail] = useState({}) as any;
  const [deletedThumbnail, setDeletedThumbnail] = useState('');
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [creatingProduct, setCreatingProduct] = useState(false);
  const [category, setCategory] = useState() as any;
  const [categoryName, setCategoryName] = useState(null);
  const [galleryImages, setGalleryImages] = useState([]) as any;
  const [galleryImageDialogueImageId, setGalleryImageDialogueImageId] = useState(null);
  const [imageIds, setImageIds] = useState([]);

  const [mileage, setMileage] = useState('');
  const [horsepower, setHorsepower] = useState('');
  const [interiorColor, setInteriorColor] = useState('');
  const [exteriorColor, setExteriorColor] = useState('');
  const [year, setYear] = useState('');
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [transmissionType, setTransmissionType] = useState('');

  const [yearOptions] = useState(
    Array.from({ length: 50 }, (_, i) => ({
      _id: `${i}`,
      value: `${new Date().getFullYear() - i}`
    }))
  );
  const [yearData, setYearData] = useState({
    value: '',
    list: yearOptions,
    selectedList: [],
    error: '',
  });
  const yearSelectRef = useRef();

  const transmissionOptions = [
    { _id: '1', value: 'Automatic' },
    { _id: '2', value: 'Manual' },
    { _id: '3', value: 'CVT' },
    { _id: '4', value: 'Dual-Clutch' },
    { _id: '5', value: 'Tiptronic' }
  ];
  const [transmissionData, setTransmissionData] = useState({
    value: '',
    list: transmissionOptions,
    selectedList: [],
    error: '',
  });
  const transmissionSelectRef = useRef();

  const categories = [
    { label: 'Real Estate', value: 33, icon: 'home-outline' },
    { label: 'Vehicles', value: 32, icon: 'car-outline' },
    { label: 'Watches', value: 21, icon: 'watch-outline' },
  ];

  const hideGalleryImageDialogue = () => {
    setGalleryImageDialogueImageId(null);
  }

  useEffect(() => {
    getProduct();
  }, []);

  useEffect(() => {
    let _selectedCategory = categories.find((c) => c.value == category);
    if (_selectedCategory) {
      setCategoryName(_selectedCategory.label);
    }
  }, [category]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <IconButton
          icon='eye-outline'
          onPress={() => navigation.navigate('SingleProductScreen', {id: parseInt(route.params?.id)})}
        />
      ),
    });
  }, [navigation]);

  const getProduct = () => {
    setLoading(true);
    axios.get(process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/wc/v3/products/' + route.params?.id, {
      headers: {
        'Authorization': 'Basic ' + btoa(_userContext.user.user_login + ":" + _userContext.userApplicationPassword)
      }
    }).then((res) => {
      setName(res.data.name);
      setPrice(res.data.regular_price);
      setThumbnail({ uri: res.data.images[0] });
      setImageIds(res.data.images_ids);
      if (res.data.categories && res.data.categories[0]) {
        setCategory({
          label: res.data.categories[0]['name'],
          value: res.data.categories[0]['id']
        });
        setCategoryName(res.data.categories[0]['name']);
      }
      navigation.setOptions({ title: res.data.name });
      const _galleryImages = [];
      for (let i = 1; i < res.data.images.length; i++) {
        _galleryImages.push({
          uri: res.data.images[i],
          isExisting: true
        });
      }
      setGalleryImages(_galleryImages);
    }).catch(err => {
      Alert.alert('Error', err.message);
    }).finally(() => {
      setLoading(false);
    });
  }

  const updateProductWithImage = async () => {
    if (!thumbnail || !name || !price) {
      Alert.alert('Error', 'Name, Price and Image are required.');
      return;
    }
    setCreatingProduct(true);
    const newProductFormData = new FormData() as any;
    newProductFormData.append("id", route.params?.id);
    newProductFormData.append("title", name);
    newProductFormData.append("regular_price", price);
    newProductFormData.append("category_id", category);
    newProductFormData.append("mileage", mileage);
    newProductFormData.append("horsepower", horsepower);
    newProductFormData.append("interiorColor", interiorColor);
    newProductFormData.append("exteriorColor", exteriorColor);
    newProductFormData.append("year", year);
    newProductFormData.append("make", make);
    newProductFormData.append("model", model);
    newProductFormData.append("transmissionType", transmissionType);

    if (thumbnail.fileName) {
      newProductFormData.append("thumbnail", {
        uri: thumbnail.uri,
        type: thumbnail.mimeType,
        name: thumbnail.fileName,
      });
    }
    for (let i = 0; i < galleryImages.length; i++) {
      const image = galleryImages[i];
      if (!image.isExisting) {
        newProductFormData.append(`gallery_images[${i}]`, {
          uri: image.uri,
          type: image.mimeType,
          name: image.fileName,
        });
      }
      if (image.markAsDeleted) {
        newProductFormData.append(`deleted_gallery_image_ids[${i}]`, imageIds[image.uri]);
      }
    }
    if (deletedThumbnail) {
      newProductFormData.append(`deleted_gallery_image_ids[${(galleryImages.length + 1)}]`, deletedThumbnail);
    }
    axios({
      url: process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/lux/v1/update-product/',
      method: 'POST',
      data: newProductFormData,
      headers: {
        "Content-Type": "multipart/form-data",
        'Authorization': 'Basic ' + btoa(_userContext.user.user_login + ":" + _userContext.userApplicationPassword)
      },
    }).then((res) => {
      Alert.alert('Success', 'Product updated.');
    }).catch((err) => {
      console.log(err.response.data);
      Alert.alert('Error', 'Failed to update product. Check your internet connection and try again.');
    }).finally(() => {
      setCreatingProduct(false);
    });
  }

  const selectImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Error', 'Media library access is required.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });
    if (!result.canceled) {
      setThumbnail(result.assets[0]);
    }
  };

  const selectGalleryImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Error', 'Media library access is required.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });
    if (result.canceled) return;
    const _galleryImages = [...galleryImages];
    _galleryImages.push(result.assets[0]);
    setGalleryImages(_galleryImages);
  };

  function handleSelectCategory(category_id: number) {
    setCategory(category_id);
  }

  function removeGalleryImage() {
    const _galleryImages = [...galleryImages];
    if (_galleryImages[galleryImageDialogueImageId].fileName) {
      _galleryImages.splice(galleryImageDialogueImageId, 1);
    } else {
      _galleryImages[galleryImageDialogueImageId].markAsDeleted = true;
    }
    setGalleryImageDialogueImageId(null);
    setGalleryImages(_galleryImages);
  }

  const textColor = isDark ? '#fff' : '#1a1a1a';
  const cardBg = isDark ? '#16161e' : '#fff';
  const inputBg = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)';
  const borderColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';
  const mutedText = isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)';

  const inputTheme = {
    colors: {
      primary: isDark ? '#fff' : '#1a1a1a',
      onSurfaceVariant: mutedText,
      surfaceVariant: inputBg,
    },
    roundness: 12,
  };

  if (loading) {
    return (
      <View style={[styles.screen, { backgroundColor: isDark ? '#0a0a0f' : '#f2f3f7' }]}>
        <LoadingSpinner />
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: isDark ? '#0a0a0f' : '#f2f3f7' }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Pressable onPress={selectImage}>
          {(thumbnail && thumbnail.uri) ? (
            <View style={[styles.imageCard, { backgroundColor: cardBg, ...cardShadow(isDark) }]}>
              <Image
                style={styles.thumbnailImage}
                source={{ uri: thumbnail.uri }}
                resizeMode="cover"
              />
              <Pressable
                onPress={() => {
                  if (!deletedThumbnail) {
                    setDeletedThumbnail(imageIds[thumbnail.uri]);
                  }
                  setThumbnail(null);
                }}
                style={[styles.removeImageBtn, { backgroundColor: isDark ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0.5)' }]}
              >
                <Ionicons name="close" size={18} color="#fff" />
              </Pressable>
            </View>
          ) : (
            <View style={[
              styles.imagePlaceholder,
              {
                backgroundColor: cardBg,
                borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)',
                ...cardShadow(isDark),
              }
            ]}>
              <View style={[styles.imagePlaceholderIcon, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)' }]}>
                <Ionicons name="camera-outline" size={32} color={mutedText} />
              </View>
              <Text style={[styles.imagePlaceholderTitle, { color: textColor }]}>
                Add Cover Photo
              </Text>
              <Text style={[styles.imagePlaceholderSub, { color: mutedText }]}>
                Tap to upload
              </Text>
            </View>
          )}
        </Pressable>
        <View style={[styles.section, { backgroundColor: cardBg, ...cardShadow(isDark) }]}>
          <Text style={[styles.sectionTitle, { color: textColor }]}>Details</Text>
          <TextInput
            label="Product Name"
            value={name}
            onChangeText={setName}
            mode="flat"
            style={[styles.input, { backgroundColor: inputBg }]}
            theme={inputTheme}
            textColor={textColor}
            underlineColor="transparent"
            activeUnderlineColor={isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)'}
          />
          <TextInput
            label="Price"
            value={price}
            keyboardType="numeric"
            onChangeText={text => setPrice(text.replace(/[^0-9]/g, ''))}
            left={<TextInput.Icon icon="currency-usd" />}
            maxLength={10}
            mode="flat"
            style={[styles.input, { backgroundColor: inputBg }]}
            theme={inputTheme}
            textColor={textColor}
            underlineColor="transparent"
            activeUnderlineColor={isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)'}
          />
        </View>

        <View style={[styles.section, { backgroundColor: cardBg, ...cardShadow(isDark) }]}>
          <Text style={[styles.sectionTitle, { color: textColor }]}>Category</Text>
          <View style={styles.categoryChips}>
            {categories.map((cat) => {
              const isActive = category === cat.value;
              return (
                <Pressable
                  key={cat.value}
                  onPress={() => handleSelectCategory(cat.value)}
                  style={[
                    styles.categoryChip,
                    {
                      backgroundColor: isActive
                        ? (isDark ? '#fff' : '#1a1a1a')
                        : (isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)'),
                      borderColor: isActive
                        ? 'transparent'
                        : borderColor,
                    }
                  ]}
                >
                  <Ionicons
                    name={cat.icon as any}
                    size={16}
                    color={isActive ? (isDark ? '#0a0a0f' : '#fff') : mutedText}
                  />
                  <Text style={[
                    styles.categoryChipText,
                    { color: isActive ? (isDark ? '#0a0a0f' : '#fff') : (isDark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.6)') }
                  ]}>
                    {cat.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <SelectOptionsModal
            text="Select Category"
            visible={selectOptionsModalShow}
            options={categories}
            defaultSelected={category ? category : { 'value': 0 }}
            onConfirm={(value) => {
              handleSelectCategory(value);
              setSelectOptionsModalShow(false);
            }}
            onCancel={() => {
              setSelectOptionsModalShow(false);
            }}
          />
        </View>

        {category === 32 && (
          <View style={[styles.section, { backgroundColor: cardBg, ...cardShadow(isDark) }]}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>Vehicle Details</Text>

            <View style={styles.inputRow}>
              <View style={{ flex: 1 }}>
                <TextInput
                  label="Mileage"
                  value={mileage}
                  onChangeText={setMileage}
                  keyboardType="numeric"
                  mode="flat"
                  style={[styles.input, { backgroundColor: inputBg }]}
                  theme={inputTheme}
                  textColor={textColor}
                  underlineColor="transparent"
                  activeUnderlineColor={isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)'}
                />
              </View>
              <View style={{ flex: 1 }}>
                <TextInput
                  label="Horsepower"
                  value={horsepower}
                  onChangeText={setHorsepower}
                  keyboardType="numeric"
                  mode="flat"
                  style={[styles.input, { backgroundColor: inputBg }]}
                  theme={inputTheme}
                  textColor={textColor}
                  underlineColor="transparent"
                  activeUnderlineColor={isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)'}
                />
              </View>
            </View>

            <View style={styles.inputRow}>
              <View style={{ flex: 1 }}>
                <TextInput
                  label="Make"
                  value={make}
                  onChangeText={setMake}
                  mode="flat"
                  style={[styles.input, { backgroundColor: inputBg }]}
                  theme={inputTheme}
                  textColor={textColor}
                  underlineColor="transparent"
                  activeUnderlineColor={isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)'}
                />
              </View>
              <View style={{ flex: 1 }}>
                <TextInput
                  label="Model"
                  value={model}
                  onChangeText={setModel}
                  mode="flat"
                  style={[styles.input, { backgroundColor: inputBg }]}
                  theme={inputTheme}
                  textColor={textColor}
                  underlineColor="transparent"
                  activeUnderlineColor={isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)'}
                />
              </View>
            </View>
            <View style={styles.inputRow}>
              <View style={{ flex: 1 }}>
                <TextInput
                  label="Interior Color"
                  value={interiorColor}
                  onChangeText={setInteriorColor}
                  mode="flat"
                  style={[styles.input, { backgroundColor: inputBg }]}
                  theme={inputTheme}
                  textColor={textColor}
                  underlineColor="transparent"
                  activeUnderlineColor={isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)'}
                />
              </View>
              <View style={{ flex: 1 }}>
                <TextInput
                  label="Exterior Color"
                  value={exteriorColor}
                  onChangeText={setExteriorColor}
                  mode="flat"
                  style={[styles.input, { backgroundColor: inputBg }]}
                  theme={inputTheme}
                  textColor={textColor}
                  underlineColor="transparent"
                  activeUnderlineColor={isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)'}
                />
              </View>
            </View>
            <View style={{ marginTop: 4 }}>
              <PaperSelect
                inputRef={yearSelectRef}
                label="Select Year"
                value={yearData.value}
                onSelection={(value: any) => {
                  setYearData({
                    ...yearData,
                    value: value.text,
                    selectedList: value.selectedList,
                    error: '',
                  });
                  setYear(value.text);
                }}
                arrayList={[...yearData.list]}
                selectedArrayList={[...yearData.selectedList]}
                errorText={yearData.error}
                multiEnable={false}
                hideSearchBox={true}
                textInputMode="outlined"
              />
            </View>
            <PaperSelect
              inputRef={transmissionSelectRef}
              label="Transmission Type"
              value={transmissionData.value}
              onSelection={(value: any) => {
                setTransmissionData({
                  ...transmissionData,
                  value: value.text,
                  selectedList: value.selectedList,
                  error: '',
                });
                setTransmissionType(value.text);
              }}
              arrayList={[...transmissionData.list]}
              selectedArrayList={[...transmissionData.selectedList]}
              errorText={transmissionData.error}
              multiEnable={false}
              hideSearchBox={true}
              textInputMode="outlined"
            />
          </View>
        )}

        <View style={[styles.section, { backgroundColor: cardBg, ...cardShadow(isDark) }]}>
          <Text style={[styles.sectionTitle, { color: textColor }]}>Gallery</Text>
          <Text style={[styles.sectionSub, { color: mutedText }]}>Add additional photos of your product</Text>
          <View style={styles.gallery}>
            {galleryImages.map((galleryImage: any, galleryImageId: number) => {
              if (galleryImage.markAsDeleted) return null;
              return (
                <Pressable
                  key={galleryImageId}
                  onPress={() => setGalleryImageDialogueImageId(galleryImageId)}
                  style={[styles.galleryItem, { borderColor }]}
                >
                  <Image
                    source={{ uri: galleryImage.uri }}
                    style={styles.galleryImage}
                    resizeMode="cover"
                  />
                </Pressable>
              );
            })}
            <Pressable
              onPress={selectGalleryImage}
              style={[
                styles.galleryItem,
                styles.galleryAddItem,
                {
                  borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.1)',
                  backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.02)',
                }
              ]}
            >
              <Ionicons name="add" size={24} color={mutedText} />
            </Pressable>
          </View>
        </View>
        <Pressable
          onPress={updateProductWithImage}
          disabled={creatingProduct}
          style={[
            styles.submitButton,
            {
              backgroundColor: isDark ? '#fff' : '#1a1a1a',
              opacity: creatingProduct ? 0.6 : 1,
            }
          ]}
        >
          {creatingProduct ? (
            <Text style={[styles.submitButtonText, { color: isDark ? '#0a0a0f' : '#fff' }]}>
              Updating...
            </Text>
          ) : (
            <>
              <Ionicons name="checkmark-circle-outline" size={20} color={isDark ? '#0a0a0f' : '#fff'} />
              <Text style={[styles.submitButtonText, { color: isDark ? '#0a0a0f' : '#fff' }]}>
                Update Product
              </Text>
            </>
          )}
        </Pressable>
        <View style={{ height: 40 }} />
      </ScrollView>
      <Dialog visible={galleryImageDialogueImageId != null} onDismiss={hideGalleryImageDialogue}>
        <Dialog.Content>
          {galleryImageDialogueImageId != null && (
            <Image
              source={{ uri: galleryImages[galleryImageDialogueImageId].uri }}
              style={{ width: '100%', height: 300, borderRadius: 12 }}
              resizeMode="cover"
            />
          )}
        </Dialog.Content>
        <Dialog.Actions>
          <Button onPress={removeGalleryImage} textColor="#ef4444">Remove</Button>
          <Button onPress={hideGalleryImageDialogue}>Close</Button>
        </Dialog.Actions>
      </Dialog>
    </View>
  );
}

function cardShadow(isDark: boolean) {
  return Platform.select({
    ios: {
      shadowColor: isDark ? '#000' : 'rgba(0,0,0,0.06)',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: isDark ? 0.3 : 1,
      shadowRadius: 12,
    },
    android: {
      elevation: isDark ? 0 : 3,
    },
  });
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 12,
    gap: 12,
  },
  imageCard: {
    borderRadius: 18,
    overflow: 'hidden',
    position: 'relative',
  },
  thumbnailImage: {
    width: '100%',
    height: 280,
  },
  removeImageBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePlaceholder: {
    borderRadius: 18,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    gap: 10,
  },
  imagePlaceholderIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  imagePlaceholderTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  imagePlaceholderSub: {
    fontSize: 13,
    fontWeight: '400',
  },
  section: {
    borderRadius: 18,
    padding: 16,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 2,
  },
  sectionSub: {
    fontSize: 13,
    fontWeight: '400',
    marginTop: -8,
  },
  input: {
    borderRadius: 12,
    fontSize: 15,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 10,
  },
  categoryChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  gallery: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
  },
  galleryItem: {
    width: GALLERY_SIZE,
    height: GALLERY_SIZE,
    borderRadius: 12,
    overflow: 'hidden',
  },
  galleryImage: {
    width: '100%',
    height: '100%',
  },
  galleryAddItem: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 4,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
});
