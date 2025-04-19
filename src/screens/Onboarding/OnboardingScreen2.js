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

import {hasOnboarded, setHangOnboading} from '../../storage';
import {COLORS} from '../../utils/constants';
import {commonStyles} from './style/commonStyles';
import MotoTab from './tabs/MotoTab';
import OtoTab from './tabs/OtoTab';

const TAB1 = 'tab1';
const TAB2 = 'tab2';

const data = [
  {id: 1, tabName: 'Ô tô', value: TAB1},
  {id: 2, tabName: 'Mô tô', value: TAB2},
];

const OnboardingScreen2 = ({navigation}) => {
  const [activeTab, setActiveTab] = useState(TAB1);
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
      navigation.replace('Main', { screen: 'course' });
    } else {
      Alert.alert('Thông báo', 'Vui lòng chọn đủ thông tin!');
    }
  };

  const styleActiveTab = [styles.tabContainer, styles.tabActive];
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
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'center',
          }}>
          {data.map(item => {
            return (
              <TouchableOpacity
                key={item.id}
                style={
                  activeTab === item.value
                    ? styleActiveTab
                    : styles.tabContainer
                }
                onPress={() => setActiveTab(item.value)}>
                <Text
                  style={{
                    alignSelf: 'center',
                    fontWeight: 600,
                    color: activeTab === item.value ? COLORS.white : 'black',
                  }}>
                  {item.tabName}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {activeTab === TAB1 && (
          <OtoTab selectedHang={selectedHang} handleSelected={handleSelected} />
        )}
        {activeTab === TAB2 && (
          <MotoTab
            selectedHang={selectedHang}
            handleSelected={handleSelected}
          />
        )}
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
