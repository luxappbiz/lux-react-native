import { useCallback, useEffect, useState } from 'react';
import { UserContext } from '../context/user-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

const UserProvider = ({ children }:any) => {
  const [user, _setUser] = useState() as any;
  const [userToken, _setUserToken] = useState() as any;
  const [userApplicationPassword, _setUserApplicationPassword] = useState() as any;

  useEffect(() => {
    AsyncStorage.getItem('_user').then(_user=>{
      console.log(_user)
      if (!_user){
        return
      }
      console.log(_user)

      _user = JSON.parse(_user);
      _setUser(_user)
    })
    AsyncStorage.getItem('_user_token').then(_user_token=>{
      if (!_user_token){
        return
      }
      _setUserToken(_user_token)
    })
    AsyncStorage.getItem('_user_application_password').then(_user_application_password=>{
      if (!_user_application_password){
        return
      }
      _setUserApplicationPassword(_user_application_password)
    })
  }, []);

  const setUser = async (_user:any) => {
    _setUser(_user)
    return AsyncStorage.setItem('_user', JSON.stringify(_user))
  }

  const setUserToken = async (_userToken:any) => {
    _setUserToken(_userToken)
    return AsyncStorage.setItem('_user_token', _userToken)
  }

  const setUserApplicationPassword = async (__user_application_password:any) => {
    _setUserApplicationPassword(__user_application_password)
    return AsyncStorage.setItem('_user_application_password', __user_application_password)
  }

  return (
    <UserContext.Provider value={{ user, setUser, userToken, setUserToken, userApplicationPassword, setUserApplicationPassword }}>
      {children}
    </UserContext.Provider>
  );
};

export default UserProvider;