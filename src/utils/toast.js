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
      topOffset: 40,
    });
  },

  showError: (message, subMessage = '') => {
    Toast.show({
      type: TOAST_STATUS.ERROR,
      text1: message,
      text2: subMessage,
      visibilityTime: visibilityTime,
      autoHide: true,
      topOffset: 40,
    });
  },

  showInfo: (message, subMessage = '') => {
    Toast.show({
      type: TOAST_STATUS.INFO,
      text1: message,
      text2: subMessage,
      visibilityTime: visibilityTime,
      autoHide: true,
      topOffset: 40,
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
      topOffset: 30,
    });
  },

  hide: () => {
    Toast.hide();
  },
};

export default ToastService;
