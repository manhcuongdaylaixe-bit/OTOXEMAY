import React, {useState} from 'react';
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
  ScrollView,
} from 'react-native';
import {useForm, Controller} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {z} from 'zod';
import {UI} from '~/utils/constants';

// --- Placeholder Text Color ---
const placeholderTextColor = 'rgba(8, 41, 98, 0.50)';

// --- Zod Schema cho việc đặt lại mật khẩu ---
const resetPasswordSchema = z
  .object({
    password: z
      .string({required_error: 'Vui lòng nhập mật khẩu mới'})
      .min(6, {message: 'Mật khẩu cần ít nhất 6 ký tự'}),
    confirmPassword: z.string({
      required_error: 'Vui lòng xác nhận mật khẩu mới',
    }),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: 'Mật khẩu không khớp',
    path: ['confirmPassword'], // Gán lỗi cho trường confirmPassword
  });

// --- Component ---
const ResetPasswordScreen = ({route, navigation}) => {
  // Nhận thông tin cần thiết (ví dụ: email và token/otp đã xác thực) từ màn hình trước
  const email = route?.params?.email ?? null;
  const otp = route?.params?.otp ?? null; // Hoặc token

  // Kiểm tra nếu không có email hoặc otp/token thì quay lại hoặc báo lỗi
  // useEffect(() => {
  //   if (!email || !otp) {
  //     Alert.alert("Lỗi", "Thiếu thông tin để đặt lại mật khẩu.");
  //     navigation.navigate('Login'); // Hoặc quay lại màn hình phù hợp
  //   }
  // }, [email, otp, navigation]);

  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] =
    useState(false);

  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  // --- Xử lý khi nhấn nút Xác nhận ---
  const onSubmit = data => {
    console.log('Mật khẩu mới:', data.password);
    console.log('Thông tin xác thực:', {email, otp}); // Log email và otp/token nhận được
    // TODO: Gọi API để đặt lại mật khẩu mới
    // Ví dụ: callApiResetPassword(email, otp, data.password);
    Alert.alert('Thành công', 'Mật khẩu đã được thay đổi.');
    // Điều hướng đến màn hình thành công
    navigation.navigate('SuccessScreen', {resetStack: true});
  };

  const onError = formErrors => {
    console.log('Lỗi validation:', formErrors);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollViewContent}
          keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>Đổi mật khẩu</Text>
          <Text style={styles.subtitle}>Vui lòng nhập mật khẩu mới!</Text>

          <View style={styles.form}>
            {/* --- Mật khẩu mới --- */}
            <View style={{flexDirection: 'row'}}>
              <Text style={styles.label}>Mật khẩu</Text>
              <Text style={styles.labelRequired}>*</Text>
            </View>
            <View
              style={[
                styles.passwordContainer,
                styles.inputBackground,
                errors.password ? styles.inputError : null,
              ]}>
              <Controller
                control={control}
                name="password"
                render={({field: {onChange, onBlur, value}}) => (
                  <TextInput
                    style={[styles.input, styles.passwordInput]}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                    placeholder="Nhập mật khẩu mới"
                    placeholderTextColor={placeholderTextColor}
                    secureTextEntry={!isPasswordVisible}
                    autoCapitalize="none"
                  />
                )}
              />
              <TouchableOpacity
                style={styles.eyeIcon}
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

            {/* --- Nhập lại Mật khẩu mới --- */}
            <View style={{flexDirection: 'row'}}>
              <Text style={styles.label}>Nhập lại mật khẩu</Text>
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
                    placeholder="Nhập lại mật khẩu mới"
                    placeholderTextColor={placeholderTextColor}
                    secureTextEntry={!isConfirmPasswordVisible}
                    autoCapitalize="none"
                  />
                )}
              />
              <TouchableOpacity
                style={styles.eyeIcon}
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

            {/* --- Nút Xác nhận --- */}
            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleSubmit(onSubmit, onError)}>
              <Text style={styles.submitButtonText}>Xác nhận</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

// --- StyleSheet (Tiếp tục sử dụng và điều chỉnh từ các màn hình trước) ---
const styles = StyleSheet.create({
  safeArea: {flex: 1, backgroundColor: '#fff'},
  // container: {flex: 1},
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
  },
  labelRequired: {
    color: 'red',
    marginLeft: 3,
  },
  input: {
    // Style chung cho TextInput bên trong password container
    flex: 1,
    borderWidth: 0,
    paddingVertical: 15,
    paddingHorizontal: 21,
    fontSize: 13,
    color: '#082962',
  },
  inputBackground: {
    backgroundColor: 'rgba(151, 212, 231, 0.20)',
    borderRadius: 10,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    marginBottom: 20, // Khoảng cách giữa các input/lỗi
    // backgroundColor đã được áp dụng qua inputBackground
  },
  passwordInput: {
    // TextInput bên trong không cần style riêng nhiều nếu input đã có style chung
    marginBottom: 0, // Ghi đè nếu input có margin bottom
  },
  eyeIcon: {
    paddingRight: 20,
  },
  inputError: {
    borderColor: 'red',
    borderWidth: 1,
  },
  errorText: {
    color: 'red',
    fontSize: 12,
    marginTop: -15, // Kéo lỗi lên
    marginBottom: 10, // Khoảng cách đến input tiếp theo
    marginLeft: 5,
  },
  submitButton: {
    backgroundColor: UI.TEXT_FOCUS_COLOR,
    borderRadius: 30,
    paddingVertical: 11,
    alignItems: 'center',
    marginTop: 20, // Khoảng cách với input cuối
    width: '100%',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.15,
    shadowRadius: 3.84,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
  },
  // backButton: { position: 'absolute', top: 10, left: 10, padding: 10 }
});

export default ResetPasswordScreen;
