// app/utils/auth.ts

import AsyncStorage from '@react-native-async-storage/async-storage';

const AUTH_KEY = 'is_logged_in';

export const setLoginStatus = async (status: boolean) => {
  await AsyncStorage.setItem(AUTH_KEY, status ? 'true' : 'false');
};

export const getLoginStatus = async (): Promise<boolean> => {
  const result = await AsyncStorage.getItem(AUTH_KEY);
  return result === 'true';
};

export const clearLoginStatus = async () => {
  await AsyncStorage.removeItem(AUTH_KEY);
};
