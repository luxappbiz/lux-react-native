import React, { createContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FavoriteContext } from '../context/favorite-context';

const FavoriteProvider = ({ children }:any) => {
  const [loadingFavorite, setLoadingFavorite] = useState(true);
  const [favorites, setFavorite] = useState({}) as any;
  const [refreshingFavorite, setRefreshingFavorite] = useState(true);
  const [error, setError] = useState({}) as any;

  const getAuthToken = async () => {
    let _user = await AsyncStorage.getItem('_user');
    const application_password = await AsyncStorage.getItem('_user_application_password');
    if (!_user) {
      return null;
    }
    _user = JSON.parse(_user)
    return btoa(_user.user_login + ":" + application_password)
  }

  const getFavorites = async () => {
    setLoadingFavorite(true);
    const timeStamp = new Date().getTime()
    try {
      const res = await axios.get(process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/lux/v1/favourites?timestamp='+timeStamp,{
        headers: {
          'Authorization': 'Basic ' + await getAuthToken()
        }
      })
      if (res.data.success) {
        setFavorite(res.data.favourite_products);
      } else {
        console.error(res.data.error)
        setError(res.data.error);
      }
    } catch (error) {
      setError(error);
    }
    setLoadingFavorite(false);
    setRefreshingFavorite(false);
  }

  const removeFavorite = async (product_id:any) => {
    setLoadingFavorite(true);
    const timeStamp = new Date().getTime();
    try {
      const res = await axios.delete(process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/lux/v1/favourites?timestamp='+timeStamp,
        {
          data: {
            'product_id': product_id
          },
          headers: {
            'Authorization': 'Basic ' + await getAuthToken()
          }
        },
      )
      if (res.data.success) {
        setFavorite(res.data.favourite_products);
      } else {
        console.error(res.data.error)
        setError(res.data.error);
      }
      setLoadingFavorite(false);
    } catch (error) {
      console.error(error);
      setError(error);
    }
  }

  const addFavorite = async (product_id:any) => {
    const timeStamp = new Date().getTime()
    try {
      const res = await axios.post(process.env.EXPO_PUBLIC_API_BASE_URL + '/wp-json/lux/v1/favourites?timestamp='+timeStamp,
        {
          'product_id': product_id
        },
        {
          headers: {
            'Authorization': 'Basic ' + await getAuthToken()
          }
        }
      )
      console.log(res)
      if (res.data.success) {
        setFavorite(res.data.favourite_products);
      } else {
        console.error(res.data.error)
        setError(res.data.error);
      }
    } catch (error) {
      console.error(error);
      setError(error);
    }
  }
  const onFavoriteRefresh = useCallback(() => {
    setRefreshingFavorite(true);
    getFavorites();
  }, []);

  useEffect(() => {
    getAuthToken().then(token=>{
      if (token) {
        getFavorites();
      }
    })
  }, []);

  return (
    <FavoriteContext.Provider value={{ loadingFavorite, favorites, refreshingFavorite, error, addFavorite, getFavorites, removeFavorite, onFavoriteRefresh }}>
      {children}
    </FavoriteContext.Provider>
  );
};

export default FavoriteProvider;
