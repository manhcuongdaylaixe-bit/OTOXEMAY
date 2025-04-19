import React, {useMemo, useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  KeyboardAvoidingView, // Thêm KeyboardAvoidingView
  Platform, // Thêm Platform
  Image, // Thêm Image (mặc dù không dùng ở đây nhưng để giống import)
} from 'react-native';
import CheckBox from '@react-native-community/checkbox';
import {useForm, Controller} from 'react-hook-form';
import {z} from 'zod';
import {zodResolver} from '@hookform/resolvers/zod';
// --- Sử dụng lại Icon từ LoginScreen ---
import {COLORS} from '../../utils/constants';
import {signUpWithEmailPassword} from '../../services/authService';
// ------------------------------------

// --- Lấy placeholderTextColor từ LoginScreen ---
const placeholderTextColor = 'rgba(8, 41, 98, 0.50)';
// -------------------------------------------

// --- Định nghĩa Zod Schema (giữ nguyên) ---
const registrationSchema = z
  .object({
    username: z
      .string({required_error: 'Tên người dùng là bắt buộc'})
      .min(3, {message: 'Tên người dùng cần ít nhất 3 ký tự'})
      .trim(),
    email: z
      .string({required_error: 'Email là bắt buộc'})
      .email({message: 'Địa chỉ email không hợp lệ'}),
    password: z
      .string({required_error: 'Mật khẩu là bắt buộc'})
      .min(6, {message: 'Mật khẩu cần ít nhất 6 ký tự'}),
    confirmPassword: z.string({required_error: 'Vui lòng xác nhận mật khẩu'}),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: 'Mật khẩu không khớp',
    path: ['confirmPassword'],
  });

const RegistrationScreen = ({navigation}) => {
  // Thêm navigation prop nếu cần điều hướng
  const [isLoading, setIsLoading] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] =
    useState(false);

  const {
    control,
    handleSubmit,
    formState: {errors},
    watch,
  } = useForm({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const formValues = watch();
  const isButtonDisabled = useMemo(() => {
    const fieldsToCheck = ['email', 'password', 'username', 'confirmPassword'];

    return fieldsToCheck.some(fieldName => {
      const value = formValues[fieldName];
      // Điều kiện: Giá trị phải là string VÀ length của nó phải bằng 0
      return value.length === 0;
    });
  }, [formValues]);

  const checkBtnDisable = isButtonDisabled || isLoading;

  const onSubmit = async data => {
    try {
      setIsLoading(true);
      console.log('Dữ liệu form hợp lệ:', data);
      await signUpWithEmailPassword(data);
      Alert.alert('Đăng ký thành công!', JSON.stringify(data));
      navigation.replace('Auth', {screen: 'Login'});
    } catch (error) {
      // Alert.alert(error);
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const onError = formErrors => {
    console.log('Lỗi form (Zod):', formErrors);
  };

  const handleGoToLogin = () => {
    navigation.navigate('Login'); // Giả sử màn hình login có tên là 'Login'
  };

  return (
    // --- Sử dụng cấu trúc layout giống LoginScreen ---
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollViewContent}
          keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>Đăng ký tài khoản</Text>
          <Text style={styles.subtitle}>Vui lòng điền đầy đủ thông tin !</Text>

          <View style={styles.form}>
            {/* --- Tên người dùng --- */}
            {/* Áp dụng cấu trúc Label + Required giống LoginScreen */}
            <View style={{flexDirection: 'row'}}>
              <Text style={styles.label}>Tên người dùng</Text>
              <Text style={styles.labelRequired}>*</Text>
            </View>
            <Controller
              control={control}
              name="username"
              render={({field: {onChange, onBlur, value}}) => (
                <TextInput
                  // Áp dụng style input giống LoginScreen
                  style={[
                    styles.input,
                    styles.inputBackground,
                    errors.username ? styles.inputError : null, // Thêm inputError nếu có lỗi
                  ]}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  placeholder="Nhập tên người dùng"
                  placeholderTextColor={placeholderTextColor} // Sử dụng placeholder color
                  autoCapitalize="none"
                />
              )}
            />
            {/* Áp dụng style errorText giống LoginScreen */}
            {errors.username && (
              <Text style={styles.errorText}>{errors.username.message}</Text>
            )}

            {/* --- Email --- */}
            <View style={{flexDirection: 'row'}}>
              <Text style={styles.label}>Email</Text>
              <Text style={styles.labelRequired}>*</Text>
            </View>
            <Controller
              control={control}
              name="email"
              render={({field: {onChange, onBlur, value}}) => (
                <TextInput
                  style={[
                    styles.input,
                    styles.inputBackground,
                    errors.email ? styles.inputError : null,
                  ]}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  placeholder="Example@gmail.com"
                  placeholderTextColor={placeholderTextColor}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              )}
            />
            {errors.email && (
              <Text style={styles.errorText}>{errors.email.message}</Text>
            )}

            {/* --- Mật khẩu --- */}
            <View style={{flexDirection: 'row'}}>
              <Text style={styles.label}>Mật khẩu</Text>
              <Text style={styles.labelRequired}>*</Text>
            </View>
            {/* Áp dụng cấu trúc password container giống LoginScreen */}
            <View
              style={[
                styles.passwordContainer,
                styles.inputBackground,
                errors.password ? styles.inputError : null, // Thêm inputError cho cả container
              ]}>
              <Controller
                control={control}
                name="password"
                render={({field: {onChange, onBlur, value}}) => (
                  <TextInput
                    // Style cho TextInput bên trong password container
                    style={[styles.input, styles.passwordInput]}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                    placeholder="Nhập mật khẩu"
                    placeholderTextColor={placeholderTextColor}
                    secureTextEntry={!isPasswordVisible}
                    autoCapitalize="none"
                  />
                )}
              />
              {/* Sử dụng lại cấu trúc và Icon từ LoginScreen */}
              <TouchableOpacity
                style={styles.eyeIcon}
                hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
                onPress={() => setIsPasswordVisible(!isPasswordVisible)}>
                {/* {isPasswordVisible ? (
                  <EyeOpenIcon width={20} height={20} />
                ) : (
                  <EyeCloseIcon width={20} height={20} />
                )} */}
              </TouchableOpacity>
            </View>
            {errors.password && (
              <Text style={styles.errorText}>{errors.password.message}</Text>
            )}

            {/* --- Nhập lại Mật khẩu --- */}
            <View style={{flexDirection: 'row'}}>
              <Text style={styles.label}>Nhập lại Mật khẩu</Text>
              <Text style={styles.labelRequired}>*</Text>
            </View>
            <View
              style={[
                styles.passwordContainer,
                styles.inputBackground,
                errors.confirmPassword ? styles.inputError : null,
              ]}>
              <Controller
                control={control}
                name="confirmPassword"
                render={({field: {onChange, onBlur, value}}) => (
                  <TextInput
                    style={[styles.input, styles.passwordInput]}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                    placeholder="Nhập lại mật khẩu"
                    placeholderTextColor={placeholderTextColor}
                    secureTextEntry={!isConfirmPasswordVisible}
                    autoCapitalize="none"
                  />
                )}
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
                onPress={() =>
                  setIsConfirmPasswordVisible(!isConfirmPasswordVisible)
                }>
                {isConfirmPasswordVisible ? (
                  <EyeOpenIcon width={20} height={20} />
                ) : (
                  <EyeCloseIcon width={20} height={20} />
                )}
              </TouchableOpacity>
            </View>
            {errors.confirmPassword && (
              <Text style={styles.errorText}>
                {errors.confirmPassword.message}
              </Text>
            )}

            {/* --- Nút Đăng ký --- */}
            {/* Áp dụng style button giống LoginScreen */}
            <TouchableOpacity
              style={[
                styles.loginButton,
                checkBtnDisable
                  ? {backgroundColor: COLORS.primaryLight}
                  : {backgroundColor: COLORS.primary},
              ]} // Sử dụng style của login button
              onPress={handleSubmit(onSubmit, onError)}
              disabled={checkBtnDisable}>
              <Text style={styles.loginButtonText}>Đăng ký</Text>
            </TouchableOpacity>

            {/* --- Link Đăng nhập --- */}
            {/* Áp dụng style giống phần Sign Up ở LoginScreen */}
            <View style={styles.signUpContainer}>
              <Text style={styles.signUpText}>Đã có tài khoản? </Text>
              <TouchableOpacity
                hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
                onPress={handleGoToLogin}>
                <Text style={[styles.signUpText, styles.signUpLink]}>
                  Đăng nhập
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

// --- StyleSheet --- (Kết hợp và điều chỉnh từ LoginScreen)
const styles = StyleSheet.create({
  // Style lỗi (giữ nguyên từ Login)
  inputError: {
    borderColor: 'red', // Thêm viền đỏ rõ ràng hơn
    borderWidth: 1, // Cần borderWidth để borderColor có tác dụng
  },
  errorText: {
    color: 'red',
    fontSize: 12,
    marginTop: -15, // Kéo lên gần input hơn
    marginBottom: 10, // Khoảng cách trước input tiếp theo
    marginLeft: 5, // Căn lề trái một chút
  },
  // Layout cơ bản (giữ nguyên từ Login)
  safeArea: {flex: 1, backgroundColor: '#fff'},
  container: {flex: 1},
  scrollViewContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 50,
    paddingTop: 15,
    paddingBottom: 50,
  },
  // Text Styles (giữ nguyên từ Login)
  title: {
    fontFamily: 'Inter', // Giả định font Inter đã được cài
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
    marginBottom: 30, // Giảm khoảng cách dưới sub title một chút
  },
  form: {width: '100%'},
  label: {
    fontSize: 14,
    color: '#082962',
    marginBottom: 8,
    marginLeft: 5, // Thêm căn lề trái
    // fontWeight: '400', // Bỏ fontWeight nếu muốn mặc định
  },
  labelRequired: {
    color: 'red',
    marginLeft: 3,
    // fontSize: 14, // Đảm bảo cùng kích thước với label
  },
  // Input Styles (giữ nguyên từ Login)
  input: {
    // border: 'none', // React Native không có thuộc tính 'border' trực tiếp
    borderWidth: 0, // Thay thế bằng borderWidth: 0 nếu không muốn viền mặc định
    borderRadius: 10,
    paddingHorizontal: 21,
    paddingVertical: 15,
    fontSize: 13,
    marginBottom: 20, // Giữ khoảng cách dưới input
    color: '#082962',
    // inputBackground đã được áp dụng riêng
  },
  inputBackground: {
    backgroundColor: 'rgba(151, 212, 231, 0.20)', // Giữ màu nền
    borderRadius: 10, // Cần borderRadius ở đây nữa nếu input không có viền
  },
  // Password Styles (giữ nguyên từ Login)
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    // borderWidth: 0, // Bỏ viền ở container ngoài
    borderRadius: 10,
    marginBottom: 20,
    position: 'relative',
  },
  passwordInput: {
    flex: 1,
    borderWidth: 0, // Không cần viền cho input bên trong
    marginBottom: 0, // Bỏ margin bottom của input bên trong
    paddingVertical: 15, // Giữ padding dọc
    paddingHorizontal: 21, // Giữ padding ngang
    fontSize: 13, // Giữ font size
    color: '#082962', // Giữ màu chữ
    // Không cần backgroundColor vì container ngoài đã có
  },
  eyeIcon: {
    position: 'absolute',
    right: 20,
  },
  // --- Styles cho Checkbox Row (MỚI - cần tinh chỉnh) ---
  checkboxWrapper: {
    flexDirection: 'row',
    alignItems: 'center', // Căn giữa checkbox và text
    width: '100%',
    marginBottom: 5, // Khoảng cách dưới trước khi hiển thị lỗi (nếu có)
    // paddingHorizontal: 5, // Thêm padding nếu cần
  },
  checkbox: {
    // React Native Community Checkbox có thể khó style trực tiếp kích thước
    // Dùng transform để thay đổi kích thước nếu cần
    transform: [{scaleX: 0.9}, {scaleY: 0.9}], // Thu nhỏ một chút
    marginRight: 5, // Khoảng cách phải với text
    marginLeft: -5, // Kéo sát lề trái hơn một chút
  },
  agreeLabel: {
    flex: 1, // Để text chiếm không gian còn lại
    fontSize: 14, // Giữ kích thước chữ
    color: '#082962', // Giữ màu chữ
    lineHeight: 18, // Tăng khoảng cách dòng cho dễ đọc
  },
  linkText: {
    color: COLORS.primary, // Giữ màu link
    // fontWeight: 'bold', // Có thể thêm đậm nếu muốn
    textDecorationLine: 'underline', // Thêm gạch chân nếu muốn
  },
  agreeError: {
    marginTop: -5, // Kéo lỗi lên gần checkbox hơn
    marginBottom: 15, // Khoảng cách đến nút submit
  },
  // --- End Styles cho Checkbox Row ---
  // Submit Button Styles (dùng style của loginButton)
  loginButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 30,
    paddingVertical: 11, // Giữ padding dọc
    alignItems: 'center',
    marginVertical: 20, // Khoảng cách trên
    width: '100%', // Cho nút rộng hết
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.15,
    shadowRadius: 3.84,
  },
  loginButtonText: {
    // Đổi tên thành submitButtonText nếu muốn
    color: '#fff',
    fontSize: 16,
    fontWeight: '400',
  },
  signUpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    // marginBottom:50
  },
  signUpText: {
    fontSize: 14,
    color: '#082962',
    fontWeight: '400',
  },
  signUpLink: {
    color: COLORS.primary,
    fontWeight: '400',
    marginLeft: 5,
  },
});
// --- Kết thúc Styles ---

export default RegistrationScreen;
