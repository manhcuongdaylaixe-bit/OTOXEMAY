import ClearQuestionType from '@components/ClearQuestionType';
import {useGetDiemLietQuestion} from '@hooks/useGetDiemLietQuestion';
import {useQuestionQuery} from '@hooks/useQuestionQuery';
import {useQuestionTypeStats} from '@hooks/useQuestionTypeStats';
import {useTypeHe} from '@hooks/useTypeHe';
import {deleteQuestionTypeData} from '@myservice/examService';
import {useNavigation, useRoute} from '@react-navigation/native';
import {useRealm} from '@realm/react';
import {COLORS} from '@utils/constants';
import ToastService from '@utils/toast';
import React, {useCallback, useMemo, useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import ProgressBar from 'react-native-progress/Bar';
import Icon from 'react-native-vector-icons/Ionicons';
import {clearCurrentQuestionPosition, getCurrentQuestionPosition} from '@storage/index';

const COLOR_TEXT = '#0E2837';

const StudyScreenOnboard = () => {
  const realm = useRealm();
  const navigation = useNavigation();
  const route = useRoute();
  const heValue = useTypeHe();
  const params = route.params;
  const [containerWidth, setContainerWidth] = useState(0);
  const [tab, setTab] = useState(0);
  const [disableBtn, setDisableBtn] = useState(false);
  const [showClearData, setShowClearData] = useState(false);
  const [isLoadingClearData, setIsLoadingClearData] = useState(false);

  const item = params?.item || {};
  const questionType = item?.type || 1;
  const nameQuestionType = item?.name || 'Chủ đề';
  const isImportantQuestions = item?.isImportantQuestions || false;

  const questionTypeArr = useQuestionTypeStats();
  const questionDiemLiet = useGetDiemLietQuestion();
  const questions = useQuestionQuery(questionType, isImportantQuestions);

  const questionTypeAll = useMemo(() => {
    if (heValue === 2) return questionTypeArr;
    return [
      ...questionTypeArr,
      {
        ...questionDiemLiet,
        type: questionTypeArr?.length, //type là phần tử cuối danh sách để chọn đúng icon
        isImportantQuestions: true, // Câu điểm liệt
      },
    ];
  }, [questionTypeArr, questionDiemLiet, heValue]);

  const questionsTypeData = useMemo(() => {
    let data = [];
    if (!Object.keys(item)?.length) return data;
    if (item.id === 'id_diem_liet') {
      data = questionTypeAll?.find(q => q.id === item.id);
    } else {
      data = questionTypeAll?.find(q => q.type === item.type);
    }
    return data;
  }, [questionTypeAll]);

  //FUNC
  const tabsData = useMemo(() => {
    const total = questionsTypeData?.total || 0;
    const unanwsered =
      (questionsTypeData?.total || 0) -
      ((questionsTypeData?.correct || 0) + (questionsTypeData?.incorrect || 0));
    const wrong = questionsTypeData?.incorrect || 0;
    return [
      {id: 0, label: `Tất cả (${total})`, total: total},
      {
        id: 1,
        label: `Chưa học (${unanwsered < 0 ? 0 : unanwsered})`,
        total: unanwsered,
      },
      {id: 2, label: `Câu sai (${wrong})`, total: wrong},
    ];
  }, [questionsTypeData]);

  //Tien do hoc
  const progressLearn = useMemo(() => {
    const learned = questionsTypeData?.learned || 0;
    const total = questionsTypeData?.total || 0;

    if (total === 0) {
      return 0;
    }
    return learned / total;
  }, [questionType, questionsTypeData]);

  const caculatePercentLearn = useCallback(() => {
    const percent = progressLearn * 100;
    return percent % 1 === 0 ? percent : percent.toFixed(1);
  }, [progressLearn]);

  //Do chinh xac
  const progressRight = useMemo(() => {
    const correct = questionsTypeData?.correct || 0;
    const learned = questionsTypeData?.learned || 0;

    if (learned === 0) {
      return 0;
    }
    return correct / learned;
  }, [questionType, questionsTypeData]);
  const caculatePercentRight = useCallback(() => {
    const percent = progressRight * 100;
    return percent % 1 === 0 ? percent : percent.toFixed(1);
  }, [progressRight]);

  const isNotLearned = useMemo(() => {
    return questionsTypeData?.learned <= 0 ? true : false;
  }, [questionsTypeData]);

  const isCanLearn = useMemo(() => {
    let total = 0;
    if (tab === 0) {
      total = questionsTypeData?.total || 0;
    } else if (tab === 1) {
      total =
        (questionsTypeData?.total || 0) -
        ((questionsTypeData?.correct || 0) +
          (questionsTypeData?.incorrect || 0));
    } else {
      total = questionsTypeData?.incorrect || 0;
    }
    return total <= 0 ? true : false;
  }, [questionsTypeData, tab]);

  const handlePress = () => {
    if (isCanLearn) return;
    
    let initialQuestionIndex = 0;
    
    // Chỉ sử dụng vị trí đã lưu nếu tab là "Tất cả" (tab === 0)
    if (tab === 0) {
      const savedPosition = getCurrentQuestionPosition(questionType);
      initialQuestionIndex = savedPosition;
    }
    
    navigation.navigate('StudyDetail', {
      header: nameQuestionType,
      questionType: questionType,
      isImportantQuestions,
      tab: tab,
      initialQuestionIndex,
    });
  };
  const handleChangeTab = currentTab => {
    setTab(currentTab);
  };

  const handleClearData = async () => {
    setIsLoadingClearData(true);
    try {
      const idQuestionsToDelete = (questions || [])?.map(item => item._id);
      await deleteQuestionTypeData(realm, idQuestionsToDelete);
      clearCurrentQuestionPosition(questionType)
      ToastService.showSuccess('Xoá dữ liệu thành công!');
    } catch (error) {
      ToastService.showError('Xoá dữ liệu thất bại!');
    }
    setIsLoadingClearData(false);
    setShowClearData(false);
  };

  const handleShowClearData = () => {
    if (isNotLearned) return;
    setShowClearData(true);
  };

  return (
    <>
      <ClearQuestionType
        visible={showClearData}
        onResume={() => setShowClearData(false)}
        onSubmit={handleClearData}
      />
      <ScrollView style={styles.container} bounces={false}>
        <Text style={styles.headerText}>{nameQuestionType}</Text>
        <View style={styles.progress}>
          <View>
            <View style={styles.topProgress}>
              <Text style={styles.textProgress}>Tiến độ học</Text>
              <Text
                style={
                  styles.textProgress
                }>{`${caculatePercentLearn()}%`}</Text>
            </View>

            <View
              style={{marginVertical: 5}}
              onLayout={event => {
                const {width} = event.nativeEvent.layout;
                setContainerWidth(width);
              }}>
              <ProgressBar
                progress={progressLearn}
                width={containerWidth}
                height={15}
                borderRadius={10}
                color={COLORS.mainTabExamRed}
                unfilledColor={'#D9D9D9'}
                borderWidth={0}
              />
            </View>

            <Text style={styles.textBottom}>
              Đã học {questionsTypeData?.learned || 0}/
              {questionsTypeData?.total || 0} câu
            </Text>
          </View>

          <View style={{marginTop: 10}}>
            <View style={styles.topProgress}>
              <Text style={styles.textProgress}>Độ chính xác</Text>
              <Text
                style={
                  styles.textProgress
                }>{`${caculatePercentRight()}%`}</Text>
            </View>

            <View
              style={{marginVertical: 5}}
              onLayout={event => {
                const {width} = event.nativeEvent.layout;
                setContainerWidth(width);
              }}>
              <ProgressBar
                progress={progressRight}
                width={containerWidth}
                height={15}
                borderRadius={10}
                color={COLORS.mainTabExamRed}
                unfilledColor={'#D9D9D9'}
                borderWidth={0}
              />
            </View>

            <Text style={styles.textBottom}>
              Đúng {questionsTypeData?.correct || 0} câu, Sai{' '}
              {questionsTypeData?.incorrect || 0} câu
            </Text>
          </View>
        </View>

        <View style={styles.tabContainer}>
          <Text style={styles.textTabContainer}>Chọn loại câu hỏi</Text>
          <View style={styles.tabRow}>
            {tabsData.map(tabItem => (
              <Pressable
                key={tabItem.id}
                style={[
                  styles.tab,
                  tab !== tabItem.id && styles.inactiveTabBackground,
                ]}
                onPress={() => handleChangeTab(tabItem.id)}>
                <Text
                  style={[
                    styles.textTab,
                    tab !== tabItem.id && styles.inactiveTabText,
                  ]}>
                  {tabItem.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={{marginTop: 50}}>
          <Pressable
            style={[styles.startBtn, isCanLearn && {opacity: 0.5}]}
            onPress={handlePress}>
            <Text
              style={{
                color: '#fff',
                fontSize: 23,
                textTransform: 'uppercase',
                fontWeight: 700,
              }}>
              Bắt đầu học
            </Text>
          </Pressable>
          <Pressable
            style={[styles.deleteBtn, isNotLearned && {opacity: 0.5}]}
            onPress={handleShowClearData}>
            <View style={{flexDirection: 'row', alignItems: 'center'}}>
              <Icon
                name={'sync-outline'}
                size={30}
                color={COLOR_TEXT}
                style={{marginRight: 10}}
              />
              <Text
                style={{
                  color: COLOR_TEXT,
                  fontSize: 23,
                  textTransform: 'uppercase',
                  fontWeight: 700,
                }}>
                Học lại
              </Text>
            </View>
          </Pressable>
        </View>
      </ScrollView>
    </>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},
  headerText: {
    textAlign: 'center',
    marginVertical: 20,
    fontSize: 22,
    color: COLORS.mainTabExamRed,
    fontWeight: 600,
  },
  progress: {
    width: '90%',
    backgroundColor: '#fff',
    alignSelf: 'center',
    borderRadius: 12,
    padding: 15,

    elevation: 3,
    shadowColor: '#000', // Thêm bóng nhẹ (iOS)
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  topProgress: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textProgress: {
    fontSize: 18,
    fontWeight: 600,
    color: COLORS.mainTabExamRed,
  },
  textBottom: {
    fontSize: 12,
    color: '#3F3F3F',
    fontWeight: 600,
  },
  tabContainer: {
    marginTop: 30,
    paddingHorizontal: 20,
  },
  tabRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  tab: {
    flex: 1,
    backgroundColor: COLORS.mainTabExamRed,
    paddingVertical: 15,
    borderRadius: 6,
  },
  textTab: {
    textAlign: 'center',
    color: '#fff',
    fontWeight: 500,
  },
  textTabContainer: {
    color: COLORS.mainTabExamRed,
    fontWeight: 600,
    fontSize: 16,
    marginBottom: 5,
  },
  inactiveTabBackground: {
    backgroundColor: '#D9D9D9',
  },
  inactiveTabText: {
    color: COLOR_TEXT,
  },
  startBtn: {
    width: '70%',
    alignSelf: 'center',
    paddingVertical: 20,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: COLORS.mainTabExamRed,
  },
  deleteBtn: {
    width: '70%',
    alignSelf: 'center',
    paddingVertical: 20,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: '#D9D9D9',
    marginTop: 10,
  },
});

export default StudyScreenOnboard;
