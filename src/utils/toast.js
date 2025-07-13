import Toast from 'react-native-toast-message';
import {Platform} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {TOAST_STATUS} from './constants';

const visibilityTime = 3000;

// Hàm tính toán topOffset dựa trên platform
const getTopOffset = () => {
  if (Platform.OS === 'ios') {
    // Đối với iOS, cần tính toán safe area
    // Sử dụng một giá trị mặc định hợp lý cho iOS devices
    return Platform.select({
      ios: 50, // Giá trị mặc định cho iOS, sẽ được override bởi useSafeAreaInsets khi có thể
      android: 10,
    });
  }
  return 10; // Android sử dụng giá trị mặc định
};

const ToastService = {
  // Thêm method để set topOffset từ component có access đến safe area
  setTopOffset: (topOffset) => {
    ToastService._topOffset = topOffset;
  },

  _topOffset: getTopOffset(),

  showSuccess: (message, subMessage = '') => {
    Toast.show({
      type: TOAST_STATUS.SUCCESS,
      text1: message,
      text2: subMessage,
      visibilityTime: visibilityTime,
      autoHide: true,
      topOffset: ToastService._topOffset,
    });
  },

  showError: (message, subMessage = '') => {
    Toast.show({
      type: TOAST_STATUS.ERROR,
      text1: message,
      text2: subMessage,
      visibilityTime: visibilityTime,
      autoHide: true,
      topOffset: ToastService._topOffset,
    });
  },

  showInfo: (message, subMessage = '') => {
    Toast.show({
      type: TOAST_STATUS.INFO,
      text1: message,
      text2: subMessage,
      visibilityTime: visibilityTime,
      autoHide: true,
      topOffset: ToastService._topOffset,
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
      topOffset: ToastService._topOffset,
    });
  },

  hide: () => {
    Toast.hide();
  },
};

export default ToastService;
