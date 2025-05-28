import {MMKV} from 'react-native-mmkv';

export const storage = new MMKV();

// key để lưu onboarding
export const HE_KEY = 'heKey';
export const LICENSE_KEY = 'licenseKey';
//const INITIALIZE_DB = 'initializeDB';

// hàm check đã onboarding chưa
export const hasOnboarded = () => {
  const he = storage.getString(HE_KEY);
  const license = storage.getString(LICENSE_KEY);
  return !!he && !!license;
};

export const setHeOnboading = value => {
  storage.set(HE_KEY, value);
};
export const setLicenseOnboading = value => {
  storage.set(LICENSE_KEY, value);
};
export const getLicense = () => {
  return storage.getString(LICENSE_KEY);
};

// export const initializeDB = () => {
//   storage.set(INITIALIZE_DB, true);
// };
// export const hasInitializeDB = () => {
//   return storage.getBoolean(INITIALIZE_DB);
// };
