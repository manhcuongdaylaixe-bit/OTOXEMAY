import RandomIcon from '@assets/iconApp/Random.svg';
import {useExamQuery} from '@hooks/useExamQuery';
import {useLicense} from '@hooks/useLicense';
import {ExamAttempt} from '@myrealm/schema';

import {useNavigation} from '@react-navigation/native';
import {useQuery} from '@realm/react';
import {COLORS, COLORS_EXAM, EXAM_STATUS, RANDOM_ID} from '@utils/constants';
import ToastService from '@utils/toast';
import React from 'react';
import {Dimensions, FlatList, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Realm from 'realm';

const {width: screenWidth} = Dimensions.get('window');
const GAP = screenWidth < 375 ? 12 : 15;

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
  const renderExamItem = ({item, index}) => {
    const isEmpty = item.empty === true;
    if (isEmpty) {
      return <View style={[styles.button, styles.invisibleButton, getMarginStyle(index)]} />;
    }
    
    return (
      <TouchableOpacity
        onPress={() => handleExam(item._id, item.name)}
        style={[styles.button, getMarginStyle(index)]}>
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
          <View style={[styles.statusRow, {gap: 10}]}>
            <View style={styles.statusRow}>
              <Ionicons
                name="checkmark-circle"
                size={14}
                color={COLORS_EXAM.PASS}
              />
              <Text style={styles.textRow}>{item?.totalCorrect || 0}</Text>
            </View>
            <View style={styles.statusRow}>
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
    );
  };

  // Tính margin để item đầu/cuối sát edge, chỉ có gap giữa các items
  const getMarginStyle = (index) => {
    const position = index % 3;
    return {
      marginLeft: position === 0 ? 0 : GAP / 2,
      marginRight: position === 2 ? 0 : GAP / 2,
      marginVertical: GAP / 2,
    };
  };

  // Format data để đảm bảo hàng cuối không bị stretch
  const formatData = (data, numColumns) => {
    const numberOfFullRows = Math.floor(data.length / numColumns);
    let numberOfElementsLastRow = data.length - (numberOfFullRows * numColumns);
    
    while (numberOfElementsLastRow !== numColumns && numberOfElementsLastRow !== 0) {
      data.push({ key: `blank-${numberOfElementsLastRow}`, empty: true });
      numberOfElementsLastRow++;
    }
    return data;
  };

  return (
    <>
      <FlatList
        data={formatData([...examSet], 3)}
        renderItem={renderExamItem}
        keyExtractor={(item, index) => item._id || item.key}
        numColumns={3}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.container}
        scrollEnabled={false}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 0,
  },
  row: {
    flex: 1,
    justifyContent: 'space-between',
  },
  button: {
    flex: 1,
    height: 100,
    paddingHorizontal: 5,
    backgroundColor: 'rgb(250, 250, 250)',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(181, 30, 47, 0.2)',
  },
  invisibleButton: {
    backgroundColor: 'transparent',
    borderWidth: 0,
  },
  buttonText: {
    textAlign: 'center',
    color: COLORS.mainTabExamRed,
    fontSize: 16,
    fontWeight: 500,
  },
  row: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: GAP / 2,
  },
  statusRow: {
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
