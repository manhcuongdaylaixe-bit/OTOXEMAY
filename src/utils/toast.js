import Toast from 'react-native-toast-message';
import {TOAST_STATUS} from './constants';

const visibilityTime = 3000;

const ToastService = {
  showSuccess: (message, subMessage = '') => {
    Toast.show({
      type: TOAST_STATUS.SUCCESS,
      text1: message,
      text2: subMessage,
      visibilityTime: visibilityTime,
      autoHide: true,
      topOffset: 10,
    });
  },

  showError: (message, subMessage = '') => {
    Toast.show({
      type: TOAST_STATUS.ERROR,
      text1: message,
      text2: subMessage,
      visibilityTime: visibilityTime,
      autoHide: true,
      topOffset: 10,
    });
  },

  showInfo: (message, subMessage = '') => {
    Toast.show({
      type: TOAST_STATUS.INFO,
      text1: message,
      text2: subMessage,
      visibilityTime: visibilityTime,
      autoHide: true,
      topOffset: 10,
    });
  },

  showCustom: (message, subMessage = '', backgroundColor) => {
    Toast.show({
      type: 'customToast',
      text1: message,
      text2: subMessage,
      props: {backgroundColor}, // Truyền props tùy chỉnh
      visibilityTime: visibilityTime,
      autoHide: true,
      topOffset: 10,
    });
  },

  hide: () => {
    Toast.hide();
  },
};

export default ToastService;
