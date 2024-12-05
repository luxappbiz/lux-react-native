import { createContext, useCallback } from 'react';

export const FavoriteContext = createContext({
  loadingFavorite: true, 
  favorites: [], 
  refreshingFavorite: false, 
  error: null, 
  addFavorite: (product_id:any)=>{},
  getFavorites: ()=>{}, 
  removeFavorite: (product_id:any)=>{},
  onFavoriteRefresh: useCallback(()=>{}, [])
});