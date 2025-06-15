import {useLicense} from '@hooks/useLicense';
import useQuestionWithUserAnswer from '@hooks/useQuestionWithUserAnswer';
import {useTypeHe} from '@hooks/useTypeHe';
import {ExamAttempt, LicenseType, Question, UserAnswer} from '@myrealm/schema';
import {useNavigation, useRoute} from '@react-navigation/native';
import {useQuery} from '@realm/react';
import {
  COLORS,
  COLORS_EXAM,
  EXAM_STATUS,
  EXAM_STATUS_MAP,
  RANDOM_ID,
  STATUS_FILTER,
  TAB_NAME,
} from '@utils/constants';
import React, {useMemo, useState} from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Dimensions,
  FlatList,
  Pressable,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Realm from 'realm';
const {width} = Dimensions.get('window');

const QuestionItem = ({question, index, handleReview}) => {
  let iconName = 'help-circle-outline';
  let iconColor = '#FFA500';

  if (!question.isWrong) {
    iconName = 'checkmark-circle';
    iconColor = '#4CAF50';
  } else if (question.isWrong && question.selectedIndex) {
    iconName = 'close-circle';
    iconColor = '#F44336';
  } else if (!question.selectedIndex) {
    iconName = 'alert-circle';
    iconColor = '#FFC107';
  }

  return (
    <Pressable
      style={styles.questionItemContainer}
      onPress={() => handleReview(question?.position)}>
      <Ionicons
        name={iconName}
        size={24}
        color={iconColor}
        style={styles.questionIcon}
      />
      <View style={styles.questionTextContainer}>
        <View style={{width: '95%'}}>
          <View style={{flexDirection: 'row', alignItems: 'center'}}>
            <Text style={styles.questionTitle}>
              Câu số {(question?.position || 0) + 1}
            </Text>
            {question?.isImportant && (
              <Text style={{marginLeft: 5, fontSize: 14}}>(Câu điểm liệt)</Text>
            )}
          </View>
          <Text style={styles.questionContent}>{question.content}</Text>
        </View>
        <Ionicons
          name="chevron-forward-outline"
          size={24}
          color={COLORS.mainTabExamRed}
        />
      </View>
    </Pressable>
  );
};

const ResultScreen = () => {
  const licenseValue = useLicense();
  const heValue = useTypeHe();
  const route = useRoute();
  const navigation = useNavigation();
  const params = route.params;
  const examId = params?.examId || '';
  const examAttemptId = params?.examAttemptId || '';
  const nameExam = params?.nameExam || '';
  const [activeFilter, setActiveFilter] = useState(STATUS_FILTER.ALL);

  const isRandomExam = useMemo(() => {
    return examId === RANDOM_ID;
  }, [examId]);

  const examAttemptCollection = useQuery(
    {
      type: ExamAttempt,
      query: collection =>
        collection.filtered(
          '_id == $0 AND licenseCode == $1',
          new Realm.BSON.ObjectId(examAttemptId),
          licenseValue,
        ),
    },
    [examId, examAttemptId],
  );
  const licenseCollection = useQuery(
    {
      type: LicenseType,
      query: collection =>
        collection.filtered(
          'code == $0 AND typeHe == $1',
          licenseValue,
          heValue,
        ),
    },
    [examId, examAttemptId],
  );

  //GET Question
  const questions = useQuestionWithUserAnswer(examId, examAttemptId);

  const questionFilter = useMemo(() => {
    if (activeFilter === STATUS_FILTER.ALL) return questions;
    if (activeFilter === STATUS_FILTER.CORRECT) {
      return questions.filter(item => !item.isWrong);
    }
    if (activeFilter === STATUS_FILTER.WRONG) {
      return questions.filter(item => item.isWrong && item.selectedIndex);
    }
    if (activeFilter === STATUS_FILTER.UNANSWER) {
      return questions.filter(item => !item.selectedIndex);
    }
  }, [activeFilter]);
  console.log('questionFilter', questionFilter);

  const examAttempt = useMemo(() => {
    return examAttemptCollection?.[0]?.toJSON() || {};
  }, [examId, examAttemptCollection]);

  const licenseData = useMemo(() => {
    return licenseCollection?.[0]?.toJSON() || {};
  }, [examId, licenseCollection]);

  const TAB = useMemo(() => {
    return [
      {id: 1, name: STATUS_FILTER.ALL},
      {
        id: 2,
        name: STATUS_FILTER.CORRECT,
        number: examAttempt?.totalCorrect,
        icon: 'checkmark-circle',
        color: '#4CAF50',
      },
      {
        id: 3,
        name: STATUS_FILTER.WRONG,
        number: examAttempt?.totalWrong,
        icon: 'close-circle',
        color: '#F44336',
      },
      {
        id: 4,
        name: STATUS_FILTER.UNANSWER,
        number: examAttempt?.totalUnanswered,
        icon: 'alert-circle',
        color: '#FFC107',
      },
    ];
  }, [examAttempt]);

  const totalAnwser = useMemo(() => {
    return (examAttempt?.totalCorrect || 0) + (examAttempt?.totalWrong || 0);
  }, [examAttempt]);

  const examStatus = useMemo(() => {
    return examAttempt?.status || EXAM_STATUS.FAIL;
  }, [examAttempt]);

  const handleRetryExam = () => {
    if (isRandomExam) return;
    navigation.replace('PracticeTestScreen', {
      examId,
      nameExam,
    });
  };
  const handleClose = () => {
    navigation.replace('Main', {
      screen: TAB_NAME.EXAM,
    });
  };

  const handleReview = position => {
    navigation.navigate('ReviewExam', {
      position: position,
      questions: questions,
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#f0f0f0" />
      <View style={styles.headerContainer}>
        <Text
          style={[
            styles.passTitle,
            {
              color:
                examStatus === EXAM_STATUS.PASS
                  ? COLORS_EXAM.PASS
                  : COLORS_EXAM.FAIL,
            },
          ]}>
          {EXAM_STATUS_MAP[examStatus]}
        </Text>
        {examAttempt?.isWrongRequirePoint && (
          <Text style={{color: COLORS.mainTabExamRed}}>Sai câu điểm liệt</Text>
        )}
        <View style={styles.statsContainer}>
          <View style={{flexDirection: 'row', alignItems: 'center'}}>
            <Ionicons name="time-outline" size={20} color="#555" />
            <Text style={styles.timerText}>
              {examAttempt?.timeComplete || '00:00'}
            </Text>
          </View>
          <Text
            style={[
              styles.scoreText,
              {
                color:
                  examStatus === EXAM_STATUS.PASS
                    ? COLORS_EXAM.PASS
                    : COLORS_EXAM.FAIL,
              },
            ]}>
            {totalAnwser}/{licenseData.totalQuestions}
          </Text>
        </View>
      </View>

      <View style={styles.filterTabsGroupContainer}>
        {TAB.map(item => {
          return (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.tabButtonBase,
                item.name === STATUS_FILTER.ALL && styles.allTabSpecific, // Kiểu riêng cho tab "Tất cả"
                item.name != STATUS_FILTER.ALL && styles.iconTabSpecific,
                activeFilter === item.name && styles.activeAllTabButton,
              ]}
              onPress={() => setActiveFilter(item.name)}>
              {item.name != STATUS_FILTER.ALL && (
                <Ionicons
                  name={item?.icon || 'check-circle'}
                  size={22}
                  color={item?.color || '#4CAF50'}
                  style={styles.tabIconStyle}
                />
              )}
              <Text
                style={[
                  styles.tabTextBase,
                  activeFilter === item.name
                    ? styles.activeAllTabText
                    : styles.inactiveAllTabText,
                ]}>
                {item.name === STATUS_FILTER.ALL ? 'Tất cả' : item.number}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <FlatList
        data={questionFilter}
        renderItem={({item, index}) => (
          <QuestionItem
            key={item._id}
            question={item}
            index={index}
            handleReview={handleReview}
          />
        )}
        keyExtractor={item => item._id.toString()}
        contentContainerStyle={{paddingHorizontal: 15}}
      />

      <View style={styles.footerButtonsContainer}>
        {!isRandomExam && (
          <TouchableOpacity
            style={styles.retryButton}
            onPress={handleRetryExam}>
            <Text style={styles.retryButtonText}>THI LẠI</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
          <Text style={styles.closeButtonText}>ĐÓNG</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  headerContainer: {
    alignItems: 'center',
    paddingVertical: 20,
    backgroundColor: '#FFF',
  },
  passTitle: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#4CAF50', // Green color for "ĐẠT"
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 60,
  },
  timerText: {
    fontSize: 20,
    color: '#555',
    marginLeft: 5,
    marginRight: 15,
  },
  scoreText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  filterTabsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 10,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  filterTab: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  activeFilterTab: {
    backgroundColor: '#e0e0e0',
  },
  filterTabText: {
    fontSize: 14,
    color: '#555',
  },
  activeFilterTabText: {
    fontWeight: 'bold',
  },
  questionItemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingVertical: 10,
  },
  questionIcon: {
    marginRight: 10,
  },
  questionTextContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  questionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#333',
  },
  questionContent: {
    fontWeight: 400,
    color: '#7D7B7B',
  },

  questionDetail: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  footerButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 15,
    backgroundColor: '#FFF',
    marginBottom: 10,
  },
  retryButton: {
    backgroundColor: '#FFF',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: COLORS.mainTabExamRedBorderColor,
    width: width * 0.4,
    alignItems: 'center',
  },
  retryButtonText: {
    color: COLORS.mainTabExamRed,
    fontSize: 16,
    fontWeight: 'bold',
  },
  closeButton: {
    backgroundColor: COLORS.mainTabExamRed,
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 25,
    width: width * 0.4,
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  filterTabsGroupContainer: {
    flexDirection: 'row',
    marginHorizontal: 15, // Khoảng cách hai bên
    marginBottom: 20,
    borderRadius: 15, // Bo tròn cho cả cụm tab
    borderWidth: 1,
    borderColor: '#e0e0e0', // Màu viền cho cả cụm
    overflow: 'hidden', // Quan trọng: để các tab con không tràn ra ngoài bo tròn
    backgroundColor: 'rgba(245, 244, 244, 1)', // Màu nền chung (cho các tab không active và vạch chia)
  },
  tabButtonBase: {
    paddingVertical: 12,
    paddingHorizontal: 5, // Giảm padding ngang để vừa các icon và số
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 5,
  },
  allTabSpecific: {
    flex: 1.5, // Cho tab "Tất cả" rộng hơn một chút
  },
  // Kiểu riêng cho các tab Icon
  iconTabSpecific: {
    flex: 1, // Các tab icon chia đều không gian còn lại
    borderLeftWidth: 1,
    borderLeftColor: '#e0e0e0', // Vạch chia giữa các tab
  },
  activeAllTabButton: {
    backgroundColor: COLORS.mainTabExamRed, // Màu đỏ đậm cho tab "Tất cả" khi active (giống hình)
  },
  tabTextBase: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  activeAllTabText: {
    color: '#fff', // Chữ trắng khi "Tất cả" active
  },
  inactiveAllTabText: {
    color: 'black', // Chữ đỏ khi "Tất cả" không active
  },
  iconTabText: {
    color: '#333', // Màu chữ cho số đếm ở các tab icon
    marginLeft: 6, // Khoảng cách giữa icon và số
  },
  activeIconTabText: {
    // Có thể thêm kiểu để nhấn mạnh text của tab icon active, ví dụ:
    // color: '#000', // Hoặc một màu đậm hơn
    // Hoặc để giống như hình thì không cần thay đổi nhiều khi active
  },
  tabIconStyle: {
    // Không cần margin nếu text đã có marginLeft
  },
});

export default ResultScreen;
