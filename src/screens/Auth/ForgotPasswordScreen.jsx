import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {COLORS} from '@utils/constants';
import ToastService from '@utils/toast';
import AuthApiService from '@services/AuthApiService';
import ForgotPasswordModal from '@components/ForgotPasswordModal';
import CommonHeader from '@components/CommonHeader';

const ForgotPasswordScreen = () => {
  const navigation = useNavigation();

  const [phone, setPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [userName, setUserName] = useState('');

  const validatePhone = (phoneNumber) => {
    if (!phoneNumber.trim()) {
      ToastService.showError('Vui lòng nhập số điện thoại');
      return false;
    }
    if (phoneNumber.length < 10) {
      ToastService.showError('Số điện thoại phải có ít nhất 10 chữ số');
      return false;
    }
    if (phoneNumber.length > 11) {
      ToastService.showError('Số điện thoại không được quá 11 chữ số');
      return false;
    }
    if (!/^0[0-9]{9,10}$/.test(phoneNumber)) {
      ToastService.showError('Số điện thoại không hợp lệ');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    const phoneNumber = phone.trim();
    if (!validatePhone(phoneNumber)) {
      return;
    }

    try {
      setIsLoading(true);
      const response = await AuthApiService.forgotPassword(phoneNumber);

      if (response.success) {
        setUserName(response.data?.userName || '');
        setShowModal(true);
      }
    } catch (error) {
      // Handle admin case
      if (error?.isAdmin) {
        ToastService.showError('Hành động không được phép!');
        return;
      }
      const errorMessage =
        error?.error || error?.message || 'Có lỗi xảy ra. Vui lòng thử lại.';
      ToastService.showError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <CommonHeader centerContent="Quên mật khẩu" />
      
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}>
        <View style={styles.content}>
          {/* Icon */}
          <View style={styles.iconContainer}>
            <Ionicons
              name="lock-closed-outline"
              size={80}
              color={COLORS.mainTabExamRed}
            />
          </View>

          {/* Description */}
          <Text style={styles.description}>
            Nhập số điện thoại đã đăng ký để được hỗ trợ đặt lại mật khẩu
          </Text>

          {/* Phone Input */}
          <View style={styles.inputContainer}>
            <Ionicons
              name="call-outline"
              size={20}
              color="#666"
              style={styles.inputIcon}
            />
            <TextInput
              style={styles.input}
              placeholder="Số điện thoại"
              placeholderTextColor="#999"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={text => {
                if (/^[0-9]*$/.test(text)) {
                  setPhone(text);
                }
              }}
              maxLength={11}
            />
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[
              styles.submitButton,
              isLoading && styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={isLoading}>
            {isLoading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>Tiếp tục</Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {/* Contact Modal */}
      <ForgotPasswordModal
        visible={showModal}
        onClose={handleCloseModal}
        userName={userName}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 40,
    alignItems: 'center',
  },
  iconContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#FFEBEE',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },
  description: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 30,
    paddingHorizontal: 20,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    paddingHorizontal: 16,
    width: '100%',
    marginBottom: 20,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    paddingVertical: 16,
  },
  submitButton: {
    backgroundColor: COLORS.mainTabExamRed,
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ForgotPasswordScreen;
