import { createContext, useCallback } from 'react';

export const UserContext = createContext({
  user: null,
  setUser: ({})=>{},
  userToken: null,
  setUserToken: ({})=>{},
  userApplicationPassword: null,
  setUserApplicationPassword: ({})=>{}, 
  isUserLoading: true
});