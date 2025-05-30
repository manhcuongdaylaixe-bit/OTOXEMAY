// src/components/MainExamTabView.js (hoặc đường dẫn tương ứng trong project của bạn)
import {getMainTabIndex, setMainTabIndex} from '@storage/index';
import {COLORS} from '@utils/constants';
import React, {useEffect, useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import TabOnThi from './TabOnThi';
import TabThiThu from './TabThiThu';

const tabData = [
  {id: 1, label: 'Ôn tập', icon: 'book-open-variant'},
  {id: 2, label: 'Thi thử', icon: 'pencil'},
];

const MainExamTabView = () => {
  const tabIndex = getMainTabIndex();
  const [activeTab, setActiveTab] = useState(tabIndex || tabData[0].id);

  const handleTabPress = tabId => {
    setActiveTab(tabId);
    setMainTabIndex(tabId);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 1:
        return (
          <View style={styles.tabContent}>
            <TabOnThi />
          </View>
        );
      case 2:
        return (
          <View style={styles.tabContent}>
            <TabThiThu />
          </View>
        );
      default:
        return null;
    }
  };
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.container]}>
      <View style={styles.tabBarContainer}>
        {tabData.map(tab => {
          const isSelected = activeTab === tab.id;
          return (
            <Pressable
              key={tab.id}
              onPress={() => handleTabPress(tab.id)}
              style={[
                styles.tabButton,
                isSelected
                  ? styles.tabButtonSelected
                  : styles.tabButtonUnselected,
                // activeTab == 'onthi' ? {borderTopLeftRadius: 20} : {borderTopRightRadius: 20}
              ]}>
              <Text
                style={[
                  styles.tabButtonText,
                  isSelected
                    ? styles.tabButtonTextSelected
                    : styles.tabButtonTextUnselected,
                ]}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <View
        style={[styles.contentContainer, {paddingBottom: insets.bottom + 70}]}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{paddingBottom: 30}}>
          {renderContent()}
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: 30,
  },
  tabBarContainer: {
    flexDirection: 'row',
    borderColor: 'rgba(0, 0, 0, 0.20)',
    borderWidth: 1,
    borderRadius: 10,
  },
  tabButton: {
    paddingVertical: 15,
    width: '50%',
    alignItems: 'center',
  },
  tabButtonSelected: {
    backgroundColor: COLORS.mainTabExamRed,
    borderRadius: 5,
  },
  tabButtonUnselected: {
    backgroundColor: '#fff', // Nền trong suốt
    borderRadius: 10,
  },
  tabButtonText: {
    fontSize: 18,
    fontWeight: '500',
    textTransform: 'uppercase',
  },
  tabButtonTextSelected: {
    color: '#fff',
  },
  tabButtonTextUnselected: {
    color: '',
  },
  contentContainer: {
    flex: 1, // Chiếm hết phần không gian còn lại
    backgroundColor: '#fff', // Nền trắng cho vùng nội dung
    overflow: 'hidden', // Cần overflow hidden nếu đặt bo góc ở đây
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
  },
  tabContent: {
    paddingTop: 20,
    paddingHorizontal: 10,
  },
  contentTextTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#333',
  },
  contentText: {
    fontSize: 14,
    color: '#555',
    // lineHeight: 20,
    textAlign: 'center',
  },
  contentTextItem: {
    fontSize: 14,
    color: '#555',
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
});

export default MainExamTabView;
