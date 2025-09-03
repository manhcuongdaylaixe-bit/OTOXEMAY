import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Keyboard,
  TouchableWithoutFeedback,
  Alert,
  Image,
  ActivityIndicator,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

import {useForm, Controller} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {useNavigation} from '@react-navigation/native';
import {COLORS} from '@utils/constants';
import LogoText from '@assets/Logo_Text.svg';
import PhoneAuthService from '../../firebase/phoneAuthService';
import {z} from 'zod';

// Schema cho phone login (chỉ cần số điện thoại)
const phoneLoginSchema = z.object({
  phone: z
    .string()
    .min(10, 'Số điện thoại phải có ít nhất 10 chữ số')
    .max(11, 'Số điện thoại không được quá 11 chữ số')
    .regex(/^[0-9]+$/, 'Số điện thoại chỉ được chứa các chữ số'),
});

const LoginScreen = () => {
  const navigation = useNavigation();
  const [isLoading, setIsLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm({
    resolver: zodResolver(phoneLoginSchema),
    defaultValues: {
      phone: '',
    },
  });

  const onSubmit = async data => {
    try {
      setIsLoading(true);

      // Format phone number to E.164 format
      let phoneNumber = data.phone.trim();
      if (phoneNumber.startsWith('0')) {
        phoneNumber = '+84' + phoneNumber.substring(1);
      } else if (!phoneNumber.startsWith('+84')) {
        phoneNumber = '+84' + phoneNumber;
      }

      console.log('Sending OTP to:', phoneNumber);

      // Send OTP using PhoneAuthService
      const result = await PhoneAuthService.sendPhoneVerification(phoneNumber);

      if (result.success) {
        // Navigate to OTP verification screen
        navigation.navigate('OTPVerificationScreen', {
          phoneNumber,
          confirmationResult: result.confirmationResult,
        });
      }
    } catch (error) {
      console.error('Phone verification error:', error);
      Alert.alert(
        'Lỗi', 
        error.message || 'Không thể gửi mã xác thực. Vui lòng thử lại.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = () => {
    Alert.alert(
      'Đăng ký',
      'Vui lòng nhập số điện thoại để đăng nhập/đăng ký',
      [
        {
          text: 'OK',
          style: 'default',
        },
      ]
    );
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <SafeAreaView style={styles.container}>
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
            <LogoText height={24} />
          </View>
          <View></View>
        </View>

        {/* Logo */}
        <View style={styles.logoContainer}>
          <Image
            source={require('../../../assets/bootsplash/logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        {/* Form */}
        <View style={styles.formContainer}>
          {/* Title */}
          <Text style={styles.formTitle}>Nhập số điện thoại để đăng nhập</Text>

          {/* Phone Input */}
          <Controller
            name="phone"
            control={control}
            render={({field: {onChange, onBlur, value}}) => (
              <View style={styles.inputContainer}>
                <TextInput
                  style={[styles.input, errors.phone && styles.inputError]}
                  placeholder="Số điện thoại"
                  value={value}
                  onChangeText={text => {
                    // Chỉ cho phép nhập số
                    if (!/^[0-9]*$/.test(text)) {
                      return;
                    }
                    onChange(text);
                  }}
                  onBlur={onBlur}
                  keyboardType="numeric"
                  placeholderTextColor="#999"
                  maxLength={11}
                />
              </View>
            )}
          />
          {errors.phone && (
            <Text style={styles.errorText}>{errors.phone.message}</Text>
          )}

          {/* Continue Button */}
          <TouchableOpacity
            style={[styles.loginButton, isLoading && styles.disabledButton]}
            onPress={handleSubmit(onSubmit)}
            disabled={isLoading}>
            {isLoading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.loginButtonText}>TIẾP TỤC</Text>
            )}
          </TouchableOpacity>

          {/* Info Text */}
          <Text style={styles.infoText}>
            Chúng tôi sẽ gửi mã xác thực qua SMS để xác nhận số điện thoại của bạn
          </Text>
        </View>
      </SafeAreaView>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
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
  logoContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  logo: {
    width: 200,
    height: 200,
  },
  formContainer: {
    paddingHorizontal: 30,
    flex: 1,
  },
  formTitle: {
    fontSize: 18,
    color: '#333',
    marginBottom: 30,
    textAlign: 'center',
    fontWeight: '600',
  },
  inputContainer: {
    position: 'relative',
    marginBottom: 15,
  },
  input: {
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 15,
    fontSize: 16,
    backgroundColor: '#F1F2F4',
    color: '#333',
  },
  inputError: {
    borderColor: COLORS.mainTabExamRed,
  },
  errorText: {
    color: COLORS.mainTabExamRed,
    fontSize: 12,
    marginBottom: 10,
    marginTop: -10,
    paddingLeft: 5,
  },
  loginButton: {
    backgroundColor: COLORS.mainTabExamRed,
    borderRadius: 8,
    paddingVertical: 15,
    alignItems: 'center',
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  disabledButton: {
    backgroundColor: '#cccccc',
  },
  infoText: {
    color: '#666',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 10,
  },
});

export default LoginScreen;
