import React, {useState, useContext} from 'react';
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
  StatusBar,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

import {useForm, Controller} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {useNavigation} from '@react-navigation/native';
import {COLORS, TAB_NAME, USER_ROLES} from '@utils/constants';
import ToastService from '@utils/toast';
import LogoText from '@assets/Logo_Text.svg';
import AuthApiService from '@services/AuthApiService';
import {AuthContext} from '../../context/AuthContext';
import {z} from 'zod';
import notificationScheduler from '../../services/notificationScheduler';
import SubscriptionExpiredModal from '../../components/SubscriptionExpiredModal';
import AccountPendingModal from '../../components/AccountPendingModal';

// Schema cho login với phone và password
const loginSchema = z.object({
  phone: z
    .string()
    .min(10, 'Số điện thoại phải có ít nhất 10 chữ số')
    .max(11, 'Số điện thoại không được quá 11 chữ số')
    .regex(/^[0-9]+$/, 'Số điện thoại chỉ được chứa các chữ số'),
  password: z.string().min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
});

const LoginScreen = () => {
  const navigation = useNavigation();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showExpiredModal, setShowExpiredModal] = useState(false);
  const [showPendingModal, setShowPendingModal] = useState(false);
  const authContext = useContext(AuthContext);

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

      const phoneNumber = data.phone.trim();
      const password = data.password;

      // Call login API
      const response = await AuthApiService.login(phoneNumber, password);

      console.log('Login API response:', response);

      const {user, token, subscription} = response;
      if (!user || !token) {
        throw new Error('Dữ liệu người dùng không hợp lệ');
      }

      // Check if teacher account has expired subscription
      if (user.role === USER_ROLES.TEACHER && subscription && !subscription.isActive) {
        setShowExpiredModal(true);
        return;
      }

      // Update auth context - this will trigger MainNavigator to re-render and show correct navigator
      authContext.signIn({user, token, subscription});

      // Xóa local notifications nếu role là admin hoặc teacher
      if (
        user?.role === USER_ROLES.ADMIN ||
        user?.role === USER_ROLES.TEACHER
      ) {
        console.log('🗑️ Cancelling local notifications for admin/teacher');
        await notificationScheduler.cancelAll();
      }

      if (user?.role === USER_ROLES.STUDENT) {
        navigation.reset({
          index: 0,
          routes: [{name: 'StudentTabs', params: {screen: TAB_NAME.HOME}}],
        });
      }

      ToastService.showSuccess('Đăng nhập thành công!');
    } catch (error) {
      // console.error('Login error:', error);

      if (error?.error === 'Subscription expired') {
        setShowExpiredModal(true);
        return;
      }

      // Handle no subscription - show expired modal (same as expired)
      if (error?.error === 'No active subscription') {
        setShowExpiredModal(true);
        return;
      }

      // Handle pending account - show dialog instead of toast
      if (error?.error === 'Account is pending approval') {
        setShowPendingModal(true);
        return;
      }

      // Handle inactive account - show expired modal (same as locked)
      if (error?.error === 'Account is inactive') {
        setShowExpiredModal(true);
        return;
      }

      // Handle API error response with friendly message
      let errorMessage = 'Đăng nhập thất bại!';
      
      // Translate common API errors to Vietnamese
      if (error?.error === 'Invalid phone or password') {
        errorMessage = 'Số điện thoại hoặc mật khẩu không đúng';
      } else if (error?.message) {
        errorMessage = error.message;
      } else if (error?.error) {
        errorMessage = error.error;
      }

      ToastService.showError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = () => {
    navigation.navigate('RegisterScreen');
  };

  const handleBackPress = () => {
    // Try to go back if there's a previous screen, otherwise reset to Settings
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      // Reset to Settings screen if can't go back
      navigation.reset({
        index: 0,
        routes: [{name: 'StudentTabs', params: {screen: TAB_NAME.SETTING}}],
      });
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <SafeAreaView style={styles.container}>
        <StatusBar
          barStyle="dark-content"
          backgroundColor={COLORS.mainTabExamRed}
        />
        <View style={styles.header}>
          <View>
            <TouchableOpacity
              onPress={handleBackPress}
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
          <Text style={styles.formTitle}>Đăng nhập</Text>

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

          {/* Password Input */}
          <Controller
            name="password"
            control={control}
            render={({field: {onChange, onBlur, value}}) => (
              <View style={styles.inputContainer}>
                <View style={styles.passwordContainer}>
                  <TextInput
                    style={[
                      styles.input,
                      styles.passwordInput,
                      errors.password && styles.inputError,
                    ]}
                    placeholder="Mật khẩu"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    secureTextEntry={!showPassword}
                    placeholderTextColor="#999"
                    autoCapitalize="none"
                    autoCorrect={false}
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
              </View>
            )}
          />
          {errors.password && (
            <Text style={styles.errorText}>{errors.password.message}</Text>
          )}

          {/* Continue Button */}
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

          {/* Forgot Password Link */}
          <TouchableOpacity
            style={styles.forgotPasswordContainer}
            onPress={() => navigation.navigate('ForgotPasswordScreen')}>
            <Text style={styles.forgotPasswordText}>Quên mật khẩu?</Text>
          </TouchableOpacity>

          {/* Register Link */}
          <View style={styles.registerContainer}>
            <Text style={styles.registerText}>Chưa có tài khoản? </Text>
            <TouchableOpacity onPress={handleRegister}>
              <Text style={styles.registerLink}>Đăng ký</Text>
            </TouchableOpacity>
          </View>
        </View>

        <SubscriptionExpiredModal
          visible={showExpiredModal}
          onClose={() => setShowExpiredModal(false)}
        />

        <AccountPendingModal
          visible={showPendingModal}
          onClose={() => setShowPendingModal(false)}
        />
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
    borderWidth: 1,
  },
  passwordContainer: {
    position: 'relative',
  },
  passwordInput: {
    paddingRight: 50,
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
  forgotPasswordContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  forgotPasswordText: {
    color: COLORS.mainTabExamRed,
    fontSize: 14,
    fontWeight: '500',
  },
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 20,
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

const LoginScreenWithModal = () => {
  return (
    <>
      <LoginScreen />
    </>
  );
};

export default LoginScreenWithModal;
