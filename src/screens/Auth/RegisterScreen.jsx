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
  ScrollView,
  Image,
  ActivityIndicator,
  StatusBar,
  KeyboardAvoidingView,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useForm, Controller} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {z} from 'zod';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {COLORS, COLLECTIONS, USER_ROLES, USER_STATUS} from '@utils/constants';
import ToastService from '@utils/toast';
import LogoText from '@assets/Logo_Text.svg';
import YearPickerModal from '@components/YearPickerModal';
import LocationPickerModal from '@components/LocationPickerModal';
import AuthApiService from '@services/AuthApiService';

// Account types
const ACCOUNT_TYPES = [
  {label: 'Học viên', value: USER_ROLES.STUDENT},
  {label: 'Giáo viên', value: USER_ROLES.TEACHER},
];

// Generate years (current year - 18 to current year - 80)
const generateYears = () => {
  const currentYear = new Date().getFullYear();
  const years = [];
  for (let year = currentYear - 18; year >= currentYear - 80; year--) {
    years.push(year.toString());
  }
  return years;
};

// Register schema
const registerSchema = z
  .object({
    fullName: z
      .string()
      .min(2, 'Họ và tên phải có ít nhất 2 ký tự')
      .max(25, 'Họ và tên không được vượt quá 25 ký tự')
      .trim(),
    phoneNumber: z
      .string()
      .min(10, 'Số điện thoại phải có ít nhất 10 chữ số')
      .max(11, 'Số điện thoại không được quá 11 chữ số')
      .regex(/^[0-9]+$/, 'Số điện thoại chỉ được chứa các chữ số'),
    password: z.string().min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
    confirmPassword: z.string().min(1, 'Vui lòng xác nhận mật khẩu'),
    accountType: z.string().min(1, 'Vui lòng chọn loại tài khoản'),
    birthYear: z.string().optional(),
    province: z.string().optional(),
    district: z.string().optional(),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: 'Mật khẩu xác nhận không khớp',
    path: ['confirmPassword'],
  })
  .refine(
    data => {
      if (data.accountType === USER_ROLES.TEACHER) {
        return data.birthYear && data.birthYear.length > 0;
      }
      return true;
    },
    {
      message: 'Vui lòng chọn năm sinh',
      path: ['birthYear'],
    },
  )
  .refine(
    data => {
      if (data.accountType === USER_ROLES.TEACHER) {
        return data.province && data.province.length > 0;
      }
      return true;
    },
    {
      message: 'Vui lòng chọn khu vực dạy',
      path: ['province'],
    },
  )
  .refine(
    data => {
      if (data.accountType === USER_ROLES.TEACHER) {
        return data.district && data.district.length > 0;
      }
      return true;
    },
    {
      message: 'Vui lòng chọn quận/huyện',
      path: ['district'],
    },
  );

const RegisterScreen = () => {
  const navigation = useNavigation();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showYearPicker, setShowYearPicker] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: {errors},
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      phoneNumber: '',
      password: '',
      confirmPassword: '',
      accountType: USER_ROLES.STUDENT,
      birthYear: '',
      province: '',
      district: '',
    },
  });

  const watchAccountType = watch('accountType');
  const watchProvince = watch('province');
  const watchDistrict = watch('district');
  const watchBirthYear = watch('birthYear');

  const onSubmit = async data => {
    try {
      setIsLoading(true);

      // Prepare registration data for API
      const registrationData = {
        fullName: data.fullName.trim(),
        phoneNumber: data.phoneNumber.trim(),
        password: data.password,
        confirmPassword: data.confirmPassword,
        accountType: data.accountType,
      };

      // Add teacher-specific fields if applicable
      if (data.accountType === USER_ROLES.TEACHER) {
        registrationData.birthYear = data.birthYear;
        registrationData.province = data.province;
        registrationData.district = data.district;
      }

      // Call API
      const response = await AuthApiService.register(registrationData);

      if (!response || !response.data) {
        throw new Error('Đăng ký thất bại. Vui lòng thử lại.');
      }
      const successMessage =
        data.accountType === USER_ROLES.STUDENT
          ? 'Đăng ký thành công!'
          : 'Đăng ký thành công! Tài khoản đang chờ phê duyệt từ Admin.';

      ToastService.showSuccess(successMessage);

      // Navigate to login after a short delay with reset to prevent going back to register
      setTimeout(() => {
        navigation.reset({
          index: 0,
          routes: [{name: 'LoginScreen'}],
        });
      }, 1500);
    } catch (error) {
      console.error('Registration error:', error);

      // Handle API error response with friendly message
      let errorMessage = 'Đăng ký thất bại!';
      
      // Check for specific error messages
      if (error?.response?.data?.error === 'Phone number already registered') {
        errorMessage = 'Số điện thoại đã được sử dụng';
      } else if (error?.error === 'Phone number already registered') {
        errorMessage = 'Số điện thoại đã được sử dụng';
      } else if (error?.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error?.error) {
        errorMessage = error.error;
      } else if (error?.message) {
        errorMessage = error.message;
      }

      ToastService.showError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoToLogin = () => {
    navigation.reset({
      index: 0,
      routes: [{name: 'LoginScreen'}],
    });
  };

  const handleAccountTypeSelect = value => {
    setValue('accountType', value);
    // Reset conditional fields when switching account type
    if (value === USER_ROLES.STUDENT) {
      setValue('birthYear', '');
      setValue('province', '');
      setValue('district', '');
    }
  };

  const handleLocationConfirm = (province, district) => {
    setValue('province', province);
    setValue('district', district);
  };

  const handleYearSelect = year => {
    setValue('birthYear', year);
  };

  const years = generateYears();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.mainTabExamRed}
      />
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
          <LogoText height={24} />
        </View>
        <View></View>
      </View>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          {/* Form */}
          <View style={styles.formContainer}>
            {/* Full Name Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Họ và tên *</Text>
              <Controller
                control={control}
                name="fullName"
                render={({field: {onChange, onBlur, value}}) => (
                  <TextInput
                    style={[styles.input, errors.fullName && styles.inputError]}
                    placeholder="Nhập họ và tên"
                    placeholderTextColor="#999"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    autoCorrect={false}
                    maxLength={25}
                  />
                )}
              />
              {errors.fullName && (
                <Text style={styles.errorText}>{errors.fullName.message}</Text>
              )}
            </View>

            {/* Phone Number Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Số điện thoại *</Text>
              <Controller
                control={control}
                name="phoneNumber"
                render={({field: {onChange, onBlur, value}}) => (
                  <TextInput
                    style={[
                      styles.input,
                      errors.phoneNumber && styles.inputError,
                    ]}
                    placeholder="Nhập số điện thoại"
                    placeholderTextColor="#999"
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
                    maxLength={11}
                    autoCorrect={false}
                  />
                )}
              />
              {errors.phoneNumber && (
                <Text style={styles.errorText}>
                  {errors.phoneNumber.message}
                </Text>
              )}
            </View>

            {/* Password Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Mật khẩu *</Text>
              <Controller
                control={control}
                name="password"
                render={({field: {onChange, onBlur, value}}) => (
                  <View style={styles.passwordContainer}>
                    <TextInput
                      style={[
                        styles.passwordInput,
                        errors.password && styles.inputError,
                      ]}
                      placeholder="Nhập mật khẩu"
                      placeholderTextColor="#999"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      secureTextEntry={!showPassword}
                      autoCorrect={false}
                      autoCapitalize="none"
                    />
                    <TouchableOpacity
                      style={styles.eyeIcon}
                      onPress={() => setShowPassword(!showPassword)}>
                      <Ionicons
                        name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                        size={22}
                        color="#666"
                      />
                    </TouchableOpacity>
                  </View>
                )}
              />
              {errors.password && (
                <Text style={styles.errorText}>{errors.password.message}</Text>
              )}
            </View>

            {/* Confirm Password Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Xác nhận mật khẩu *</Text>
              <Controller
                control={control}
                name="confirmPassword"
                render={({field: {onChange, onBlur, value}}) => (
                  <View style={styles.passwordContainer}>
                    <TextInput
                      style={[
                        styles.passwordInput,
                        errors.confirmPassword && styles.inputError,
                      ]}
                      placeholder="Nhập lại mật khẩu"
                      placeholderTextColor="#999"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      secureTextEntry={!showConfirmPassword}
                      autoCorrect={false}
                      autoCapitalize="none"
                    />
                    <TouchableOpacity
                      style={styles.eyeIcon}
                      onPress={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }>
                      <Ionicons
                        name={
                          showConfirmPassword
                            ? 'eye-outline'
                            : 'eye-off-outline'
                        }
                        size={22}
                        color="#666"
                      />
                    </TouchableOpacity>
                  </View>
                )}
              />
              {errors.confirmPassword && (
                <Text style={styles.errorText}>
                  {errors.confirmPassword.message}
                </Text>
              )}
            </View>

            {/* Account Type Radio Buttons */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Chọn loại tài khoản *</Text>
              <Controller
                control={control}
                name="accountType"
                render={({field: {value}}) => (
                  <View style={styles.radioContainer}>
                    {ACCOUNT_TYPES.map(type => (
                      <TouchableOpacity
                        key={type.value}
                        style={styles.radioButton}
                        onPress={() => handleAccountTypeSelect(type.value)}>
                        <MaterialIcons
                          name={
                            value === type.value
                              ? 'radio-button-checked'
                              : 'radio-button-unchecked'
                          }
                          size={24}
                          color={
                            value === type.value
                              ? COLORS.mainTabExamRed
                              : '#999'
                          }
                        />
                        <Text
                          style={[
                            styles.radioLabel,
                            value === type.value && styles.radioLabelActive,
                          ]}>
                          {type.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              />
              {errors.accountType && (
                <Text style={styles.errorText}>
                  {errors.accountType.message}
                </Text>
              )}
            </View>

            {/* Conditional Teacher Fields */}
            {watchAccountType === USER_ROLES.TEACHER && (
              <>
                {/* Birth Year Picker */}
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Năm sinh *</Text>
                  <Controller
                    control={control}
                    name="birthYear"
                    render={({field: {value}}) => (
                      <TouchableOpacity
                        style={[
                          styles.pickerButton,
                          errors.birthYear && styles.inputError,
                        ]}
                        onPress={() => setShowYearPicker(true)}>
                        <Text
                          style={[
                            styles.pickerButtonText,
                            !value && styles.placeholderText,
                          ]}>
                          {value || 'Chọn năm sinh'}
                        </Text>
                        <Ionicons
                          name="chevron-down"
                          size={20}
                          color="#666"
                        />
                      </TouchableOpacity>
                    )}
                  />
                  {errors.birthYear && (
                    <Text style={styles.errorText}>
                      {errors.birthYear.message}
                    </Text>
                  )}
                </View>

                {/* Teaching Area Picker */}
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Khu vực dạy *</Text>
                  <Controller
                    control={control}
                    name="province"
                    render={({field: {value}}) => (
                      <TouchableOpacity
                        activeOpacity={0.7}
                        style={[
                          styles.pickerButton,
                          (errors.province || errors.district) &&
                            styles.inputError,
                        ]}
                        onPress={() => {
                          console.log('Opening location modal');
                          setShowLocationModal(true);
                        }}>
                        <Text
                          style={[
                            styles.pickerButtonText,
                            !value && styles.placeholderText,
                          ]}>
                          {value && watchDistrict
                            ? `${watchDistrict} - ${value}`
                            : 'Chọn khu vực dạy'}
                        </Text>
                        <Ionicons
                          name="chevron-forward"
                          size={20}
                          color="#666"
                        />
                      </TouchableOpacity>
                    )}
                  />
                  {errors.province && (
                    <Text style={styles.errorText}>
                      {errors.province.message}
                    </Text>
                  )}
                  {errors.district && (
                    <Text style={styles.errorText}>
                      {errors.district.message}
                    </Text>
                  )}
                </View>
              </>
            )}

            {/* Register Button */}
            <TouchableOpacity
              style={[styles.registerButton, isLoading && styles.buttonDisabled]}
              onPress={handleSubmit(onSubmit)}
              disabled={isLoading}>
              {isLoading ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <Text style={styles.registerButtonText}>Đăng ký</Text>
              )}
            </TouchableOpacity>

            {/* Login Link */}
            <View style={styles.loginLinkContainer}>
              <Text style={styles.loginLinkText}>Đã có tài khoản? </Text>
              <TouchableOpacity onPress={handleGoToLogin}>
                <Text style={styles.loginLink}>Đăng nhập</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Year Picker Modal */}
      <YearPickerModal
        visible={showYearPicker}
        onClose={() => setShowYearPicker(false)}
        onSelect={handleYearSelect}
        selectedYear={watchBirthYear}
        years={years}
      />

      {/* Location Picker Modal */}
      <LocationPickerModal
        visible={showLocationModal}
        onClose={() => setShowLocationModal(false)}
        onConfirm={handleLocationConfirm}
        initialProvince={watchProvince}
        initialDistrict={watchDistrict}
      />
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
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingBottom: 30,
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
  formContainer: {
    flex: 1,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  inputError: {
    borderColor: COLORS.mainTabExamRed,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
    backgroundColor: 'transparent',
  },
  eyeIcon: {
    paddingHorizontal: 15,
  },
  errorText: {
    color: COLORS.mainTabExamRed,
    fontSize: 12,
    marginTop: 5,
  },
  radioContainer: {
    flexDirection: 'row',
    gap: 30,
  },
  radioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  radioLabel: {
    fontSize: 16,
    color: '#666',
  },
  radioLabelActive: {
    color: '#333',
    fontWeight: '600',
  },
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  pickerButtonText: {
    fontSize: 16,
    color: '#333',
  },
  placeholderText: {
    color: '#999',
  },
  registerButton: {
    backgroundColor: COLORS.mainTabExamRed,
    borderRadius: 8,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 10,
  },
  registerButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonDisabledLight: {
    opacity: 0.5,
  },
  loginLinkContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  loginLinkText: {
    fontSize: 14,
    color: '#666',
  },
  loginLink: {
    fontSize: 14,
    color: COLORS.mainTabExamRed,
    fontWeight: '600',
  },
});

export default RegisterScreen;
