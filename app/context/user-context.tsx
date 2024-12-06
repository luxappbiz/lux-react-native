import { createContext, useCallback } from 'react';

export const UserContext = createContext({
  user: {}, 
  setUser: ({})=>{}, 
  userToken: '', 
  setUserToken: ({})=>{},
  userApplicationPassword: '',
  setUserApplicationPassword: ({})=>{}, 
});