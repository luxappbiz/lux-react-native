import { createContext, useCallback } from 'react';

export interface User {
  ID?: string | number;
  user_login?: string;
  user_email?: string;
  user_nicename?: string;
  display_name?: string;
  [key: string]: any;
}

export const UserContext = createContext<{
  user: User | null;
  setUser: (user: User | null) => void;
  userToken: string | null;
  setUserToken: (token: string | null) => void;
  userApplicationPassword: string | null;
  setUserApplicationPassword: (password: string | null) => void;
  isUserLoading: boolean;
}>({
  user: null,
  setUser: ()=>{},
  userToken: null,
  setUserToken: ()=>{},
  userApplicationPassword: null,
  setUserApplicationPassword: ()=>{}, 
  isUserLoading: true
});