import { RootStackParamList } from '@/constants/RootStackParamList';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import axios from 'axios';
import { useCallback, useContext, useEffect, useState, useLayoutEffect, useRef } from 'react';
import { StyleSheet, Pressable, View, useColorScheme, ScrollView, Alert } from 'react-native';
import { IconButton, Dialog } from 'react-native-paper';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'react-native';

import { formatCurrency } from '@/constants/Utilities';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SkeletonLoader from '@/components/SkeletonLoader';

import SelectOptionsModal from '@/components/SelectOptionsModal';
import { UserContext } from '@/app/context/user-context';
import React from 'react';
import SelectDropdown from '@/components/SelectDropdown';
import ModernText from '@/components/ModernText';
import ModernTextInput from '@/components/ModernTextInput';
import ModernButton from '@/components/ModernButton';
import ModernView from '@/components/ModernView';
import { LIGHT_THEME, DARK_THEME } from '@/constants/Colors';
import { PaperSelect } from 'react-native-paper-select';

type Props = NativeStackScreenProps<RootStackParamList, 'EditProductScreen'>;

export default function EditProductScreen({route, navigation}:Props) {
  const _userContext = useContext(UserContext);
  
  const theme = useColorScheme();
  const [loading, setLoading] = useState(false);
  const [thumbnail, setThumbnail] = useState({}) as any;
  const [deletedThumbnail, setDeletedThumbnail] = useState('')

  const [name, setName] = useState('');
  const [nameError, setNameError] = useState('');
  const [price, setPrice] = useState('');
  const [priceError, setPriceError] = useState('');
  const [creatingProduct, setCreatingProduct] = useState(false);
  const [galleryImages, setGalleryImages] = useState([]) as any;
  const [category, setCategory] = useState() as any; // Uncategorized
  const [categoryName, setCategoryName] = useState(null);
  const [selectOptionsModalShow, setSelectOptionsModalShow] = useState(false);
  const [galleryImageDialogueImageId, setGalleryImageDialogueImageId] = useState(null)
  const [imageIds, setImageIds] = useState([])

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
    { label: 'Real Estate', value: 33 },
    // { label: 'Uncategorized', value: 16 },
    { label: 'Vehicles', value: 32 },
    { label: 'Watches', value: 21 },
  ];

  const hideGalleryImageDialogue = () => {
    setGalleryImageDialogueImageId(null);
  }

  useEffect(() => {
    getProduct();
  }, []);

  useEffect(()=>{
    let _selectedCategory = categories.find((c) => {
      return c.value == category
    });
    if (_selectedCategory) {
      setCategoryName(_selectedCategory.label);
    }
  }, [category]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => {
        return (
          <IconButton
            icon='eye-outline'
            color="white"
            onPress={() => {
              navigation.navigate('SingleProductScreen', {id: parseInt(route.params?.id)})
            }}
          />
        );
      },
    });
  }, [navigation]);

  const getProduct = () => {
    setLoading(true);
    axios.get(process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/wc/v3/products/' + route.params?.id,{
      headers: {
        'Authorization': 'Basic ' + btoa(_userContext.user.user_login+":"+_userContext.userApplicationPassword)
      }
    }).then((res) => {
      setName(res.data.name);
      setPrice(res.data.regular_price);
      setThumbnail({
        uri:res.data.images[0]
      });
      setImageIds(res.data.images_ids);
      if (res.data.categories && res.data.categories[0]) {
        setCategory({
          label: res.data.categories[0]['name'], 
          value: res.data.categories[0]['id'] 
        });
        setCategoryName(res.data.categories[0]['name']);
      }
      navigation.setOptions({ title: res.data.name });
      const _galleryImages = []
      for (let i = 1; i < res.data.images.length; i++) {
        const element = res.data.images[i];
        _galleryImages.push({
          uri:element,
          isExisting:true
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
    const newProductFormData = new FormData();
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
      url:process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/lux/v1/update-product/',
      method:'POST',
      data:newProductFormData,
      headers : {
        "Content-Type": "multipart/form-data",
        'Authorization': 'Basic ' + btoa(_userContext.user.user_login+":"+_userContext.userApplicationPassword)
      },
    }).then((res) => {
      Alert.alert('Success', 'Product updated.');
    }).catch((err) => {
      console.log(err.response.data)
      Alert.alert('Error', 'Failed to update product. Check your internet connection and try again.');
    }).finally(() => {
      setCreatingProduct(false);
    });
  }

  function handleSelectCategory(category_id: number) {
    setCategory(category_id);
  }

  const selectImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Error', 'Mdia library access is required.');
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
      Alert.alert('Permission Error', 'Mdia library access is required.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });
    if (result.canceled) {
      return
    }
    const _galleryImages = [...galleryImages]
    _galleryImages.push(result.assets[0])
    setGalleryImages(_galleryImages)
  };

  function removeGalleryImage() {
    const _galleryImages = [...galleryImages]
    if (_galleryImages[galleryImageDialogueImageId].fileName) {
      _galleryImages.splice(galleryImageDialogueImageId, 1); 
    } else {
      _galleryImages[galleryImageDialogueImageId].markAsDeleted = true
    }
    setGalleryImageDialogueImageId(null)
    setGalleryImages(_galleryImages)
  }

  if (loading) {
   return (
      <View style={{ margin: 16 }}>
       {[...Array(4)].map((_, index) => (
         <SkeletonLoader 
           key={index} 
           width="100%" 
           height={64} 
           style={{
             marginBottom: 16,
           }} 
         />
       ))}
     </View>
    );
  }
  return (
    <ScrollView style={styles.container}>
      <Pressable onPress={selectImage}>
        {(thumbnail && thumbnail.uri) ? (
          <Image 
            style={{width:'100%', height: 400}} 
            source={{ uri: thumbnail.uri }} />
        ) : (
          <View style={{
            padding: 96,
          }}>
            <ModernButton label="Select Image" onPress={selectImage} fullWidth />
          </View>
        )}
      </Pressable>
      {(thumbnail && thumbnail.uri) && (
        <ModernButton 
          label='Remove Image'
          variant="outline"
          fullWidth
          style={{ marginVertical: 16 }}
          onPress={() => {
            setThumbnail(null);
            if (!deletedThumbnail) {
              setDeletedThumbnail(imageIds[thumbnail.uri])
            }
          }}
        />
      )}
      <View style={{ marginBottom: 16 }}>
        <ModernTextInput
          label="Product Name"
          placeholder="Enter product name"
          value={name}
          onChangeText={text => setName(text)}
          error={nameError}
          icon="tag"
        />
      </View>
      <View style={{ marginBottom: 16 }}>
        <ModernTextInput
          label="Price"
          placeholder="0.00"
          value={price}
          keyboardType='numeric'
          onChangeText={text => setPrice(text.replace(/[^0-9.]/g, ''))}
          maxLength={10}
          error={priceError}
          icon="currency-usd"
        />
      </View>
      <View style={{ marginVertical: 16 }}>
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
        <ModernButton 
          label={categoryName ? 'Selected Category: ' + categoryName : 'Select Category'}
          onPress={() => {
            setSelectOptionsModalShow(true);
          }}
          variant="outline"
          fullWidth
        />
      </View>
      {category === 32 && (
        <>
          <View style={{ marginBottom: 16 }}>
            <ModernTextInput
              label="Mileage"
              placeholder="Enter mileage"
              value={mileage}
              onChangeText={setMileage}
              keyboardType="numeric"
              icon="speedometer"
            />
          </View>
          <View style={{ marginBottom: 16 }}>
            <ModernTextInput
              label="Horsepower (HP)"
              placeholder="Enter horsepower"
              value={horsepower}
              onChangeText={setHorsepower}
              keyboardType="numeric"
              icon="flash"
            />
          </View>
          <View style={{ marginBottom: 16 }}>
            <ModernTextInput
              label="Interior Color"
              placeholder="Enter interior color"
              value={interiorColor}
              onChangeText={setInteriorColor}
              icon="palette"
            />
          </View>
          <View style={{ marginBottom: 16 }}>
            <ModernTextInput
              label="Exterior Color"
              placeholder="Enter exterior color"
              value={exteriorColor}
              onChangeText={setExteriorColor}
              icon="palette"
            />
          </View>
          <View style={{ marginBottom: 16 }}>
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
          <View style={{ marginBottom: 16 }}>
            <ModernTextInput
              label="Make"
              placeholder="Enter vehicle make"
              value={make}
              onChangeText={setMake}
              icon="car"
            />
          </View>
          <View style={{ marginBottom: 16 }}>
            <ModernTextInput
              label="Model"
              placeholder="Enter vehicle model"
              value={model}
              onChangeText={setModel}
              icon="car"
            />
          </View>
          <View style={{ marginBottom: 16 }}>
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
        </>
      )}
      <ModernText variant="titleSmall" weight="semibold" color="onSurface" style={{marginBottom: 8}}>Gallery Images</ModernText>
      <View style={styles.gallery}>
        {galleryImages.map((galleryImage, galleryImageId) => {
          if (galleryImage.markAsDeleted) {
            return (<></>);
          }
          return (
            <Card 
              style={{...styles.galleryItem, padding: 0 }}
              onPress={() => {
                setGalleryImageDialogueImageId(galleryImageId);
              }}
            >
              <Card.Cover 
                source={{ uri: galleryImage.uri }} 
                style={{ width: 156, height: 156 }}/>
            </Card>
          );
        })}
        <Button icon="plus" style={[
          styles.galleryItem,
          styles.addGalleryItem,
          (theme == 'dark' ? { backgroundColor: '#000' } : { backgroundColor: '#fff' }),
          (theme == 'dark' ? { borderColor: '#fff' } : { borderColor: '#000' })
        ]} onPress={selectGalleryImage}>Add</Button>
      </View>
      <ModernButton
        label="Update Product"
        loading={creatingProduct} 
        disabled={creatingProduct} 
        onPress={updateProductWithImage}
        fullWidth
        style={{ marginBottom: 32 }}
      />
      <Dialog visible={galleryImageDialogueImageId != null} onDismiss={hideGalleryImageDialogue}>
        <Dialog.Content>
          {galleryImageDialogueImageId != null && (
            <Card>
              <Card.Cover 
                source={{ uri: galleryImages[galleryImageDialogueImageId].uri }} 
                style={{ width: '100%' }}/>
            </Card>
          )}
        </Dialog.Content>
        <Dialog.Actions>
          <Button onPress={removeGalleryImage} mode="outlined">Delete</Button>
          <Button onPress={hideGalleryImageDialogue} mode="outlined">Close</Button>
        </Dialog.Actions>
      </Dialog>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  gallery: {
    display: 'flex',
    flexWrap: 'wrap',
    flexDirection: 'row',
    alignItems:'flex-start',
    justifyContent:'flex-start',
    rowGap: 16,
    columnGap: 16,
    marginBottom: 16,
  },
  galleryItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    width: 156,
    height: 156,
  },
  addGalleryItem: {
    borderWidth: 1,
  },
});
