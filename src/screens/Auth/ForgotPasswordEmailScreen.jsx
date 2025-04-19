import React, {useMemo, useState} from 'react';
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
import {COLORS} from '../../utils/constants';

// --- Placeholder Text Color (lấy từ màn hình Login) ---
const placeholderTextColor = 'rgba(8, 41, 98, 0.50)';

// --- Zod Schema cho màn hình nhập Email ---
const forgotPasswordEmailSchema = z.object({
  email: z
    .string({required_error: 'Vui lòng nhập Email'})
    .email({message: 'Định dạng email không hợp lệ'}),
});

// --- Component ---
const ForgotPasswordEmailScreen = ({navigation}) => {
  const {
    control,
    handleSubmit,
    formState: {errors},
    watch,
  } = useForm({
    resolver: zodResolver(forgotPasswordEmailSchema),
    defaultValues: {
      email: '',
    },
  });
  const [isLoading, setIsLoading] = useState(false);
  const email = watch('email');

  const isDisableBtn = useMemo(() => {
    if (!email) return true;
    return false;
  }, [email]);
  const checkBtnDisable = isDisableBtn || isLoading;

  // --- Xử lý khi gửi mã thành công ---
  const onSubmit = data => {
    console.log('Email gửi đi:', data.email);
    // TODO: Gọi API để yêu cầu gửi mã OTP đến data.email
    Alert.alert('Thành công', `Mã xác thực đã được gửi đến ${data.email}`);
    // Điều hướng đến màn hình nhập OTP, truyền email theo
    navigation.navigate('ForgotPasswordOTP', {email: data.email});
  };

  // --- Xử lý lỗi validation ---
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
          <Text style={styles.title}>Quên mật khẩu?</Text>
          <Text style={styles.subtitle}>
            Vui lòng nhập email để thay đổi mật khẩu !
          </Text>

          <View style={styles.form}>
            {/* --- Input Email --- */}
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
                  placeholder="Example@domain.com"
                  placeholderTextColor={placeholderTextColor}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              )}
            />
            {errors.email && (
              <Text style={styles.errorText}>{errors.email.message}</Text>
            )}

            {/* --- Nút Gửi mã --- */}
            <TouchableOpacity
              style={[
                styles.submitButton,
                checkBtnDisable
                  ? {backgroundColor: COLORS.primaryLight}
                  : {backgroundColor: COLORS.primary},
              ]}
              disabled={checkBtnDisable}
              onPress={handleSubmit(onSubmit, onError)}
              hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
              <Text style={styles.submitButtonText}>Gửi mã</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

// --- StyleSheet (Dùng lại và điều chỉnh từ Login/Signup) ---
const styles = StyleSheet.create({
  safeArea: {flex: 1, backgroundColor: '#fff', justifyContent: 'center'},
  // container: { flex: 1 },
  scrollViewContent: {
    flexGrow: 1,
    justifyContent: 'center', // Căn giữa nội dung theo chiều dọc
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
    marginBottom: 40, // Tăng khoảng cách dưới subtitle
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
    borderWidth: 0,
    borderRadius: 10,
    paddingHorizontal: 21,
    paddingVertical: 15,
    fontSize: 13,
    marginBottom: 20,
    color: '#082962',
  },
  inputBackground: {
    backgroundColor: 'rgba(151, 212, 231, 0.20)',
    borderRadius: 10,
  },
  inputError: {
    borderColor: 'red',
    borderWidth: 1,
  },
  errorText: {
    color: 'red',
    fontSize: 12,
    marginTop: -15,
    marginBottom: 10,
    marginLeft: 5,
  },
  submitButton: {
    borderRadius: 30,
    paddingVertical: 11,
    alignItems: 'center',
    marginTop: 60, // Khoảng cách với input email
    width: '100%',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.15,
    shadowRadius: 3.84,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
  },
  // backButton: { position: 'absolute', top: 10, left: 10, padding: 10 } // Ví dụ nút Back
});

export default ForgotPasswordEmailScreen;
