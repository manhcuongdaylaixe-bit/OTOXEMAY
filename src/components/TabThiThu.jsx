import {useNavigation} from '@react-navigation/native';
import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import RandomIcon from '@assets/iconApp/Random.svg';
import {COLORS, RANDOM_ID} from '@utils/constants';
import {useQuery} from '@realm/react';
import {ExamSet} from '@myrealm/schema';
import {useLicense} from '@hooks/useLicense';

const randomExamWithLabel = {
  _id: RANDOM_ID,
  name: `Đề ngẫu nhiên`,
  randomExam: true,
};

const TabThiThu = () => {
  const navigation = useNavigation();
  const handleExam = (examId, nameExam) => {
    navigation.navigate('PracticeTestScreen', {
      examId: examId,
      nameExam,
    });
  };
  const licenseValue = useLicense();
  const examSetCollection = useQuery(
    {
      type: ExamSet,
      query: collection =>
        collection.filtered('$0 IN licenseTypeMap', licenseValue),
    },
    [licenseValue],
  );

  const examsFromDb = examSetCollection?.map(item => item.toJSON()) || [];
  const examSet = [randomExamWithLabel, ...examsFromDb];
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
    flexBasis: '28%', // Kích thước cơ sở, ví dụ 28%.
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
});

export default TabThiThu;
