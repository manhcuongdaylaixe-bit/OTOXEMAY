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
import {loginSchema} from '../../schemas/authSchema';
import {useNavigation} from '@react-navigation/native';
import {COLORS} from '@utils/constants';
import LogoText from '@assets/Logo_Text.svg';
import { RoleBasedAuthService } from '../../firebase';
import { USER_ROLES } from '../../constants/roles';

const LoginScreen = () => {
  const navigation = useNavigation();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      phone: '',
      password: '',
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

      console.log('Attempting login with:', phoneNumber);

      // Attempt login with Firebase directly
      const result = await RoleBasedAuthService.loginUser({
        phoneNumber,
        password: data.password,
      });

      if (result.requiresOTP) {
        // Navigate to OTP verification screen
        navigation.navigate('OTPVerificationScreen', {
          phoneNumber,
          isLogin: true,
          confirmation: result.confirmation,
        });
      } else if (result.user) {
        // Login successful
        Alert.alert('Thành công', 'Đăng nhập thành công!', [
          {
            text: 'OK',
            onPress: () => {
              // Navigate to main app based on role
              switch (result.role) {
                case USER_ROLES.USER:
                  navigation.reset({
                    index: 0,
                    routes: [{ name: 'StudentDashboard' }],
                  });
                  break;
                case USER_ROLES.TEACHER:
                  navigation.reset({
                    index: 0,
                    routes: [{ name: 'TeacherDashboard' }],
                  });
                  break;
                case USER_ROLES.ADMIN:
                  navigation.reset({
                    index: 0,
                    routes: [{ name: 'AdminDashboard' }],
                  });
                  break;
                default:
                  navigation.goBack();
              }
            },
          },
        ]);
      }
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert(
        'Lỗi đăng nhập', 
        error.message || 'Đăng nhập thất bại. Vui lòng kiểm tra thông tin và thử lại.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = () => {
    Alert.alert('Quên mật khẩu', 'Tính năng đang được phát triển!');
  };

  const handleRegister = () => {
    navigation.navigate('RegisterScreen');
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
                    // Nếu có ký tự không phải số thì không xử lý
                    if (!/^[0-9]*$/.test(text)) {
                      return;
                    }
                    onChange(text);
                  }}
                  onTextInput={event => {
                    // Ngăn chặn nhập ký tự không phải số
                    const inputChar = event.nativeEvent.text;
                    if (!/^[0-9]*$/.test(inputChar)) {
                      event.preventDefault();
                      return;
                    }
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

          {/* Password Input */}
          <Controller
            name="password"
            control={control}
            render={({field: {onChange, onBlur, value}}) => (
              <View style={styles.inputContainer}>
                <TextInput
                  style={[styles.input, errors.password && styles.inputError]}
                  placeholder="Mật khẩu"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  secureTextEntry={!showPassword}
                  placeholderTextColor="#999"
                  maxLength={20}
                />
                <TouchableOpacity
                  style={styles.eyeButton}
                  onPress={() => setShowPassword(!showPassword)}>
                  <Ionicons
                    name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                    size={20}
                    color="#999"
                  />
                </TouchableOpacity>
              </View>
            )}
          />
          {errors.password && (
            <Text style={styles.errorText}>{errors.password.message}</Text>
          )}

          {/* Forgot Password */}
          <TouchableOpacity
            style={styles.forgotButton}
            onPress={handleForgotPassword}>
            <Text style={styles.forgotText}>Quên mật khẩu?</Text>
          </TouchableOpacity>

          {/* Login Button */}
          <TouchableOpacity
            style={[styles.loginButton, isLoading && styles.disabledButton]}
            onPress={handleSubmit(onSubmit)}
            disabled={isLoading}>
            {isLoading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.loginButtonText}>ĐĂNG NHẬP</Text>
            )}
          </TouchableOpacity>

          {/* Register Link */}
          <View style={styles.registerContainer}>
            <Text style={styles.registerText}>Chưa có tài khoản? </Text>
            <TouchableOpacity onPress={handleRegister}>
              <Text style={styles.registerLink}>Đăng ký ngay</Text>
            </TouchableOpacity>
          </View>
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
    fontSize: 16,
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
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
  eyeButton: {
    position: 'absolute',
    right: 15,
    top: 15,
  },
  errorText: {
    color: COLORS.mainTabExamRed,
    fontSize: 12,
    marginBottom: 10,
    marginTop: -10,
    paddingLeft: 5,
  },
  forgotButton: {
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 30,
  },
  forgotText: {
    color: COLORS.mainTabExamRed,
    fontSize: 14,
    fontWeight: 'bold',
  },
  loginButton: {
    backgroundColor: COLORS.mainTabExamRed,
    borderRadius: 8,
    paddingVertical: 15,
    alignItems: 'center',
    marginBottom: 30,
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
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  registerText: {
    color: '#666',
    fontSize: 14,
  },
  registerLink: {
    color: COLORS.mainTabExamRed,
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default LoginScreen;
