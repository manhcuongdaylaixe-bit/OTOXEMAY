import React, {useCallback, useState} from 'react';
import {
  Alert,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';

import LicenseList from '@components/LicenseList';
import {hasOnboarded, setHangOnboading} from 'src/storage';

import {COLORS} from '@utils/constants';
import {commonStyles} from './style/commonStyles';

const OnboardingScreen2 = ({navigation}) => {
  const [selectedHang, setSelectedHang] = useState(null);
  console.log('selectedHang', selectedHang);
  const isButtonEnabled = selectedHang !== null;

  const handleSelected = useCallback(value => {
    setSelectedHang(value);
  });

  const handleNext = () => {
    if (!isButtonEnabled) return;
    setHangOnboading(selectedHang);
    if (hasOnboarded()) {
      navigation.replace('Main', {screen: 'exam'});
    } else {
      Alert.alert('Thông báo', 'Vui lòng chọn đủ thông tin!');
    }
  };
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={styles.safeArea.backgroundColor}
      />

      <View style={{flex: 0.9}}>
        <Text
          style={{
            textAlign: 'center',
            padding: 10,
            fontSize: 16,
            fontWeight: 500,
          }}>
          Chọn hạng bằng lái
        </Text>
        <LicenseList
          selectedHang={selectedHang}
          onSelectItem={handleSelected}
        />
      </View>
      <View style={{flex: 0.1, marginHorizontal: 20}}>
        <TouchableOpacity
          style={[
            commonStyles.startButton,
            commonStyles.cardShadow,
            !isButtonEnabled && commonStyles.startButtonDisabled,
          ]}
          onPress={handleNext}
          disabled={!isButtonEnabled}
          activeOpacity={0.8}>
          <Text style={commonStyles.startButtonText}>Bắt đầu học</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.lightGray, // Nền chính sạch sẽ
  },
  scene: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabContainer: {
    flex: 0.5,
    padding: 10,
    borderBottomWidth: 0.1,
  },
  tabActive: {
    backgroundColor: COLORS.primary,
  },
});

export default OnboardingScreen2;
