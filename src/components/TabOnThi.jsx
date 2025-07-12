import TabIcon6 from '@assets/iconApp/bookmark.svg';
import TabIcon3 from '@assets/iconApp/document.svg';
import TabIcon5 from '@assets/iconApp/false.svg';
import TabIcon1 from '@assets/iconApp/idea.svg';
import TabIcon2 from '@assets/iconApp/sign.svg';
import TabIcon4 from '@assets/iconApp/star.svg';
import {useNavigation} from '@react-navigation/native';
import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';

const TYPE = {
  MEO: 'meo',
  SIGN: 'sign',
  STUDY: 'STUDY',
  HARD: 'hard',
  WRONG: 'wrong',
  BOOKMARK: 'bookmark',
};

const MainTab = [
  {id: 1, name: 'Tóm tắt lý thuyết', icon: <TabIcon1 />, type: TYPE.MEO},
  {id: 2, name: 'Biển báo', icon: <TabIcon2 />, type: TYPE.SIGN},
  {id: 3, name: 'Ôn theo chủ đề', icon: <TabIcon3 />, type: TYPE.STUDY},
  {id: 4, name: 'Câu hỏi khó', icon: <TabIcon4 />, type: TYPE.HARD},
  {id: 5, name: 'Câu sai', icon: <TabIcon5 />, type: TYPE.WRONG},
  {id: 6, name: 'Đánh dấu', icon: <TabIcon6 />, type: TYPE.BOOKMARK},
];

const TabOnThi = () => {
  const navigation = useNavigation();

  const handlePress = type => {
    switch (type) {
      case TYPE.STUDY:
        navigation.navigate('StudyScreen');
        break;
      case TYPE.SIGN:
        navigation.navigate('SignTopTab');
        break;
      case TYPE.HARD:
        navigation.navigate('HardScreen');
        break;
      case TYPE.MEO:
        navigation.navigate('SummaryStudyScreen');
        break;
      case TYPE.WRONG:
        navigation.navigate('WrongScreen');
        break;
      case TYPE.BOOKMARK:
        navigation.navigate('BookmarkScreen');
        break;
      default:
        break;
    }
  };
  return (
    <View>
      <View style={styles.block}>
        {MainTab.map(item => (
          <TouchableOpacity
            onPress={() => handlePress(item.type)}
            key={item.id}
            style={styles.button}>
            <View style={styles.icon}>{item.icon}</View>
            <Text style={styles.buttonText} numberOfLines={2} ellipsizeMode="tail">
              {item.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  block: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    // columnGap: 10,
    rowGap: 15,
    gap: 10,
  },
  button: {
    width: '48%',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    flexDirection: 'row',
    paddingHorizontal: 10,

    // Thêm viền
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.06)',

    // Thêm bóng (iOS & Android)
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2, // Android
  },
  icon: {
    marginLeft: 5,
    marginRight: 15,
    width: 24,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 18,
    fontWeight: 500,
    color: '#0E2837',
    flex: 1,
    numberOfLines: 2,
  },
});

export default TabOnThi;
