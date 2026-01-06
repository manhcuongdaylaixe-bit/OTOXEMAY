import {MMKV} from 'react-native-mmkv';

// MMKV với mã hóa để bảo vệ dữ liệu nhạy cảm
export const storage = new MMKV({
  id: 'otoxemay-storage',
  encryptionKey: 'otoxemay-encryption-key-2024',
});

// key để lưu onboarding
export const HE_KEY = 'heKey';
export const LICENSE_KEY = 'licenseKey';
export const MAIN_TAB_KEY = 'mainTabKey';
export const LEARNED_SUMMARY_ITEMS_KEY = 'learnedSummaryItems';
export const CURRENT_QUESTION_POSITION_KEY = 'currentQuestionPosition';

// key để lưu version tracking
export const APP_VERSION_KEY = 'app_version';
export const DB_VERSION_KEY = 'db_version';

// key để lưu Firebase auth data
export const USER_DATA_KEY = 'user_data';
export const AUTH_TOKEN_KEY = 'auth_token';
export const USER_ROLE_KEY = 'user_role';
export const FCM_TOKEN_KEY = 'fcm_token';
export const SUBSCRIPTION_DATA_KEY = 'subscription_data';
export const DEVICE_ID_KEY = 'device_id';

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

// Learned Summary Items
export const setLearnedSummaryItem = (itemId) => {
  const learnedItems = getLearnedSummaryItems();
  if (!learnedItems.includes(itemId)) {
    const updatedItems = [...learnedItems, itemId];
    storage.set(LEARNED_SUMMARY_ITEMS_KEY, JSON.stringify(updatedItems));
  }
};

export const getLearnedSummaryItems = () => {
  const items = storage.getString(LEARNED_SUMMARY_ITEMS_KEY);
  return items ? JSON.parse(items) : [];
};

export const isItemLearned = (itemId) => {
  const learnedItems = getLearnedSummaryItems();
  return learnedItems.includes(itemId);
};

// Current Question Position
export const setCurrentQuestionPosition = (questionType, position) => {
  const key = `${CURRENT_QUESTION_POSITION_KEY}_${questionType}`;
  storage.set(key, Number(position));
};

export const getCurrentQuestionPosition = (questionType) => {
  const key = `${CURRENT_QUESTION_POSITION_KEY}_${questionType}`;
  return storage.getNumber(key) || 0;
};

export const clearCurrentQuestionPosition = (questionType) => {
  const key = `${CURRENT_QUESTION_POSITION_KEY}_${questionType}`;
  storage.delete(key);
};

// Firebase Auth Storage Functions
export const setUserData = (userData) => {
  storage.set(USER_DATA_KEY, JSON.stringify(userData));
};

export const getUserData = () => {
  const userData = storage.getString(USER_DATA_KEY);
  return userData ? JSON.parse(userData) : null;
};

export const clearUserData = () => {
  storage.delete(USER_DATA_KEY);
  storage.delete(AUTH_TOKEN_KEY);
  storage.delete(USER_ROLE_KEY);
};

export const setAuthToken = (token) => {
  storage.set(AUTH_TOKEN_KEY, token);
};

export const getAuthToken = () => {
  return storage.getString(AUTH_TOKEN_KEY);
};

// User Role Storage Functions
export const setUserRole = (role) => {
  storage.set(USER_ROLE_KEY, role);
};

export const getUserRole = () => {
  return storage.getString(USER_ROLE_KEY);
};

export const clearUserRole = () => {
  storage.delete(USER_ROLE_KEY);
};

// FCM Token Storage Functions
export const setFCMToken = (token) => {
  storage.set(FCM_TOKEN_KEY, token);
};

export const getFCMToken = () => {
  return storage.getString(FCM_TOKEN_KEY);
};

export const clearFCMToken = () => {
  storage.delete(FCM_TOKEN_KEY);
};

// Subscription Data Storage Functions
export const setSubscriptionData = (subscriptionData) => {
  storage.set(SUBSCRIPTION_DATA_KEY, JSON.stringify(subscriptionData));
};

export const getSubscriptionData = () => {
  const subscriptionData = storage.getString(SUBSCRIPTION_DATA_KEY);
  return subscriptionData ? JSON.parse(subscriptionData) : null;
};

export const clearSubscriptionData = () => {
  storage.delete(SUBSCRIPTION_DATA_KEY);
};

// Sa Hinh Settings Storage
export const SA_HINH_LICENSE_KEY = 'sa_hinh_license';
export const SA_HINH_MODE_KEY = 'sa_hinh_mode';
export const SA_HINH_EXAM_ORDER_KEY = 'sa_hinh_exam_order';
export const SA_HINH_DANGER_AFTER_EXAM_KEY = 'sa_hinh_danger_after_exam';

export const setSaHinhLicense = (license) => {
  storage.set(SA_HINH_LICENSE_KEY, license);
};

export const getSaHinhLicense = () => {
  return storage.getString(SA_HINH_LICENSE_KEY) || 'B';
};

export const setSaHinhMode = (mode) => {
  storage.set(SA_HINH_MODE_KEY, mode);
};

export const getSaHinhMode = () => {
  return storage.getString(SA_HINH_MODE_KEY) || 'exam';
};

export const setSaHinhExamOrder = (examOrder) => {
  storage.set(SA_HINH_EXAM_ORDER_KEY, JSON.stringify(examOrder));
};

export const getSaHinhExamOrder = () => {
  const orderStr = storage.getString(SA_HINH_EXAM_ORDER_KEY);
  return orderStr ? JSON.parse(orderStr) : null;
};

// Danger exam config - mặc định sau bài ngã tư lần 3 (id: 9)
export const setSaHinhDangerAfterExam = (examId) => {
  storage.set(SA_HINH_DANGER_AFTER_EXAM_KEY, examId);
};

export const getSaHinhDangerAfterExam = () => {
  return storage.getNumber(SA_HINH_DANGER_AFTER_EXAM_KEY) || 9; // Mặc định sau bài 9 (ngã tư lần 3)
};

export const clearSaHinhSettings = () => {
  storage.delete(SA_HINH_LICENSE_KEY);
  storage.delete(SA_HINH_MODE_KEY);
  storage.delete(SA_HINH_EXAM_ORDER_KEY);
  storage.delete(SA_HINH_DANGER_AFTER_EXAM_KEY);
};
