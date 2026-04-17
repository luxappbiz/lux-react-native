import { RootStackParamList } from '@/constants/RootStackParamList';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import axios from 'axios';
import { useContext, useEffect, useState, useRef } from 'react';
import { StyleSheet, Pressable, View, useColorScheme, ScrollView, Alert } from 'react-native';
import { Dialog } from 'react-native-paper';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'react-native';
import { UserContext } from '@/app/context/user-context';
import SelectOptionsModal from '@/components/SelectOptionsModal';
import React from 'react';
import { PaperSelect } from 'react-native-paper-select';
import ModernTextInput from '@/components/ModernTextInput';
import ModernButton from '@/components/ModernButton';
import ModernText from '@/components/ModernText';
import ModernView from '@/components/ModernView';
import { LIGHT_THEME, DARK_THEME } from '@/constants/Colors';

type Props = NativeStackScreenProps<RootStackParamList, 'CreateProductScreen'>;

export default function CreateProductScreen({route, navigation}:Props) {
  const theme = useColorScheme();
  const _user = useContext(UserContext);

  const [selectOptionsModalShow, setSelectOptionsModalShow] = useState(false);
  const [thumbnail, setThumbnail] = useState({}) as any;
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState('');
  const [price, setPrice] = useState('');
  const [priceError, setPriceError] = useState('');
  const [creatingProduct, setCreatingProduct] = useState(false);
  const [category, setCategory] = useState(16);
  const [categoryName, setCategoryName] = useState(null);
  const [galleryImages, setGalleryImages] = useState([]) as any;
  const [galleryImageDialogueImageId, setGalleryImageDialogueImageId] = useState(null);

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

  useEffect(()=>{
    let _selectedCategory = categories.find(c=>{return c.value == category});
    if (_selectedCategory) {
      setCategoryName(_selectedCategory.label);
    }
  }, [category]);
  
  const createProductWithImage = async ()=>{
    setNameError('');
    setPriceError('');
    
    if (!name || !name.trim()) {
      setNameError('Product name is required');
      return;
    }
    if (!price) {
      setPriceError('Price is required');
      return;
    }
    if (!thumbnail || !thumbnail.uri) {
      Alert.alert('Error', 'Product image is required');
      return;
    }
    
    setCreatingProduct(true);
    const newProductFormData = new FormData() as any;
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

    newProductFormData.append("thumbnail", {
      uri: thumbnail.uri,
      type: thumbnail.mimeType,
      name: thumbnail.fileName,
    });
    for (let i = 0; i < galleryImages.length; i++) {
      const image = galleryImages[i];
      newProductFormData.append(`gallery_images[${i}]`, {
        uri: image.uri,
        type: image.mimeType,
        name: image.fileName,
      });
    }
    axios({
      url:process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/lux/v1/create-product/',
      method:'POST',
      data:newProductFormData,
      headers:{
        "Content-Type": "multipart/form-data",
        'Authorization': 'Basic ' + btoa(_user.user.user_login + ":" + _user.userApplicationPassword)
      },
    }).then((res) => {
      setName('');
      setPrice('');
      setCategory(16);
      setThumbnail({})
      Alert.alert('Success 🎉', 'Product submitted for review.');
      navigation.replace('Home')
    }).catch((err) => {
      console.log("err.response");
      console.log(err.response?.data);
      Alert.alert('Error', 'Failed to create product. Check your internet connection and try again.');
    }).finally(()=>{
      setCreatingProduct(false);
    });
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
      return;
    }
    const _galleryImages = [...galleryImages];
    _galleryImages.push(result.assets[0]);
    setGalleryImages(_galleryImages);
  };


  function handleSelectCategory(category_id: number) {
    setCategory(category_id);
  }

  function removeGalleryImage() {
    const _galleryImages = [...galleryImages]
    _galleryImages.splice(galleryImageDialogueImageId, 1); 
    setGalleryImageDialogueImageId(null);
    setGalleryImages(_galleryImages);
  }

  return (
    <ScrollView style={styles.container}>
      <Pressable 
        onPress={selectImage}
        accessible={true}
        accessibilityLabel="Select product image"
        accessibilityHint="Press to choose a product photo"
        accessibilityRole="button"
        testID="select-product-image"
      >
        {(thumbnail && thumbnail.uri) ? (
          <Image 
            style={{width: '100%', height: 400}} 
            source={{ uri: thumbnail.uri }}
            accessibilityLabel="Current product image"
          />
        ) : (
          <View style={{
            padding: 96,
          }}>
            <ModernButton 
              label="Select Image" 
              onPress={selectImage} 
              fullWidth 
              testID="select-image-button"
            />
          </View>
        )}
      </Pressable>
      {(thumbnail && thumbnail.uri) && (
        <ModernButton 
          label='Remove Image'
          onPress={() => {
            setThumbnail(null)
          }}
          variant="outline"
          fullWidth
          style={{ marginVertical: 16 }}
          accessibilityLabel="Remove product image"
          accessibilityHint="Press to delete the current product image"
          testID="remove-product-image"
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
          accessibilityLabel="Product Name"
          accessibilityHint="Enter the name of your product"
          testID="product-name-input"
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
          accessibilityLabel="Product Price"
          accessibilityHint="Enter the price in dollars"
          testID="product-price-input"
        />
      </View>
      <View style={{ marginVertical: 16 }}>
        <SelectOptionsModal
          text="Select Category" 
          visible={selectOptionsModalShow} 
          options={categories}
          defaultSelected={category ? category : { 'value': 0 }}
          onConfirm={async (value) => {
            setSelectOptionsModalShow(false);
            handleSelectCategory(value);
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
          accessibilityLabel="Select Category"
          accessibilityHint={categoryName ? `Selected category: ${categoryName}` : 'Press to choose a product category'}
          testID="select-category-button"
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
          return (
            <View key={galleryImageId}>
              <ModernView
                variant="card"
                rounded="md"
                style={[
                  styles.galleryItem,
                  { overflow: 'hidden' }
                ]}
              >
                <Pressable onPress={()=> setGalleryImageDialogueImageId(galleryImageId)}>
                  <Image 
                    source={{ uri: galleryImage.uri }} 
                    style={{ width: 156, height: 156 }}/>
                </Pressable>
              </ModernView>
            </View>
          );
        })}
        <ModernView
          variant="card"
          rounded="md"
          style={[
            styles.galleryItem,
            styles.addGalleryItem,
            { justifyContent: 'center', alignItems: 'center' }
          ]}
        >
          <Pressable style={{ justifyContent: 'center', alignItems: 'center', width: '100%', height: '100%' }} onPress={selectGalleryImage}>
            <ModernText variant="titleLarge" color="secondary">+</ModernText>
            <ModernText variant="labelSmall" color="onSurfaceVariant">Add Image</ModernText>
          </Pressable>
        </ModernView>
      </View>
      <ModernButton
        label="Submit For Review"
        loading={creatingProduct} 
        disabled={creatingProduct} 
        onPress={createProductWithImage}
        fullWidth
        style={{
          marginBottom: 56
        }}
        accessibilityLabel="Submit Product For Review"
        accessibilityHint="Press to submit your product to moderation"
        testID="submit-product-button"
      />
      <Dialog visible={galleryImageDialogueImageId != null} onDismiss={hideGalleryImageDialogue}>
        <Dialog.Content>
          {galleryImageDialogueImageId != null && (
            <ModernView variant="card" rounded="md" style={{ overflow: 'hidden' }}>
              <Image 
                source={{ uri: galleryImages[galleryImageDialogueImageId].uri }} 
                style={{ width: '100%', height: 300 }}/>
            </ModernView>
          )}
        </Dialog.Content>
        <Dialog.Actions>
          <ModernButton
            label="Remove"
            onPress={removeGalleryImage}
            variant="error"
            size="small"
          />
          <ModernButton
            label="Close"
            onPress={hideGalleryImageDialogue}
            variant="secondary"
            size="small"
          />
        </Dialog.Actions>
      </Dialog>
    </ScrollView>
  )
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
