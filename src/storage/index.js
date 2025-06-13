import {MMKV} from 'react-native-mmkv';

export const storage = new MMKV();

// key để lưu onboarding
export const HE_KEY = 'heKey';
export const LICENSE_KEY = 'licenseKey';
export const MAIN_TAB_KEY = 'mainTabKey';
//const INITIALIZE_DB = 'initializeDB';

export const hasOnboarded = () => {
  const he = getTypeHe();
  const license = getLicense();
  return !!he && !!license;
};

//SET
export const setHeOnboading = value => {
  storage.set(HE_KEY, Number(value));
};
export const setMainTabIndex = value => {
  storage.set(MAIN_TAB_KEY, Number(value));
};
export const setLicenseOnboading = value => {
  storage.set(LICENSE_KEY, value);
};

//GET
export const getLicense = () => {
  return storage.getString(LICENSE_KEY);
};
export const getTypeHe = () => {
  return storage.getNumber(HE_KEY);
};
export const getMainTabIndex = () => {
  return storage.getNumber(MAIN_TAB_KEY);
};
