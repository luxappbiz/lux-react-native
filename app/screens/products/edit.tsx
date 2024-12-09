import { RootStackParamList } from '@/constants/RootStackParamList';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import axios from 'axios';
import { useEffect, useState } from 'react';
import { StyleSheet, Pressable, View, useColorScheme, ScrollView } from 'react-native';
import { Avatar, Button, Icon, IconButton, Text, TextInput } from 'react-native-paper';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'react-native';

import { formatCurrency } from '@/constants/Utilities';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SkeletonLoader from '@/components/SkeletonLoader';

import { ThemeStyles } from '@/constants/Theme';

type Props = NativeStackScreenProps<RootStackParamList, 'EditProductScreen'>;

export default function EditProductScreen({route, navigation}:Props) {
  const theme = useColorScheme();
  const [loading, setLoading] = useState(false)
  const [thumbnail, setThumbnail] = useState({}) as any;
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [creatingProduct, setCreatingProduct] = useState(false)

  useEffect(() => {
    getProduct();
  }, [])

  const getProduct = () => {
    setLoading(true);
    axios.get(process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/wc/v3/products/' + route.params?.id,{
      headers: {
        'Authorization': 'Basic ' + process.env.EXPO_PUBLIC_WOOCOMMERCE_AUTH_CODE
      }
    }).then((res) => {
      setName(res.data.name)
      setPrice(res.data.regular_price)
      setThumbnail({uri:res.data.images[0]})
      navigation.setOptions({ title: res.data.name });
    }).catch(err=>{
      alert(err.message);
    }).finally(()=>{
      setLoading(false);
    })
  }

  const updateProductWithImage = async ()=>{
    if (!thumbnail || !name || !price) {
      alert('Please select Image Enter Name & Price.');
      return;
    }
    let _user = await AsyncStorage.getItem('_user') as any;
    _user = JSON.parse(_user);
    const _user_application_password = await AsyncStorage.getItem('_user_application_password');
    setCreatingProduct(true);
    const newProductFormData = new FormData() as any;
    newProductFormData.append("id", route.params?.id);
    newProductFormData.append("title", name);
    newProductFormData.append("regular_price", price);
    // newProductFormData.append("thumbnail", {
    //   uri: thumbnail.uri,
    //   type: thumbnail.mimeType,
    //   name: thumbnail.fileName,
    // });
    axios({
      url:process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/lux/v1/update-product/',
      method:'POST',
      data:newProductFormData,
      headers : {
        "Content-Type": "multipart/form-data",
        'Authorization': 'Basic ' + btoa(_user.user_login+":"+_user_application_password)
      },
    }).then((res) => {
      setName('');
      setPrice('');
      alert('Product Update');
    }).catch((err) => {
      console.log(err)
      alert('Error, unable to create product. Please check your internet and try again.');
    }).finally(() => {
      setCreatingProduct(false);
    });
  }

  const selectImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      alert('Permission to access media library is required!');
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

  if (loading) {
   return (
      <>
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
     </>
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
            <Button icon="plus" mode="contained">Select Image</Button>
          </View>
        )}
      </Pressable>
      {(thumbnail && thumbnail.uri) && (
        <Button 
          icon='close'
          style={{
            marginVertical:10
          }}
          onPress={() => {
            setThumbnail(null)
          }}
          mode="outlined"
        >Remove Image</Button>
      )}
      <View>
        <TextInput
          label="Name"
          value={name}
          onChangeText={text => setName(text)}
          style={(theme == 'dark' ? ThemeStyles.textInputDark : ThemeStyles.textInputLight)}
          placeholderTextColor="#000000"
        />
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
      <Button 
        loading={creatingProduct} 
        disabled={creatingProduct} 
        style={{margin:10}} 
        mode="contained" 
        onPress={updateProductWithImage}
      >
        Update Product
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
});
