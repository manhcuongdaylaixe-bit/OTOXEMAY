import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';

const SuccessScreen = ({route, navigation}) => {
  const {
    title = 'Thành công!', // Tiêu đề mặc định
    subtitle = 'Thao tác của bạn đã được thực hiện.', // Phụ đề mặc định
    buttonText = 'Đăng nhập', // Text nút mặc định
    navigateTo = 'Home', // Màn hình điều hướng đến mặc định (ví dụ: 'Home', 'Login')
    resetStack = false, // Tham số tùy chọn để quyết định có reset stack hay không
    resetTargetRoute = 'Login', // Màn hình gốc khi reset stack
  } = route?.params || {};

  const handleContinue = () => {
    if (resetStack) {
      // Điều hướng và xóa stack cũ, thường dùng sau các luồng auth
      navigation.reset({
        index: 0,
        routes: [{name: resetTargetRoute}], // Điều hướng về màn hình gốc chỉ định
      });
    } else if (navigateTo) {
      // Chỉ điều hướng đơn giản
      navigation.navigate(navigateTo);
    } else {
      // Nếu không có navigateTo, có thể quay lại màn hình trước đó
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* --- Icon thành công --- */}
        <View style={styles.iconContainer}>
          {/* <SuccessSparkles width={150} height={150} /> */}
          <Text style={styles.iconPlaceholder}>✨</Text>
        </View>

        {/* --- Nội dung động --- */}
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>

        {/* --- Nút động --- */}
        <TouchableOpacity
          style={styles.actionButton} // Đổi tên style nếu muốn
          onPress={handleContinue}>
          <Text style={styles.actionButtonText}>{buttonText}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

// --- StyleSheet ---
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 50,
    paddingBottom: 40,
  },
  iconContainer: {
    marginBottom: 40,
  },
  icon: {
    width: 150,
    height: 150,
  },
  iconPlaceholder: {
    fontSize: 100,
  },
  title: {
    fontFamily: 'Inter',
    fontSize: 24,
    color: '#082962',
    textAlign: 'center',
    marginBottom: 15,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 14,
    color: '#082962',
    textAlign: 'center',
    marginBottom: 50,
    lineHeight: 20,
  },
  loginButton: {
    backgroundColor: '#2B98BA',
    borderRadius: 30,
    paddingVertical: 11,
    alignItems: 'center',
    width: '100%', // Nút rộng hết
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.15,
    shadowRadius: 3.84,
    elevation: 3,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
  },
});

export default SuccessScreen;
