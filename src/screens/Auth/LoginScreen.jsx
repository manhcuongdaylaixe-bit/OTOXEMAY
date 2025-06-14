import React, {useMemo, useState} from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import {zodResolver} from '@hookform/resolvers/zod';
import {Controller, useForm} from 'react-hook-form';
import {z} from 'zod';
// import GoogleIcon from '@assets/icons/google.png';
import {
  signInWithEmailPassword,
  signInWithGoogle,
} from '../../services/authService';
import {COLORS, TAB_NAME} from '../../utils/constants';

import ToastService from '@utils/toast';
import Ionicons from 'react-native-vector-icons/Ionicons';
const placeholderTextColor = 'rgba(8, 41, 98, 0.50)';

// --- Định nghĩa Schema Validation bằng Zod ---
const loginSchema = z.object({
  email: z
    .string()
    .min(1, {message: 'Vui lòng nhập Email hoặc Tên người dùng.'})
    .email({message: 'Định dạng email không hợp lệ.'}),
  password: z.string().min(6, {message: 'Mật khẩu phải có ít nhất 6 ký tự.'}),
});

// Suy ra kiểu dữ liệu từ schema (cho TypeScript, tùy chọn)
// type LoginFormInputs = z.infer<typeof loginSchema>;
// -------------------------------------------

const LoginScreen = ({navigation, route}) => {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  // ----------------------------------------------------
  const redirectTo = route.params?.redirectTo;
  // --- Sử dụng React Hook Form ---
  const {
    control,
    handleSubmit,
    formState: {errors},
    watch,
  } = useForm({
    resolver: zodResolver(loginSchema), // Kết nối Zod schema
    defaultValues: {
      // Giá trị mặc định cho form
      email: '',
      password: '',
    },
  });
  // --------------------------
  const formValues = watch();

  const isButtonDisabled = useMemo(() => {
    const fieldsToCheck = ['email', 'password'];

    return fieldsToCheck.some(fieldName => {
      const value = formValues[fieldName];
      // Điều kiện: Giá trị phải là string VÀ length của nó phải bằng 0
      return value.length === 0;
    });
  }, [formValues]);

  const checkBtnDisable = isButtonDisabled || isLoading;

  // --- Hàm xử lý khi submit form (đã validate thành công) ---
  const onSubmit = async data => {
    try {
      setIsLoading(true);

      const userCredential = await signInWithEmailPassword(
        data.email,
        data.password,
      );
      if (!userCredential) return;
      if (redirectTo) {
        navigation.reset({
          index: 0,
          routes: [
            {name: 'Main', params: {screen: redirectTo || TAB_NAME.EXAM}},
          ],
        });
      } else {
        navigation.reset({
          index: 0,
          routes: [{name: 'Main'}],
        });
      }
      Alert.alert('Thông báo', `Đăng nhập với Email: ${data.email}`);
    } catch (error) {
      console.error('error', error);
      ToastService.showError('Đăng nhập thất bại!');
    } finally {
      setIsLoading(false);
    }
  };

  // Hàm xử lý lỗi validate (tùy chọn, để debug)
  const onError = formErrors => {
    console.log('Form Validation Errors:', formErrors);
  };
  // --- Kết thúc xử lý submit ---

  const handleGoogleLogin = () => {
    signInWithGoogle();
  };
  const handleForgotPassword = () => {
    navigation.navigate('ForgotPassword');
  };
  const handleSignUp = () => {
    navigation.navigate('Signup');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollViewContent}
          keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>Đăng nhập</Text>
          <Text style={styles.subtitle}>
            Vui lòng đăng nhập để sử dụng tiện ích
          </Text>

          <View style={styles.form}>
            <View style={{flexDirection: 'row'}}>
              <Text style={styles.label}>Email / Tên người dùng</Text>
              <Text style={styles.labelRequired}>*</Text>
            </View>
            <Controller
              control={control}
              name="email" // Tên phải khớp với key trong Zod schema
              render={({field: {onChange, onBlur, value}}) => (
                <TextInput
                  style={[
                    styles.input,
                    styles.inputBackground,
                    errors.email && styles.inputError,
                  ]} // Style lỗi dựa vào errors.email
                  placeholder="Nhập email hoặc tên người dùng"
                  placeholderTextColor={placeholderTextColor}
                  onBlur={onBlur} // Quan trọng để RHF biết khi nào field bị blur (validate onBlur nếu cấu hình)
                  onChangeText={onChange} // Cập nhật giá trị qua RHF
                  value={value} // Giá trị được quản lý bởi RHF
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              )}
            />
            {/* Hiển thị lỗi Email từ RHF */}
            {errors.email && (
              <Text style={styles.errorText}>{errors.email.message}</Text>
            )}
            {/* ------------------------------- */}

            {/* --- Input Password với Controller --- */}
            <View style={{flexDirection: 'row'}}>
              <Text style={styles.label}>Mật khẩu</Text>
              <Text style={styles.labelRequired}>*</Text>
            </View>
            <View
              style={[
                styles.passwordContainer,
                styles.inputBackground,
                errors.password && styles.inputError,
              ]}>
              <Controller
                control={control}
                name="password" // Tên phải khớp với key trong Zod schema
                render={({field: {onChange, onBlur, value}}) => (
                  <TextInput
                    style={[styles.input, styles.passwordInput]}
                    placeholder="Nhập mật khẩu"
                    placeholderTextColor={placeholderTextColor}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                    secureTextEntry={!isPasswordVisible}
                  />
                )}
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
                onPress={() => setIsPasswordVisible(!isPasswordVisible)}>
                {isPasswordVisible ? (
                  <Ionicons name="eye-outline" size={20} />
                ) : (
                  <Ionicons name="eye-off-outline" size={20} />
                )}
              </TouchableOpacity>
            </View>
            {/* Hiển thị lỗi Password từ RHF */}
            {errors.password && (
              <Text style={styles.errorText}>{errors.password.message}</Text>
            )}
            {/* -------------------------------- */}

            {/* --- Options Row (giữ nguyên state riêng cho checkbox) --- */}
            <View style={styles.optionsRow}>
              <View style={styles.optionRowLeft}></View>
              <TouchableOpacity
                hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
                onPress={handleForgotPassword}>
                <Text style={styles.forgotPasswordText}>Quên mật khẩu?</Text>
              </TouchableOpacity>
            </View>
            {/* ---------------------------------------------------------- */}

            {/* --- Nút Đăng nhập (sử dụng handleSubmit) --- */}
            {/* handleSubmit sẽ chạy validate trước, nếu ok mới gọi onSubmit */}
            <TouchableOpacity
              style={[
                styles.loginButton,
                checkBtnDisable
                  ? {backgroundColor: COLORS.primaryLight}
                  : {backgroundColor: COLORS.primary},
              ]}
              onPress={handleSubmit(onSubmit, onError)}
              disabled={checkBtnDisable}>
              <Text style={styles.loginButtonText}>Đăng nhập</Text>
            </TouchableOpacity>
            {/* ----------------------------------------- */}

            {/* <View style={styles.separatorContainer}>
              <View style={styles.line} />
              <Text style={styles.separatorText}>Hoặc</Text>
              <View style={styles.line} />
            </View> */}

            {/* <TouchableOpacity
              style={styles.googleButton}
              onPress={handleGoogleLogin}>
              <Image source={GoogleIcon} />
              <Text style={styles.googleButtonText}>Đăng nhập với Google</Text>
            </TouchableOpacity> */}

            <View style={styles.signUpContainer}>
              <Text style={styles.signUpText}>Chưa có tài khoản? </Text>
              <TouchableOpacity
                hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
                onPress={handleSignUp}>
                <Text style={[styles.signUpText, styles.signUpLink]}>
                  Đăng ký
                </Text>
              </TouchableOpacity>
            </View>
            {/* ----------------------------- */}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  inputError: {
    borderColor: 'red',
  },
  errorText: {
    color: 'red',
    fontSize: 12,
    marginTop: -15,
    marginBottom: 10,
    marginLeft: 5,
  },
  safeArea: {flex: 1, backgroundColor: '#fff'},
  container: {flex: 1},
  scrollViewContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 50,
    paddingVertical: 20,
  },
  title: {
    fontFamily: 'Inter',
    fontSize: 24,
    color: '#082962',
    textAlign: 'center',
    marginBottom: 10,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 14,
    color: '#082962',
    textAlign: 'center',
    marginBottom: 40,
  },
  form: {width: '100%'},
  label: {
    fontSize: 14,
    color: '#082962',
    marginBottom: 8,
    marginLeft: 5,
    fontWeight: 400,
  },
  labelRequired: {
    color: 'red',
    marginLeft: 3,
  },
  input: {
    border: 'none',
    borderRadius: 10,
    paddingHorizontal: 21,
    paddingVertical: 15,
    fontSize: 13,
    marginBottom: 20,
    color: '#082962',
  },
  inputBackground: {
    backgroundColor: '#rgba(151, 212, 231, 0.20)',
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    border: 'none',
    borderRadius: 10,
    marginBottom: 20,
    position: 'relative',
  },
  passwordInput: {flex: 1, borderWidth: 0, marginBottom: 0},
  eyeIcon: {
    position: 'absolute',
    right: 20,
  },
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  optionRowLeft: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
  },
  loginButton: {
    borderRadius: 30,
    paddingVertical: 11,
    alignItems: 'center',
    marginVertical: 25,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.15,
    shadowRadius: 3.84,
    // elevation: 3,
  },
  loginButtonText: {color: '#fff', fontSize: 16, fontWeight: '400'},
  separatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 25,
  },
  line: {flex: 1, height: 0.5, backgroundColor: COLORS.primary},
  separatorText: {marginHorizontal: 10, color: '#082962', fontSize: 14},
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderWidth: 0.5,
    borderColor: COLORS.primary,
    borderRadius: 20,
    marginBottom: 25,
    marginHorizontal: 50,
    paddingVertical: 6,
  },
  googleIcon: {marginRight: 10},
  googleButtonText: {
    color: '#082962',
    fontSize: 14,
    fontWeight: '400',
    marginLeft: 10,
  },
  signUpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  signUpText: {fontSize: 14, color: '#082962', fontWeight: '400'},
  signUpLink: {color: COLORS.primary, fontWeight: '400', marginLeft: 5},
});
// --- Kết thúc Styles ---

export default LoginScreen;
