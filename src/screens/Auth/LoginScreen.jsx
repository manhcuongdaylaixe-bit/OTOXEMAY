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
import {COLORS, COLLECTIONS, USER_STATUS} from '@utils/constants';
import {verifyPassword} from '@utils/passwordUtils';
import ToastService from '@utils/toast';
import LogoText from '@assets/Logo_Text.svg';
import {DatabaseService} from '../../firebase';
import {z} from 'zod';
import {storage, USER_DATA_KEY} from '../../storage';

// Schema cho login với phone và password
const loginSchema = z.object({
  phone: z
    .string()
    .min(10, 'Số điện thoại phải có ít nhất 10 chữ số')
    .max(11, 'Số điện thoại không được quá 11 chữ số')
    .regex(/^[0-9]+$/, 'Số điện thoại chỉ được chứa các chữ số'),
  password: z
    .string()
    .min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
});

const LoginScreen = () => {
  const navigation = useNavigation();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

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

      // Get user document from Firestore
      const userDoc = await DatabaseService.getDocument(
        COLLECTIONS.USERS,
        phoneNumber,
      );

      if (!userDoc) {
        ToastService.showError('Số điện thoại chưa được đăng ký');
        return;
      }

      // Check account status
      if (userDoc.status === USER_STATUS.PENDING) {
        ToastService.showError('Tài khoản đang chờ phê duyệt từ Admin');
        return;
      }

      if (userDoc.status === USER_STATUS.BLOCKED) {
        ToastService.showError('Tài khoản đã bị khóa');
        return;
      }

      // Verify password
      const isPasswordValid = verifyPassword(data.password, userDoc.password);
      if (!isPasswordValid) {
        ToastService.showError('Mật khẩu không đúng');
        return;
      }

      // Update last login time
      await DatabaseService.updateDocument(COLLECTIONS.USERS, phoneNumber, {
        lastLoginAt: new Date().toISOString(),
      });

      // Save user data to storage (excluding password)
      const {password, ...userDataToStore} = userDoc;
      storage.set(USER_DATA_KEY, JSON.stringify(userDataToStore));

      console.log('Login successful');

      ToastService.showSuccess('Đăng nhập thành công!');

      // Navigate to main screen
      setTimeout(() => {
        navigation.reset({
          index: 0,
          routes: [{name: 'Main'}],
        });
      }, 500);
    } catch (error) {
      console.error('Login error:', error);
      ToastService.showError('Không thể đăng nhập. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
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

          {/* Register Link */}
          <View style={styles.registerContainer}>
            <Text style={styles.registerText}>Chưa có tài khoản? </Text>
            <TouchableOpacity onPress={handleRegister}>
              <Text style={styles.registerLink}>Đăng ký</Text>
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

export default LoginScreen;
