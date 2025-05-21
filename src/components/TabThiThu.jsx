import {useNavigation} from '@react-navigation/native';
import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import RandomIcon from '@assets/iconApp/Random.svg';
import {COLORS} from '@utils/constants';

const EXAMS = Array.from({length: 20}, (_, index) => {
  const id = index;
  const name = `Đề ${index + 1}`;
  const status = index % 5 === 0 ? 'done' : 'pending';
  return {
    id,
    name,
    ...(status && {status}),
  };
});

// Chọn ngẫu nhiên một đề từ EXAMS
const randomIndex = Math.floor(Math.random() * EXAMS.length);
const randomExam = EXAMS[randomIndex];

// Gán đề đó là đề "ngẫu nhiên"
const randomExamWithLabel = {
  ...randomExam,
  id: 100,
  name: `Đề ngẫu nhiên`,
  randomExam: true,
};

// Thêm vào đầu danh sách
EXAMS.unshift(randomExamWithLabel);

const TabThiThu = () => {
  const navigation = useNavigation();
  const handleExam = examId => {
    navigation.navigate('PracticeTestScreen', {
      examId,
    });
  };
  return (
    <>
      <View style={styles.block}>
        {EXAMS.map(item => (
          <TouchableOpacity
            onPress={() => handleExam(item.id)}
            key={item.id}
            style={styles.button}>
            {item?.randomExam && <RandomIcon />}
            <Text
              style={[styles.buttonText, item?.randomExam && {fontSize: 14}]}>
              {item.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  block: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 17,
    rowGap: 17,
  },
  button: {
    width: '30%',
    paddingHorizontal: 5,
    // aspectRatio: 1,
    backgroundColor: 'rgb(250, 250, 250)',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    height: 100,

    // Thêm viền
    borderWidth: 1,
    borderColor: 'rgba(181, 30, 47, 0.2)',

    // // Thêm bóng (iOS & Android)
    // shadowColor: '#000',
    // shadowOffset: {width: 0, height: 1},
    // shadowOpacity: 0.08,
    // shadowRadius: 4,
    // elevation: 2, // Android
  },
  buttonText: {
    // backgroundColor: 'red',
    textAlign: 'center',
    color: COLORS.mainTabExamRed,
    fontSize: 16,
    fontWeight: 500,
  },
});

export default TabThiThu;
