import {useGetDiemLietQuestion} from '@hooks/useGetDiemLietQuestion';
import {useGetImageQuestionType} from '@hooks/useGetImageQuestionType';
import {useTypeHe} from '@hooks/useTypeHe';
import {useNavigation} from '@react-navigation/native';
import {COLORS} from '@utils/constants';
import React, {useMemo, useState} from 'react';
import {FlatList, Pressable, StyleSheet, Text, View} from 'react-native';
import ProgressBar from 'react-native-progress/Bar';
import {useQuestionTypeStats} from '../../hooks/useQuestionTypeStats';

const StudyScreen = () => {
  const navigation = useNavigation();
  const heValue = useTypeHe();
  const [containerWidth, setContainerWidth] = useState(0);

  //HOOK
  const IconMap = useGetImageQuestionType();
  const questionType = useQuestionTypeStats();
  const questionDiemLiet = useGetDiemLietQuestion();

  const questionTypeAll = useMemo(() => {
    if (heValue === 2) return questionType;
    return [
      ...questionType,
      {
        ...questionDiemLiet,
        type: questionType?.length, //type là phần tử cuối danh sách để chọn đúng icon
        isImportantQuestions: true, // Câu điểm liệt
      },
    ];
  }, [questionType]);
  console.log('questionTypeAll', questionTypeAll);

  //FUNC
  const handlePress = item => {
    // navigation.navigate('StudyDetail', {
    //   header: item.name,
    //   questionType: item.type,
    //   isImportantQuestions: item?.isImportantQuestions || false
    // });
    let data = [];
    if (item.id === 'id_diem_liet') {
      data = questionTypeAll?.find(q => q.id === item.id);
    } else {
      data = questionTypeAll?.find(q => q.type === item.type);
    }
    navigation.navigate('StudyScreenOnboard', {
      header: item.name,
      questionType: item.type,
      isImportantQuestions: item?.isImportantQuestions || false,
      questionsTypeData: data,
    });
  };
  const iconMap = type => {
    if (type < 0 || type == undefined || type == null) return IconMap[0];
    const iconType = (type || 1) - 1;
    return IconMap[iconType];
  };
  const renderItem = ({item, index}) => {
    if ((item?.total || 0) === 0) return <></>;
    const caculatePercent = (correct, learned) => {
      if (!learned) return 0;
      const percent = (correct / learned) * 100;
      return percent % 1 === 0 ? percent : percent.toFixed(1);
    };
    const progress = item?.learned / item.total;
    return (
      <Pressable style={styles.card} onPress={() => handlePress(item)}>
        <View style={styles.leftCard}>{iconMap(item.type)}</View>
        <View
          style={styles.rightCard}
          onLayout={event => {
            const {width} = event.nativeEvent.layout;
            setContainerWidth(width - 5);
          }}>
          <Text style={styles.textCard}>{item.name}</Text>
          <ProgressBar
            progress={progress || 0}
            width={containerWidth}
            height={4}
            borderRadius={5}
            color={COLORS.mainTabExamRed}
            unfilledColor={'#D9D9D9'}
            borderWidth={0}
          />
          <View style={styles.bottomRightCard}>
            <Text style={styles.textBottom}>
              Đã học {item?.learned || 0}/{item.total}
            </Text>
            {/* <Text style={styles.textBottom}>
              {item?.correct || 0} đúng, {item?.incorrect || 0} sai
            </Text> */}
            <Text style={styles.textBottom}>
              Tỉ lệ đúng: {caculatePercent(item.correct, item.learned)}%
            </Text>
          </View>
        </View>
      </Pressable>
    );
  };
  return (
    <>
      <View style={styles.container}>
        <FlatList
          data={questionTypeAll}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={{
            marginTop: 10,
          }}
        />
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},
  card: {
    width: '90%',
    height: 80,
    borderRadius: 6,
    backgroundColor: 'rgba(245, 245, 245, 1)',
    boxShadow: '2px 2px 4px 0px rgba(0, 0, 0, 0.25)',

    marginVertical: 10,
    alignSelf: 'center',
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  textCard: {
    fontSize: 16,
    fontWeight: 500,
    marginBottom: 7,
    color: COLORS.mainTabExamRed,
  },
  leftCard: {
    justifyContent: 'center',
    alignItems: 'center',
    flex: 0.2,
  },
  rightCard: {
    flex: 1,
    paddingLeft: 5,
  },
  bottomRightCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 5,
  },
  textBottom: {
    fontSize: 12,
    color: '#3F3F3F',
    fontWeight: 600,
    marginTop: 2,
  },
});

export default StudyScreen;
