import React, {useState, useCallback, useMemo} from 'react';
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
  FlatList,
  Modal,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useForm, Controller} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {registerSchema} from '../../schemas/authSchema';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {COLORS} from '@utils/constants';
import LogoText from '@assets/Logo_Text.svg';
import {RoleBasedAuthService} from '../../firebase';
import { USER_ROLES } from '../../constants/roles';

// Function to remove Vietnamese diacritics for better search
const removeVietnameseDiacritics = str => {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
};

const RegisterScreen = () => {
  const navigation = useNavigation();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Picker states
  const [showYearPicker, setShowYearPicker] = useState(false);
  const [showCityPicker, setShowCityPicker] = useState(false);
  const [selectedYear, setSelectedYear] = useState(null);
  const [selectedCity, setSelectedCity] = useState(null);
  const [citySearch, setCitySearch] = useState('');

  // Generate years from 1930 to current year
  const currentYear = new Date().getFullYear();
  const years = Array.from({length: currentYear - 1930 + 1}, (_, i) =>
    (currentYear - i).toString(),
  );

  // Updated list of cities/provinces in Vietnam (2024) with latest administrative divisions
  const cities = [
    // Các thành phố trực thuộc trung ương và trung tâm lớn
    'Thành phố Hồ Chí Minh',
    'Thành phố Hà Nội',
    'Thành phố Đà Nẵng',
    'Thành phố Hải Phòng',
    'Thành phố Cần Thơ',
    'Thành phố Huế',
    'Tỉnh Lâm Đồng', // Trung tâm du lịch Đà Lạt
    'Tỉnh Khánh Hòa', // Trung tâm du lịch Nha Trang

    // Các tỉnh thành còn lại (sắp xếp theo alphabet)
    'Tỉnh An Giang',
    'Tỉnh Bắc Ninh',
    'Tỉnh Cà Mau',
    'Tỉnh Cao Bằng',
    'Tỉnh Đắk Lắk',
    'Tỉnh Điện Biên',
    'Tỉnh Đồng Nai',
    'Tỉnh Đồng Tháp',
    'Tỉnh Gia Lai',
    'Tỉnh Hà Tĩnh',
    'Tỉnh Hưng Yên',
    'Tỉnh Lai Châu',
    'Tỉnh Lạng Sơn',
    'Tỉnh Lào Cai',
    'Tỉnh Nghệ An',
    'Tỉnh Ninh Bình',
    'Tỉnh Phú Thọ',
    'Tỉnh Quảng Ngãi',
    'Tỉnh Quảng Ninh',
    'Tỉnh Quảng Trị',
    'Tỉnh Sơn La',
    'Tỉnh Tây Ninh',
    'Tỉnh Thái Nguyên',
    'Tỉnh Thanh Hóa',
    'Tỉnh Tuyên Quang',
    'Tỉnh Vĩnh Long',
  ];

  const {
    control,
    handleSubmit,
    setValue,
    formState: {errors},
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      birthDate: '',
      city: '',
      phoneNumber: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async data => {
    try {
      setIsLoading(true);

      // Format phone number to E.164 format
      let phoneNumber = data.phoneNumber.trim();
      if (phoneNumber.startsWith('0')) {
        phoneNumber = '+84' + phoneNumber.substring(1);
      } else if (!phoneNumber.startsWith('+84')) {
        phoneNumber = '+84' + phoneNumber;
      }

      // Prepare registration data
      const registrationData = {
        phoneNumber,
        fullName: data.fullName.trim(),
        province: selectedCity,
        birthYear: parseInt(selectedYear),
        role: USER_ROLES.USER, // Default role for registration
      };

      console.log('Registration data:', registrationData);

      // Attempt registration with Firebase directly
      const result = await RoleBasedAuthService.registerUser(registrationData);
      console.log('result', result);
      if (result.confirmation) {
        // Navigate to OTP verification screen
        navigation.navigate('OTPVerificationScreen', {
          phoneNumber,
          registrationData,
          isRegistration: true,
          confirmation: result.confirmation,
        });
      } else if (result.user) {
        // Registration successful without OTP
        Alert.alert('Thành công', 'Đăng ký thành công!', [
          {
            text: 'OK',
            onPress: () => {
              navigation.reset({
                index: 0,
                routes: [{name: 'StudentDashboard'}],
              });
            },
          },
        ]);
      }
    } catch (error) {
      console.error('Registration error:', error);
      Alert.alert(
        'Lỗi đăng ký',
        error.message ||
          'Đăng ký thất bại. Vui lòng kiểm tra thông tin và thử lại.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoToLogin = () => {
    navigation.navigate('LoginScreen');
  };

  const formatDateInput = text => {
    // Remove all non-digit characters
    const cleanedText = text.replace(/\D/g, '');

    // Add slashes automatically
    let formattedText = cleanedText;
    if (cleanedText.length >= 2) {
      formattedText =
        cleanedText.substring(0, 2) + '/' + cleanedText.substring(2);
    }
    if (cleanedText.length >= 4) {
      formattedText =
        cleanedText.substring(0, 2) +
        '/' +
        cleanedText.substring(2, 4) +
        '/' +
        cleanedText.substring(4, 8);
    }

    return formattedText;
  };

  const handleYearSelection = year => {
    setSelectedYear(year);
    // Update form value with setValue method
    setValue('birthDate', year);
    setShowYearPicker(false);
  };

  const handleCitySelection = city => {
    setSelectedCity(city);
    // Update form value with setValue method
    setValue('city', city);
    setShowCityPicker(false);
    setCitySearch(''); // Clear search when selection is made
  };

  return (
    <SafeAreaView style={styles.container}>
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
                    autoCapitalize="words"
                    autoCorrect={false}
                  />
                )}
              />
              {errors.fullName && (
                <Text style={styles.errorText}>{errors.fullName.message}</Text>
              )}
            </View>

            {/* Birth Date and City Row */}
            <View style={styles.rowContainer}>
              {/* Birth Year Input */}
              <View style={[styles.inputContainer, styles.halfWidth]}>
                <Text style={styles.label}>Năm sinh</Text>
                <Controller
                  control={control}
                  name="birthDate"
                  render={({field: {onChange, onBlur, value}}) => {
                    // Update local state to keep UI in sync
                    if (value && value !== selectedYear) {
                      setSelectedYear(value);
                    }

                    return (
                      <TouchableOpacity
                        style={[
                          styles.input,
                          styles.dropdownInput,
                          errors.birthDate && styles.inputError,
                        ]}
                        onPress={() => setShowYearPicker(true)}>
                        <Text
                          style={
                            value ? styles.inputText : styles.placeholderText
                          }>
                          {value || 'Chọn năm'}
                        </Text>
                        <Ionicons
                          name="chevron-down-outline"
                          size={20}
                          color="#999"
                        />
                      </TouchableOpacity>
                    );
                  }}
                />
                {errors.birthDate && (
                  <Text style={styles.errorText}>
                    {errors.birthDate.message}
                  </Text>
                )}
              </View>

              {/* City/Province Input */}
              <View style={[styles.inputContainer, styles.halfWidth]}>
                <Text style={styles.label}>Tỉnh/thành:</Text>
                <Controller
                  control={control}
                  name="city"
                  render={({field: {onChange, onBlur, value}}) => {
                    // Update local state to keep UI in sync
                    if (value && value !== selectedCity) {
                      setSelectedCity(value);
                    }

                    return (
                      <TouchableOpacity
                        style={[
                          styles.input,
                          styles.dropdownInput,
                          errors.city && styles.inputError,
                        ]}
                        onPress={() => setShowCityPicker(true)}>
                        <Text
                          style={
                            value ? styles.inputText : styles.placeholderText
                          }>
                          {value || 'Chọn tỉnh/thành'}
                        </Text>
                        <Ionicons
                          name="chevron-down-outline"
                          size={20}
                          color="#999"
                        />
                      </TouchableOpacity>
                    );
                  }}
                />
                {errors.city && (
                  <Text style={styles.errorText}>{errors.city.message}</Text>
                )}
              </View>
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
              <View style={styles.passwordContainer}>
                <Controller
                  control={control}
                  name="password"
                  render={({field: {onChange, onBlur, value}}) => (
                    <TextInput
                      style={[
                        styles.input,
                        styles.passwordInput,
                        errors.password && styles.inputError,
                      ]}
                      placeholder="Nhập mật khẩu"
                      placeholderTextColor="#999"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                      maxLength={20}
                    />
                  )}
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
              {errors.password && (
                <Text style={styles.errorText}>{errors.password.message}</Text>
              )}
            </View>

            {/* Confirm Password Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Xác nhận mật khẩu *</Text>
              <View style={styles.passwordContainer}>
                <Controller
                  control={control}
                  name="confirmPassword"
                  render={({field: {onChange, onBlur, value}}) => (
                    <TextInput
                      style={[
                        styles.input,
                        styles.passwordInput,
                        errors.confirmPassword && styles.inputError,
                      ]}
                      placeholder="Nhập lại mật khẩu"
                      placeholderTextColor="#999"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      secureTextEntry={!showConfirmPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                  )}
                />
                <TouchableOpacity
                  style={styles.eyeButton}
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                  <Ionicons
                    name={
                      showConfirmPassword ? 'eye-outline' : 'eye-off-outline'
                    }
                    size={20}
                    color="#999"
                  />
                </TouchableOpacity>
              </View>
              {errors.confirmPassword && (
                <Text style={styles.errorText}>
                  {errors.confirmPassword.message}
                </Text>
              )}
            </View>

            {/* Register Button */}
            <TouchableOpacity
              style={[
                styles.registerButton,
                isLoading && styles.registerButtonDisabled,
              ]}
              onPress={handleSubmit(onSubmit)}
              disabled={isLoading}>
              <Text style={styles.registerButtonText}>
                {isLoading ? 'ĐANG ĐĂNG KÝ...' : 'ĐĂNG KÝ'}
              </Text>
            </TouchableOpacity>

            {/* Login Link */}
            <View style={styles.loginContainer}>
              <Text style={styles.loginText}>Đã có tài khoản? </Text>
              <TouchableOpacity onPress={handleGoToLogin}>
                <Text style={styles.loginLink}>Đăng nhập ngay</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      {/* Year Picker Modal */}
      {showYearPicker && (
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowYearPicker(false)}>
          <TouchableOpacity
            style={[styles.pickerModal, {width: '40%', display: 'flex'}]}
            activeOpacity={1}
            onPress={e => e.stopPropagation()}>
            <FlatList
              data={years}
              keyExtractor={item => item}
              style={styles.pickerContent}
              renderItem={({item: year}) => (
                <TouchableOpacity
                  style={[
                    styles.pickerItem,
                    selectedYear === year && styles.pickerItemSelected,
                  ]}
                  onPress={() => handleYearSelection(year)}>
                  <Text
                    style={[
                      styles.pickerItemText,
                      selectedYear === year && styles.pickerItemTextSelected,
                    ]}>
                    {year}
                  </Text>
                </TouchableOpacity>
              )}
              initialNumToRender={15}
              maxToRenderPerBatch={10}
              windowSize={10}
            />
          </TouchableOpacity>
        </TouchableOpacity>
      )}

      {/* City Picker Modal */}
      {showCityPicker && (
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => {
            setShowCityPicker(false);
            setCitySearch(''); // Clear search when closing
          }}>
          <TouchableOpacity
            style={styles.pickerModal}
            activeOpacity={1}
            onPress={e => e.stopPropagation()}>
            {/* Search input */}
            <View style={styles.searchContainer}>
              <TextInput
                style={styles.searchInput}
                placeholder="Tìm kiếm tỉnh/thành..."
                value={citySearch}
                onChangeText={setCitySearch}
                autoCapitalize="none"
                autoCorrect={false}
                clearButtonMode="while-editing"
              />
            </View>

            <FlatList
              data={cities.filter(city => {
                const normalizedCity = removeVietnameseDiacritics(city);
                const normalizedSearch = removeVietnameseDiacritics(citySearch);
                return normalizedCity.includes(normalizedSearch);
              })}
              keyExtractor={item => item}
              style={styles.pickerContent}
              renderItem={({item: city}) => (
                <TouchableOpacity
                  style={[
                    styles.pickerItem,
                    selectedCity === city && styles.pickerItemSelected,
                  ]}
                  onPress={() => {
                    handleCitySelection(city);
                    setCitySearch(''); // Clear search when selection is made
                  }}>
                  <Text
                    style={[
                      styles.pickerItemText,
                      selectedCity === city && styles.pickerItemTextSelected,
                    ]}>
                    {city}
                  </Text>
                </TouchableOpacity>
              )}
              initialNumToRender={15}
              maxToRenderPerBatch={10}
              windowSize={10}
            />
          </TouchableOpacity>
        </TouchableOpacity>
      )}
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
    borderWidth: 0,
  },
  inputError: {
    // borderWidth: 1,
    borderColor: COLORS.mainTabExamRed,
    backgroundColor: '#FFF5F5',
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
    top: 12,
    // padding: 5,
  },
  errorText: {
    color: COLORS.mainTabExamRed,
    fontSize: 12,
    marginTop: 5,
    marginLeft: 5,
  },
  registerButton: {
    backgroundColor: COLORS.mainTabExamRed,
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 30,
    shadowColor: COLORS.mainTabExamRed,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  registerButtonDisabled: {
    opacity: 0.7,
  },
  registerButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 20,
  },
  loginText: {
    color: '#666',
    fontSize: 14,
  },
  loginLink: {
    color: COLORS.mainTabExamRed,
    fontSize: 14,
    fontWeight: 'bold',
  },
  rowContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfWidth: {
    width: '48%',
  },
  dropdownInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inputText: {
    fontSize: 16,
    color: '#333',
    maxWidth: '80%',
    overflow: 'hidden',
  },
  placeholderText: {
    fontSize: 16,
    color: '#999',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  pickerModal: {
    backgroundColor: 'white',
    borderRadius: 10,
    width: '80%',
    maxHeight: '70%',
    padding: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  searchContainer: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    marginBottom: 5,
  },
  searchInput: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: '#333',
  },
  pickerContent: {
    maxHeight: 400,
  },
  pickerItem: {
    paddingVertical: 12,
    paddingHorizontal: 10,
    alignItems: 'center',
    // borderBottomWidth: 1,
    // borderBottomColor: '#f0f0f0',
  },
  pickerItemSelected: {
    backgroundColor: '#f8f8f8',
  },
  pickerItemText: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
  },
  pickerItemTextSelected: {
    color: COLORS.mainTabExamRed,
    fontWeight: 'bold',
  },
});

export default RegisterScreen;
