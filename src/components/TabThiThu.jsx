import RandomIcon from '@assets/iconApp/Random.svg';
import {useExamQuery} from '@hooks/useExamQuery';
import {useLicense} from '@hooks/useLicense';
import {ExamAttempt} from '@myrealm/schema';

import {useNavigation} from '@react-navigation/native';
import {useQuery} from '@realm/react';
import {COLORS, COLORS_EXAM, EXAM_STATUS, RANDOM_ID} from '@utils/constants';
import ToastService from '@utils/toast';
import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Realm from 'realm';

const GAP = 17;
const ITEM_WIDTH_PERCENT = 30;

const randomExamWithLabel = {
  _id: RANDOM_ID,
  name: `Đề ngẫu nhiên`,
  randomExam: true,
};

const TabThiThu = () => {
  const navigation = useNavigation();
  const examAttemptCollection = useQuery({type: ExamAttempt});
  const licenseCode = useLicense();

  const examsFromDb = useExamQuery();
  const examSet = [randomExamWithLabel, ...examsFromDb];

  const handleExam = (examId, nameExam) => {
    try {
      if (examId === RANDOM_ID) {
        navigation.navigate('PracticeTestScreen', {
          examId,
          nameExam,
        });
        return;
      }
      const hasExamAttempt = examAttemptCollection.filtered(
        'examSetId == $0 AND licenseCode == $1',
        new Realm.BSON.ObjectId(examId),
        licenseCode,
      );
      const examAttempt = hasExamAttempt?.[0] || null;
      if (examAttempt) {
        // Đã làm bài thi
        if (examAttempt?.status === EXAM_STATUS.PENDING) {
          //PENDING
          navigation.navigate('PracticeTestScreen', {
            examId: examId.toHexString(),
            nameExam,
            examPending: true,
            examAttemptId: examAttempt?._id.toHexString(),
          });
        } else {
          //PASS OR FAIL
          navigation.navigate('ResultScreen', {
            examId: examId.toHexString(),
            examAttemptId: examAttempt?._id.toHexString(),
            nameExam,
          });
        }
      } else {
        // Chưa làm bài thi
        navigation.navigate('PracticeTestScreen', {
          examId: examId.toHexString(),
          nameExam,
        });
      }
    } catch (error) {
      console.error(error);
      ToastService.showError('Lỗi khi mở đề thi');
    }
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
                color={COLORS_EXAM.PENDING}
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
            {(item?.status === EXAM_STATUS.PASS ||
              item?.status === EXAM_STATUS.FAIL) && (
              <View style={[styles.row, {gap: 10}]}>
                <View style={styles.row}>
                  <Ionicons
                    name="checkmark-circle"
                    size={14}
                    color={COLORS_EXAM.PASS}
                  />
                  <Text style={styles.textRow}>{item?.totalCorrect || 0}</Text>
                </View>
                <View style={styles.row}>
                  <Ionicons
                    name="close-circle"
                    size={14}
                    color={COLORS_EXAM.FAIL}
                  />
                  <Text style={styles.textRow}>
                    {(item?.totalWrong || 0) + (item?.totalUnanswered || 0)}
                  </Text>
                </View>
              </View>
            )}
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
    columnGap: GAP,
    rowGap: GAP,
  },
  button: {
    width: `${ITEM_WIDTH_PERCENT}%`,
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
    lineHeight: 30,
  },
  textRow: {
    fontSize: 12,
    fontWeight: 400,
  },
});

export default TabThiThu;
