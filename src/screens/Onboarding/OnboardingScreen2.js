import React, {useCallback, useState} from 'react';
import {
  Alert,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import LicenseList from '@components/LicenseList';
import {hasOnboarded, setLicenseOnboading} from '@storage/index';

import {useRoute} from '@react-navigation/native';
import {COLORS, TAB_NAME} from '@utils/constants';
import {commonStyles} from './style/commonStyles';
import notificationScheduler from '../../services/notificationScheduler';

const OnboardingScreen2 = ({navigation}) => {
  const route = useRoute();
  const params = route.params;
  const [selectedLicense, setSelectedLicense] = useState(
    params?.licenseValue || null,
  );
  const isButtonEnabled = selectedLicense !== null;

  const handleSelected = useCallback(value => {
    setSelectedLicense(value);
  });
  const handleNext = async () => {
    try {
      if (!isButtonEnabled) return;
      setLicenseOnboading(selectedLicense);
      if (params?.save) {
        navigation.goBack();
        return;
      }
      if (hasOnboarded()) {
        // Onboarding lần đầu xong → Schedule all notifications
        await notificationScheduler.scheduleAll();
        navigation.replace('Main', {screen: TAB_NAME.EXAM});
      } else {
        Alert.alert('Thông báo', 'Vui lòng chọn đủ thông tin!');
      }
    } catch (error) {
      console.log('error', error);
    }
  };
  return (
    <View style={styles.safeArea}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={styles.safeArea.backgroundColor}
      />

      <View style={{flex: 0.9}}>
        <LicenseList onSelectItem={handleSelected} />
      </View>
      <View style={{flex: 0.1, marginHorizontal: 20, marginBottom: 10}}>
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
            {params?.save ? 'Lưu' : 'Bắt đầu học'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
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
