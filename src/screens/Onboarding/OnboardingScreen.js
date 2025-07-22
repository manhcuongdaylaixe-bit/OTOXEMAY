import React, {useState} from 'react';
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import Ionicons from 'react-native-vector-icons/Ionicons';
import {COLORS} from '../../utils/constants';
import {commonStyles} from './style/commonStyles';
import {setHeOnboading} from '../../storage';
import {useNavigation, useRoute} from '@react-navigation/native';

const heOptions = [
  {label: 'Dân sự', value: 1},
  {label: 'Công An', value: 2},
];

export default function OnboardingScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const params = route.params;
  const [selectedHe, setSelectedHe] = useState(params?.heValue || null);
  const isButtonEnabled = selectedHe !== null;

  const handleNext = () => {
    if (!isButtonEnabled) return;
    setHeOnboading(selectedHe);
    if (params?.isSetting) {
      if (navigation.canGoBack()) navigation.goBack();
      return;
    }
    navigation.navigate('OnboardingScreen2');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={styles.safeArea.backgroundColor}
      />
      <View
        style={[
          !params?.isSetting
            ? styles.centeringWrapper
            : {flex: 1, paddingHorizontal: 20, paddingTop: 30},
        ]}>
        <View style={styles.container}>
          {!params?.isSetting && (
            <>
              <Text style={styles.welcomeTitle}>CHÀO MỪNG BẠN</Text>
              <Text style={styles.welcomeSubtitle}>
               Vui lòng chọn hệ đào tạo và hạng GPLX
              </Text>
            </>
          )}

          {/* Phần Chọn Hệ */}
          <View style={styles.section}>
            {!params?.isSetting && (
              <>
                <Text style={styles.sectionTitle}>Hệ đào tạo</Text>
              </>
            )}
            {heOptions.map(option => {
              const isSelected = selectedHe === option.value;
              return (
                <TouchableOpacity
                  key={option.value} // Thêm key prop cho mỗi phần tử trong map
                  style={[
                    styles.optionRow,
                    commonStyles.cardShadow,
                    isSelected && styles.optionRowSelected,
                  ]}
                  onPress={() => setSelectedHe(option.value)}
                  activeOpacity={0.8}>
                  <Text
                    style={[
                      styles.optionText,
                      isSelected && styles.optionTextSelected,
                    ]}>
                    {option.label}
                  </Text>
                  <View
                    style={[
                      commonStyles.radioCircle,
                      isSelected
                        ? commonStyles.radioSelected
                        : commonStyles.radioUnselected,
                    ]}>
                    {isSelected && (
                      <Ionicons name="checkmark" size={18} color="#fff" />
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
          {/* Nút Bắt Đầu Học */}
          <TouchableOpacity
            style={[
              commonStyles.startButton,
              commonStyles.cardShadow,
              !isButtonEnabled && commonStyles.startButtonDisabled,
            ]}
            onPress={handleNext}
            disabled={!isButtonEnabled}
            activeOpacity={0.8}>
            <Text style={commonStyles.startButtonText}>
              {params?.isSetting ? 'Lưu' : 'Tiếp tục'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.lightGray, // Nền chính sạch sẽ
  },
  centeringWrapper: {
    flex: 1,
    justifyContent: 'center', // Căn giữa dọc
    paddingHorizontal: 20, // Padding ngang
    alignItems: 'center',
  },
  container: {
    width: '100%',
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: 700,
    color: COLORS.mainTabExamRed,
    textAlign: 'center',
    marginBottom: 8,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 40, // Tăng khoảng cách dưới chào mừng
    fontStyle: 'italic',
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '600', // Semi-bold
    color: COLORS.textPrimary,
    marginBottom: 15,
  },
  optionRow: {
    backgroundColor: COLORS.white, // Nền trắng cho các lựa chọn
    paddingVertical: 18, // Tăng padding dọc
    paddingHorizontal: 20, // Tăng padding ngang
    borderRadius: 12, // Bo góc nhiều hơn
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 15,
    borderWidth: 1,
    borderColor: COLORS.mediumGray, // Viền mặc định
  },
  optionRowSelected: {
    borderColor: COLORS.mainTabExamRedBorderColor, // Viền màu chính khi chọn
    // backgroundColor: '#EBF8FF',
  },
  optionText: {
    fontSize: 16,
    color: COLORS.textPrimary,
    fontWeight: '500', // Medium weight
  },
  optionTextSelected: {
    color: COLORS.mainTabExamRed, // Đổi màu text khi chọn (tùy chọn)
    fontWeight: '600',
  },
  // Icon color helper
  primaryColor: {color: COLORS.mainTabExamRed},
  iconColor: {color: COLORS.darkGray},
});
