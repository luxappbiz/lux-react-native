import { RootStackParamList } from '@/constants/RootStackParamList';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import axios from 'axios';
import { useContext, useEffect, useState, useRef } from 'react';
import { StyleSheet, Pressable, View, useColorScheme, ScrollView, Alert } from 'react-native';
import { Avatar, BottomNavigation, Button, Card, Dialog, Icon, IconButton, Text, TextInput } from 'react-native-paper';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'react-native';
import { UserContext } from '@/app/context/user-context';
import SelectOptionsModal from '@/components/SelectOptionsModal';
import { ThemeStyles } from '@/constants/Theme';
import React from 'react';
import { PaperSelect } from 'react-native-paper-select';

type Props = NativeStackScreenProps<RootStackParamList, 'CreateProductScreen'>;

export default function CreateProductScreen({route, navigation}:Props) {
  const theme = useColorScheme();
  const _user = useContext(UserContext);

  const [selectOptionsModalShow, setSelectOptionsModalShow] = useState(false);
  const [thumbnail, setThumbnail] = useState({}) as any;
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [creatingProduct, setCreatingProduct] = useState(false);
  const [category, setCategory] = useState(16); // Uncategorized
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
    if (!thumbnail || !name || !price) {
      Alert.alert('Error', 'Name, Price and Image are required.');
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
      // console.log(res)
      setName('');
      setPrice('');
      setCategory(16);
      setThumbnail({})
      Alert.alert('Success 🎉', 'Product submitted for review.');
      navigation.replace('Home')
    }).catch((err) => {
      console.log("err.response");
      console.log(err.response.data);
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
      <Pressable onPress={selectImage}>
        {(thumbnail && thumbnail.uri) ? (
          <Image style={{width: '100%', height: 400}} source={{ uri: thumbnail.uri }} />
        ) : (
          <View style={{
            padding: 96,
          }}>
            <Button icon="plus" mode="contained">Select Image</Button>
          </View>
        )}
      </Pressable>
      {(thumbnail && thumbnail.uri) && (
        <Button 
          icon='close'
          onPress={() => {
            setThumbnail(null)
          }}
          mode="outlined"
          style={[
            (theme == 'dark' ? {backgroundColor : '#000'} : {backgroundColor : '#ffffff'}),
            { marginVertical: 16 }
          ]}
        >Remove Image</Button>
      )}
      <View style={{ marginBottom: 16 }}>
        <TextInput
          label="Name"
          value={name}
          onChangeText={text => setName(text)}
          style={(theme == 'dark' ? ThemeStyles.textInputDark : ThemeStyles.textInputLight)}
          placeholderTextColor="#000000"
        />
      </View>
      <View>
        <TextInput
          label="Price"
          value={price}
          keyboardType='numeric'
          onChangeText={text => setPrice(text.replace(/[^0-9]/g, ''))}
          left={<TextInput.Icon icon="currency-usd" />}
          maxLength={10}
          style={(theme == 'dark' ? ThemeStyles.textInputDark : ThemeStyles.textInputLight)}
          placeholderTextColor="#000000"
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
        <Button 
          mode="outlined" 
          onPress={() => {
            setSelectOptionsModalShow(true);
          }}
          style={(theme == 'dark' ? {backgroundColor : '#000'} : {backgroundColor : '#ffffff'})}
        >
          {categoryName ? 'Selected Category: ' + categoryName : 'Select Category'}
        </Button>
      </View>
      {category === 32 && (
        <>
          <View style={{ marginBottom: 16 }}>
            <TextInput
              label="Mileage"
              value={mileage}
              onChangeText={setMileage}
              keyboardType="numeric"
              style={theme === 'dark' ? ThemeStyles.textInputDark : ThemeStyles.textInputLight}
              placeholderTextColor="#000000"
            />
          </View>
          <View style={{ marginBottom: 16 }}>
            <TextInput
              label="Horsepower (HP)"
              value={horsepower}
              onChangeText={setHorsepower}
              keyboardType="numeric"
              style={theme === 'dark' ? ThemeStyles.textInputDark : ThemeStyles.textInputLight}
              placeholderTextColor="#000000"
            />
          </View>
          <View style={{ marginBottom: 16 }}>
            <TextInput
              label="Interior Color"
              value={interiorColor}
              onChangeText={setInteriorColor}
              style={theme === 'dark' ? ThemeStyles.textInputDark : ThemeStyles.textInputLight}
              placeholderTextColor="#000000"
            />
          </View>
          <View style={{ marginBottom: 16 }}>
            <TextInput
              label="Exterior Color"
              value={exteriorColor}
              onChangeText={setExteriorColor}
              style={theme === 'dark' ? ThemeStyles.textInputDark : ThemeStyles.textInputLight}
              placeholderTextColor="#000000"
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
            <TextInput
              label="Make"
              value={make}
              onChangeText={setMake}
              style={theme === 'dark' ? ThemeStyles.textInputDark : ThemeStyles.textInputLight}
              placeholderTextColor="#000000"
            />
          </View>
          <View style={{ marginBottom: 16 }}>
            <TextInput
              label="Model"
              value={model}
              onChangeText={setModel}
              style={theme === 'dark' ? ThemeStyles.textInputDark : ThemeStyles.textInputLight}
              placeholderTextColor="#000000"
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
      <Text style={{ marginBottom: 8 }}>Gallery Images</Text>
      <View style={styles.gallery}>
        {galleryImages.map((galleryImage, galleryImageId) => {
          return (
            <View key={galleryImageId}>
              <Card style={[
                {...styles.galleryItem, padding:0 },
                (theme === 'dark' ? {backgroundColor : '#000'} : {backgroundColor : '#ffffff'})
              ]}
              onPress={()=>{
                setGalleryImageDialogueImageId(galleryImageId)
              }}>
                <Card.Cover 
                  source={{ uri: galleryImage.uri }} 
                  style={{ width: 156, height: 156 }}/>
              </Card>              
            </View>
          );
        })}
        <Button icon="plus" style={[
          styles.galleryItem,
          styles.addGalleryItem,
          (theme == 'dark' ? { backgroundColor: '#000' } : { backgroundColor: '#fff' }),
          (theme == 'dark' ? { borderColor: '#fff' } : { borderColor: '#d8d8d8' }),
        ]} onPress={selectGalleryImage}>Add</Button>
      </View>
      <Button
        loading={creatingProduct} 
        disabled={creatingProduct} 
        mode="contained" 
        onPress={createProductWithImage}
        style={{
          marginBottom: 56
        }}
      >
        Submit For Review
      </Button>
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
          <Button onPress={removeGalleryImage} mode="outlined">Remove</Button>
          <Button onPress={hideGalleryImageDialogue} mode="outlined">Close</Button>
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
