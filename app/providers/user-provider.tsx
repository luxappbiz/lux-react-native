import React, { useCallback, useEffect, useReducer, useMemo, useState } from 'react';
import { UserContext } from '../context/user-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

const initialState = {
  user: null,
  userToken: null,
  userApplicationPassword: null,
  isUserLoading: true,
};

const reducer = (state: any, action: any) => {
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

const UserProvider = ({ children }: any) => {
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