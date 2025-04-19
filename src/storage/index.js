import {MMKV} from 'react-native-mmkv';

export const storage = new MMKV();

// key để lưu onboarding
export const HE_KEY = 'heKey';
export const HANG_KEY = 'hangKey';
export const INITIALIZE_DB = 'initializeDB';

// hàm check đã onboarding chưa
export const hasOnboarded = () => {
  const he = storage.getString(HE_KEY);
  const hang = storage.getString(HANG_KEY);
  return !!he && !!hang;
};

export const setHeOnboading = value => {
  storage.set(HE_KEY, value);
};
export const setHangOnboading = value => {
  storage.set(HANG_KEY, value);
};

export const initializeDB = () => {
  storage.set(INITIALIZE_DB, true);
};
export const hasInitializeDB = () => {
  return storage.getBoolean(INITIALIZE_DB);
};
