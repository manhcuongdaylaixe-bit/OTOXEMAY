import React, {useState, useRef, useEffect} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Modal,
  ActivityIndicator,
} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import {useForm, Controller} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {otpSchema} from '../../schemas/authSchema';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {COLORS} from '@utils/constants';
import { RoleBasedAuthService } from '../../firebase';
import { USER_ROLES } from '../../constants/roles';

const OTPVerificationScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {phoneNumber, registrationData, isRegistration = false, isLogin = false, confirmationResult} = route.params || {};

  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [otpValues, setOtpValues] = useState(['', '', '', '', '', '']);

  const inputRefs = useRef([]);

  const {
    control,
    handleSubmit,
    setValue,
    formState: {errors},
  } = useForm({
    resolver: zodResolver(otpSchema),
    defaultValues: {
      otp: '',
    },
  });

  // Countdown timer for resend OTP
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [countdown]);

  // Auto-submit when all digits are entered
  useEffect(() => {
    const otpString = otpValues.join('');
    if (otpString.length === 6) {
      setValue('otp', otpString);
      handleSubmit(onSubmit)();
    }
  }, [otpValues, setValue, handleSubmit]);

  const onSubmit = async data => {
    try {
      setIsLoading(true);

      const otpCode = data.otp;
      console.log('Verifying OTP:', otpCode);
      console.log('Phone number:', phoneNumber);
      console.log('Is registration:', isRegistration);
      console.log('Is login:', isLogin);

      if (isRegistration && registrationData) {
        // Complete registration with OTP verification
        try {
          const result = await RoleBasedAuthService.verifyPhoneAndRegister(
            confirmationResult,
            otpCode,
            registrationData
          );
          
          if (result.success) {
            setShowSuccessModal(true);
            setTimeout(() => {
              setShowSuccessModal(false);
              // Navigate based on user role
              navigation.reset({
                index: 0,
                routes: [{name: result.user.role === USER_ROLES.TEACHER ? 'TeacherDashboard' : 'StudentDashboard'}],
              });
            }, 2000);
          }
        } catch (error) {
          console.error('Registration verification error:', error);
          throw error;
        }
      } else if (isLogin) {
        // Complete login with OTP verification
        try {
          const result = await RoleBasedAuthService.verifyPhoneLogin(
            confirmationResult,
            otpCode
          );
          
          if (result.success) {
            setShowSuccessModal(true);
            setTimeout(() => {
              setShowSuccessModal(false);
              // Navigate based on user role
              navigation.reset({
                index: 0,
                routes: [{name: result.user.role === USER_ROLES.TEACHER ? 'TeacherDashboard' : 'StudentDashboard'}],
              });
            }, 2000);
          }
        } catch (error) {
          console.error('Login verification error:', error);
          throw error;
        }
      }
    } catch (error) {
      console.error('OTP verification error:', error);
      Alert.alert(
        'Lỗi xác thực', 
        error.message || 'Mã OTP không chính xác. Vui lòng thử lại.'
      );
      // Clear OTP inputs on error
      setOtpValues(['', '', '', '', '', '']);
      setValue('otp', '');
      inputRefs.current[0]?.focus();
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    try {
      setIsLoading(true);

      console.log('Resending OTP to:', phoneNumber);

      if (isRegistration && registrationData) {
        // Resend registration OTP
        const result = await RoleBasedAuthService.sendPhoneVerification(phoneNumber);
        if (result.confirmationResult) {
          Alert.alert('Thông báo', 'Mã OTP mới đã được gửi đến số điện thoại của bạn');
          // Update the confirmation result for next verification
          route.params.confirmationResult = result.confirmationResult;
        }
      } else if (isLogin) {
        // Resend login OTP
        const result = await RoleBasedAuthService.loginWithPhone(phoneNumber);
        if (result.confirmationResult) {
          Alert.alert('Thông báo', 'Mã OTP mới đã được gửi đến số điện thoại của bạn');
          // Update the confirmation result for next verification
          route.params.confirmationResult = result.confirmationResult;
        }
      }

      // Reset countdown
      setCountdown(60);
      setCanResend(false);
    } catch (error) {
      console.error('Resend OTP error:', error);
      Alert.alert('Lỗi', 'Không thể gửi lại mã OTP. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOTPChange = (value, index) => {
    // Only allow numeric input
    if (value && !/^\d$/.test(value)) return;

    const newOtpValues = [...otpValues];
    newOtpValues[index] = value;
    setOtpValues(newOtpValues);

    // Auto focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Update form value
    const otpString = newOtpValues.join('');
    setValue('otp', otpString);
  };

  const handleKeyPress = (e, index) => {
    // Handle backspace
    if (e.nativeEvent.key === 'Backspace' && !otpValues[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const formatPhoneNumber = phone => {
    if (!phone) return '';
    // Format phone number: 0123456789 -> 0123***6789
    return phone.replace(/(\d{4})(\d{3})(\d{4})/, '$1***$3');
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
              <Ionicons
                name="chevron-back-outline"
                size={22}
                color={COLORS.mainTabExamRed}
              />
            </TouchableOpacity>
          </View>
          <View style={styles.mainHeader}>
            <Text style={styles.textHeader}>Xác thực OTP</Text>
          </View>
          <View></View>
        </View>

        {/* Content */}
        <View style={styles.content}>
          <Text style={styles.description}>
            Quý khách vui lòng nhập mã OTP{'\n'}
            đã được gửi về SĐT đăng ký
          </Text>

          {/* OTP Input Fields */}
          <View style={styles.otpContainer}>
            {otpValues.map((value, index) => (
              <TextInput
                key={index}
                ref={ref => (inputRefs.current[index] = ref)}
                style={[
                  styles.otpInput,
                  value ? styles.otpInputFilled : null,
                  errors.otp && styles.otpInputError,
                ]}
                value={value}
                onChangeText={text => handleOTPChange(text, index)}
                onKeyPress={e => handleKeyPress(e, index)}
                keyboardType="numeric"
                maxLength={1}
                selectTextOnFocus
              />
            ))}
          </View>

          {/* Error Message */}
          {errors.otp && (
            <Text style={styles.errorText}>{errors.otp.message}</Text>
          )}

          {/* Phone Number Display */}
          <View style={styles.phoneContainer}>
            <Text style={styles.phoneText}>Bạn chưa nhận được OTP?</Text>
            <TouchableOpacity
              onPress={canResend ? handleResendOTP : null}
              disabled={!canResend || isLoading}>
              <Text
                style={[
                  styles.resendText,
                  !canResend && styles.resendTextDisabled,
                ]}>
                Gửi lại{countdown > 0 ? ` (${countdown}s)` : ''}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Phone Number Info */}
          <View style={styles.phoneInfoContainer}>
            <Text style={styles.phoneInfoText}>From Messages</Text>
            <Text style={styles.phoneNumber}>
              {formatPhoneNumber(phoneNumber)}
            </Text>
          </View>

          {/* Manual Submit Button (backup) */}
          <TouchableOpacity
            style={[
              styles.submitButton,
              isLoading && styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit(onSubmit)}
            disabled={isLoading || otpValues.join('').length !== 6}>
            <Text style={styles.submitButtonText}>
              {isLoading ? 'ĐANG XÁC THỰC...' : 'XÁC THỰC'}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {/* Success Modal */}
      <Modal visible={showSuccessModal} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.successIconContainer}>
              <Ionicons name="checkmark-circle" size={60} color="#4CAF50" />
            </View>
            <Text style={styles.modalTitle}>Đăng ký thành công!</Text>
            <Text style={styles.modalMessage}>
              Tài khoản của bạn đã được tạo thành công.{'\n'}
              Bạn có thể đăng nhập ngay.
            </Text>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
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
  header: {
    marginVertical: 20,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'relative',
  },
  mainHeader: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  textHeader: {
    color: COLORS.mainTabExamRed,
    fontSize: 22,
    fontWeight: 600,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  description: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 40,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 20,
    gap: 10,
  },
  otpInput: {
    width: 45,
    height: 55,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    textAlign: 'center',
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    backgroundColor: '#F9F9F9',
  },
  otpInputFilled: {
    borderColor: COLORS.mainTabExamRed,
    backgroundColor: '#fff',
  },
  otpInputError: {
    borderColor: '#FF5252',
    backgroundColor: '#FFEBEE',
  },
  errorText: {
    color: '#FF5252',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
  },
  phoneContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    gap: 5,
  },
  phoneText: {
    fontSize: 14,
    color: '#666',
  },
  resendText: {
    color: COLORS.mainTabExamRed,
    fontWeight: 'bold',
  },
  resendTextDisabled: {
    color: '#999',
  },
  phoneInfoContainer: {
    backgroundColor: '#F0F0F0',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    marginBottom: 30,
  },
  phoneInfoText: {
    fontSize: 12,
    color: '#999',
    marginBottom: 5,
  },
  phoneNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  submitButton: {
    backgroundColor: COLORS.mainTabExamRed,
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
    shadowColor: COLORS.mainTabExamRed,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    marginHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  successIconContainer: {
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    textAlign: 'center',
  },
  modalMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
  },
});

export default OTPVerificationScreen;
