import RandomIcon from '@assets/iconApp/Random.svg';
import { useExamQuery } from '@hooks/useExamQuery';

import {useNavigation} from '@react-navigation/native';
import {COLORS, EXAM_STATUS, RANDOM_ID} from '@utils/constants';
import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

const randomExamWithLabel = {
  _id: RANDOM_ID,
  name: `Đề ngẫu nhiên`,
  randomExam: true,
};

const COLORS_EXAM = {
  PASS: '#32D74B',
  FAIL: 'red',
};

const TabThiThu = () => {
  const navigation = useNavigation();

  const examsFromDb = useExamQuery();
  const examSet = [randomExamWithLabel, ...examsFromDb];

  const handleExam = (examId, nameExam) => {
    navigation.navigate('PracticeTestScreen', {
      examId: examId.toString(),
      nameExam,
    });
  };
  return (
    <>
      <View style={styles.block}>
        {examSet.map(item => (
          <TouchableOpacity
            onPress={() => handleExam(item._id, item.name)}
            key={item._id}
            style={styles.button}>
            {item?.randomExam && <RandomIcon />}
            <Text
              style={[styles.buttonText, item?.randomExam && {fontSize: 14}]}>
              {item.name}
            </Text>
            {item?.status === EXAM_STATUS.PENDING && (
              <Ionicons
                name="pause-circle-outline"
                size={30}
                color="rgba(255, 204, 0, 1)"
              />
            )}
            {item?.status === EXAM_STATUS.PASS && (
              <Text style={[styles.textStatus, {color: COLORS_EXAM.PASS}]}>
                ĐẠT
              </Text>
            )}
            {item?.status === EXAM_STATUS.FAIL && (
              <Text style={[styles.textStatus, {color: COLORS_EXAM.FAIL}]}>
                TRƯỢT
              </Text>
            )}
            {item?.status === EXAM_STATUS.PASS ||
              (item?.status === EXAM_STATUS.FAIL && (
                <View style={[styles.row, {gap: 10}]}>
                  <View style={styles.row}>
                    <Ionicons
                      name="checkmark-circle"
                      size={14}
                      color={COLORS_EXAM.PASS}
                    />
                    <Text style={styles.textRow}>
                      {item?.totalCorrect || 0}
                    </Text>
                  </View>
                  <View style={styles.row}>
                    <Ionicons
                      name="close-circle"
                      size={14}
                      color={COLORS_EXAM.FAIL}
                    />
                    <Text style={styles.textRow}>{item?.totalWrong || 0}</Text>
                  </View>
                </View>
              ))}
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
    flexGrow: 1,
    flexBasis: '28%',
    height: 100,
    paddingHorizontal: 5,
    backgroundColor: 'rgb(250, 250, 250)',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(181, 30, 47, 0.2)',
  },
  buttonText: {
    textAlign: 'center',
    color: COLORS.mainTabExamRed,
    fontSize: 16,
    fontWeight: 500,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  textStatus: {
    fontSize: 18,
    fontWeight: 800,
    lineHeight: 25,
  },
  textRow: {
    fontSize: 12,
    fontWeight: 400,
  },
});

export default TabThiThu;
