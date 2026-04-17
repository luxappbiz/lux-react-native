import React, { useCallback, useEffect, useReducer, useMemo, useState } from 'react';
import { UserContext, User } from '../context/user-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface UserState {
  user: User | null;
  userToken: string | null;
  userApplicationPassword: string | null;
  isUserLoading: boolean;
}

const initialState: UserState = {
  user: null,
  userToken: null,
  userApplicationPassword: null,
  isUserLoading: true,
};

type UserAction = 
  | { type: 'RESTORE_STATE'; payload: Partial<UserState> }
  | { type: 'SET_USER'; payload: User | null }
  | { type: 'SET_USER_TOKEN'; payload: string | null }
  | { type: 'SET_USER_APPLICATION_PASSWORD'; payload: string | null }
  | { type: 'RESET_STATE' };

const reducer = (state: UserState, action: UserAction): UserState => {
  switch (action.type) {
    case 'RESTORE_STATE':
      return {
        ...state,
        ...action.payload,
        isUserLoading: false,
      };
    case 'SET_USER':
      return {
        ...state,
        user: action.payload,
      };
    case 'SET_USER_TOKEN':
      return {
        ...state,
        userToken: action.payload,
      };
    case 'SET_USER_APPLICATION_PASSWORD':
      return {
        ...state,
        userApplicationPassword: action.payload,
      };
    case 'RESET_STATE':
      return initialState;
    default:
      return state;
  }
};

const UserProvider = ({ children }: { children: React.ReactNode }) => {
  const [state, dispatch] = useReducer(reducer, initialState);
  // Restore state from AsyncStorage on mount
  useEffect(() => {
    const bootstrapAsync = async () => {
      try {
        const user = await AsyncStorage.getItem('_user');
        const userToken = await AsyncStorage.getItem('_user_token');
        const userApplicationPassword = await AsyncStorage.getItem('_user_application_password');

        dispatch({
          type: 'RESTORE_STATE',
          payload: {
            user: user ? JSON.parse(user) : null,
            userToken,
            userApplicationPassword,
          },
        });
      } catch (e) {
        console.error('Failed to load user state', e);
      }
    };

    bootstrapAsync();
  }, []);

  // Handlers for setting values
  const setUser = useCallback(async (user: any) => {
    dispatch({ type: 'SET_USER', payload: user });
    await AsyncStorage.setItem('_user', JSON.stringify(user));
  }, []);

  const setUserToken = useCallback(async (token: string) => {
    dispatch({ type: 'SET_USER_TOKEN', payload: token });
    await AsyncStorage.setItem('_user_token', token);
  }, []);

  const setUserApplicationPassword = useCallback(async (password: string) => {
    dispatch({ type: 'SET_USER_APPLICATION_PASSWORD', payload: password });
    await AsyncStorage.setItem('_user_application_password', password);
  }, []);

  const resetState = useCallback(async () => {
    dispatch({ type: 'RESET_STATE' });
    await AsyncStorage.multiRemove(['_user', '_user_token', '_user_application_password']);
  }, []);

  // Memoized context value
  const contextValue = useMemo(
    () => ({
      ...state,
      setUser,
      setUserToken,
      setUserApplicationPassword,
      resetState,
    }),
    [state, setUser, setUserToken, setUserApplicationPassword, resetState]
  );

  return <UserContext.Provider value={contextValue}>{children}</UserContext.Provider>;
};

export default UserProvider;