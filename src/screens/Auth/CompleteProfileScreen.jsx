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
  FlatList,
  Modal,
} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import {useForm, Controller} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {COLORS} from '@utils/constants';
import LogoText from '@assets/Logo_Text.svg';
import PhoneAuthService from '../../firebase/phoneAuthService';

// Schema validation cho complete profile
import {z} from 'zod';

const completeProfileSchema = z.object({
  fullName: z.string().min(2, 'Họ tên phải có ít nhất 2 ký tự'),
  birthYear: z.string().min(1, 'Vui lòng chọn năm sinh'),
  province: z.string().min(1, 'Vui lòng chọn tỉnh/thành phố'),
});

// Function to remove Vietnamese diacritics for better search
const removeVietnameseDiacritics = str => {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
};

const CompleteProfileScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {uid, phoneNumber} = route.params || {};

  const [isLoading, setIsLoading] = useState(false);
  const [showYearPicker, setShowYearPicker] = useState(false);
  const [showProvincePicker, setShowProvincePicker] = useState(false);
  const [selectedYear, setSelectedYear] = useState(null);
  const [selectedProvince, setSelectedProvince] = useState(null);
  const [provinceSearch, setProvinceSearch] = useState('');

  // Generate years from 1930 to current year
  const currentYear = new Date().getFullYear();
  const years = Array.from({length: currentYear - 1930 + 1}, (_, i) =>
    (currentYear - i).toString(),
  );

  // List of provinces in Vietnam
  const provinces = [
    'Thành phố Hồ Chí Minh',
    'Thành phố Hà Nội',
    'Thành phố Đà Nẵng',
    'Thành phố Hải Phòng',
    'Thành phố Cần Thơ',
    'Tỉnh An Giang',
    'Tỉnh Bà Rịa - Vũng Tàu',
    'Tỉnh Bắc Giang',
    'Tỉnh Bắc Kạn',
    'Tỉnh Bắc Ninh',
    'Tỉnh Bến Tre',
    'Tỉnh Bình Định',
    'Tỉnh Bình Dương',
    'Tỉnh Bình Phước',
    'Tỉnh Bình Thuận',
    'Tỉnh Cà Mau',
    'Tỉnh Cao Bằng',
    'Tỉnh Đắk Lắk',
    'Tỉnh Đắk Nông',
    'Tỉnh Điện Biên',
    'Tỉnh Đồng Nai',
    'Tỉnh Đồng Tháp',
    'Tỉnh Gia Lai',
    'Tỉnh Hà Giang',
    'Tỉnh Hà Nam',
    'Tỉnh Hà Tĩnh',
    'Tỉnh Hải Dương',
    'Tỉnh Hậu Giang',
    'Tỉnh Hòa Bình',
    'Tỉnh Hưng Yên',
    'Tỉnh Khánh Hòa',
    'Tỉnh Kiên Giang',
    'Tỉnh Kon Tum',
    'Tỉnh Lai Châu',
    'Tỉnh Lâm Đồng',
    'Tỉnh Lạng Sơn',
    'Tỉnh Lào Cai',
    'Tỉnh Long An',
    'Tỉnh Nam Định',
    'Tỉnh Nghệ An',
    'Tỉnh Ninh Bình',
    'Tỉnh Ninh Thuận',
    'Tỉnh Phú Thọ',
    'Tỉnh Phú Yên',
    'Tỉnh Quảng Bình',
    'Tỉnh Quảng Nam',
    'Tỉnh Quảng Ngãi',
    'Tỉnh Quảng Ninh',
    'Tỉnh Quảng Trị',
    'Tỉnh Sóc Trăng',
    'Tỉnh Sơn La',
    'Tỉnh Tây Ninh',
    'Tỉnh Thái Bình',
    'Tỉnh Thái Nguyên',
    'Tỉnh Thanh Hóa',
    'Tỉnh Thừa Thiên Huế',
    'Tỉnh Tiền Giang',
    'Tỉnh Trà Vinh',
    'Tỉnh Tuyên Quang',
    'Tỉnh Vĩnh Long',
    'Tỉnh Vĩnh Phúc',
    'Tỉnh Yên Bái',
  ];

  const {
    control,
    handleSubmit,
    setValue,
    formState: {errors},
  } = useForm({
    resolver: zodResolver(completeProfileSchema),
    defaultValues: {
      fullName: '',
      birthYear: '',
      province: '',
    },
  });

  const onSubmit = async data => {
    try {
      setIsLoading(true);

      if (!selectedYear || !selectedProvince) {
        Alert.alert('Lỗi', 'Vui lòng chọn đầy đủ thông tin');
        return;
      }

      // Tạo user profile trong Firestore
      const userInfo = {
        phoneNumber,
        fullName: data.fullName.trim(),
        province: selectedProvince,
        birthYear: parseInt(selectedYear),
        type: 'student', // Mặc định là student, có thể thay đổi thành 'admin' để test AdminNavigator
      };

      const result = await PhoneAuthService.createUserProfile(uid, userInfo);

      if (result.success) {
        Alert.alert('Thành công', 'Đăng ký thành công!', [
          {
            text: 'OK',
            onPress: () => {
              // Navigate to main app - MainNavigator will handle routing based on user type
              navigation.reset({
                index: 0,
                routes: [{name: 'Main'}],
              });
            },
          },
        ]);
      }
    } catch (error) {
      console.error('Complete profile error:', error);
      Alert.alert(
        'Lỗi',
        error.message || 'Không thể hoàn tất đăng ký. Vui lòng thử lại.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleYearSelection = year => {
    setSelectedYear(year);
    setValue('birthYear', year);
    setShowYearPicker(false);
  };

  const handleProvinceSelection = province => {
    setSelectedProvince(province);
    setValue('province', province);
    setShowProvincePicker(false);
    setProvinceSearch('');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.mainHeader}>
          <LogoText height={24} />
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          
          <View style={styles.welcomeContainer}>
            <Text style={styles.welcomeTitle}>Hoàn tất đăng ký</Text>
            <Text style={styles.welcomeSubtitle}>
              Vui lòng nhập thêm thông tin để hoàn tất quá trình đăng ký
            </Text>
          </View>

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

            {/* Birth Year and Province Row */}
            <View style={styles.rowContainer}>
              {/* Birth Year Input */}
              <View style={[styles.inputContainer, styles.halfWidth]}>
                <Text style={styles.label}>Năm sinh *</Text>
                <Controller
                  control={control}
                  name="birthYear"
                  render={({field: {onChange, onBlur, value}}) => {
                    if (value && value !== selectedYear) {
                      setSelectedYear(value);
                    }

                    return (
                      <TouchableOpacity
                        style={[
                          styles.input,
                          styles.dropdownInput,
                          errors.birthYear && styles.inputError,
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
                {errors.birthYear && (
                  <Text style={styles.errorText}>
                    {errors.birthYear.message}
                  </Text>
                )}
              </View>

              {/* Province Input */}
              <View style={[styles.inputContainer, styles.halfWidth]}>
                <Text style={styles.label}>Tỉnh/thành *</Text>
                <Controller
                  control={control}
                  name="province"
                  render={({field: {onChange, onBlur, value}}) => {
                    if (value && value !== selectedProvince) {
                      setSelectedProvince(value);
                    }

                    return (
                      <TouchableOpacity
                        style={[
                          styles.input,
                          styles.dropdownInput,
                          errors.province && styles.inputError,
                        ]}
                        onPress={() => setShowProvincePicker(true)}>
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
                {errors.province && (
                  <Text style={styles.errorText}>{errors.province.message}</Text>
                )}
              </View>
            </View>

            {/* Complete Button */}
            <TouchableOpacity
              style={[
                styles.completeButton,
                isLoading && styles.completeButtonDisabled,
              ]}
              onPress={handleSubmit(onSubmit)}
              disabled={isLoading}>
              <Text style={styles.completeButtonText}>
                {isLoading ? 'ĐANG XỬ LÝ...' : 'HOÀN TẤT ĐĂNG KÝ'}
              </Text>
            </TouchableOpacity>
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
            style={[styles.pickerModal, {width: '40%'}]}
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

      {/* Province Picker Modal */}
      {showProvincePicker && (
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => {
            setShowProvincePicker(false);
            setProvinceSearch('');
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
                value={provinceSearch}
                onChangeText={setProvinceSearch}
                autoCapitalize="none"
                autoCorrect={false}
                clearButtonMode="while-editing"
              />
            </View>

            <FlatList
              data={provinces.filter(province => {
                const normalizedProvince = removeVietnameseDiacritics(province);
                const normalizedSearch = removeVietnameseDiacritics(provinceSearch);
                return normalizedProvince.includes(normalizedSearch);
              })}
              keyExtractor={item => item}
              style={styles.pickerContent}
              renderItem={({item: province}) => (
                <TouchableOpacity
                  style={[
                    styles.pickerItem,
                    selectedProvince === province && styles.pickerItemSelected,
                  ]}
                  onPress={() => handleProvinceSelection(province)}>
                  <Text
                    style={[
                      styles.pickerItemText,
                      selectedProvince === province && styles.pickerItemTextSelected,
                    ]}>
                    {province}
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
    alignItems: 'center',
  },
  mainHeader: {
    alignItems: 'center',
  },
  welcomeContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.mainTabExamRed,
    marginBottom: 10,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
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
    borderColor: COLORS.mainTabExamRed,
    backgroundColor: '#FFF5F5',
  },
  errorText: {
    color: COLORS.mainTabExamRed,
    fontSize: 12,
    marginTop: 5,
    marginLeft: 5,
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
  completeButton: {
    backgroundColor: COLORS.mainTabExamRed,
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 30,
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
  completeButtonDisabled: {
    opacity: 0.7,
  },
  completeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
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

export default CompleteProfileScreen;
