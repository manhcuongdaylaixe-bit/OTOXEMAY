// src/components/MainExamTabView.js (hoặc đường dẫn tương ứng trong project của bạn)
import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Dimensions,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons'; // Cần thư viện này
import TabOnThi from './TabOnThi';
import TabThiThu from './TabThiThu';

const {height} = Dimensions.get('window');

const tabData = [
  {id: 'onthi', label: 'Ôn tập', icon: 'book-open-variant'},
  {id: 'thithu', label: 'Luyện thi', icon: 'pencil'},
];

const MainExamTabView = () => {
  const [activeTab, setActiveTab] = useState(tabData[0].id);

  const handleTabPress = tabId => {
    setActiveTab(tabId);
  };

  // Nội dung demo cho mỗi tab
  const renderContent = () => {
    switch (activeTab) {
      case 'onthi':
        return (
          <View style={styles.tabContent}>
            <TabOnThi />
          </View>
        );
      case 'thithu':
        return (
          <View style={styles.tabContent}>
            <TabThiThu />
          </View>
        );
      default:
        return null;
    }
  };

  return (
    // Container chính của MainExamTabView, nó sẽ nằm trong bottomContainer của component cha
    // Container này sẽ quản lý bố cục các tab và vùng nội dung trắng
    <View style={styles.container}>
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
                // Style bo góc đặc trưng cho tab được chọn vẫn ở đây
                isSelected && {
                  borderTopLeftRadius: 10,
                  borderTopRightRadius: 10,
                },
                // Style bo góc nhẹ cho tab không được chọn (nếu muốn)
                !isSelected && {
                  borderRadius: 10,
                },
              ]}>
              {/* Icon */}
              <Icon
                name={tab.icon}
                size={20}
                color={isSelected ? 'red' : '#fff'} // Màu icon theo trạng thái
              />
              {/* Text */}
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
        style={[
          styles.contentContainer,
          {maxHeight: height / 2.4},
          activeTab === 'onthi'
            ? {borderTopRightRadius: 10}
            : {borderTopLeftRadius: 10},
        ]}>
        <ScrollView bounces={false}>{renderContent()}</ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'absolute',
    top: -70,
    left: 0,
    right: 0,
    zIndex: 1,
    paddingHorizontal: 10,

    elevation: 5, // Thêm bóng nhẹ (Android)
    shadowColor: '#000', // Thêm bóng nhẹ (iOS)
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  tabBarContainer: {
    flexDirection: 'row',
  },
  tabButton: {
    flex: 1, // Mỗi tab chiếm phần không gian bằng nhau
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 5,
  },
  tabButtonSelected: {
    backgroundColor: '#fff',
  },
  tabButtonUnselected: {
    // backgroundColor: 'transpert', // Nền trong suốt
    // borderRadius: 10, // Bo góc nhẹ khi không chọn
  },
  tabButtonText: {
    marginLeft: 5,
    fontSize: 16,
    fontWeight: 'bold',
  },
  tabButtonTextSelected: {
    color: 'red', // Màu đỏ khi được chọn
  },
  tabButtonTextUnselected: {
    color: '#fff', // Màu xám khi không được chọn
  },
  contentContainer: {
    flex: 1, // Chiếm hết phần không gian còn lại
    backgroundColor: '#fff', // Nền trắng cho vùng nội dung
    overflow: 'hidden', // Cần overflow hidden nếu đặt bo góc ở đây
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
  },
  tabContent: {
    padding: 20,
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
