import {useLicense} from '@hooks/useLicense';
import {ExamAttempt, LicenseType} from '@myrealm/schema';
import {useNavigation, useRoute} from '@react-navigation/native';
import {useQuery} from '@realm/react';
import {
  COLORS,
  COLORS_EXAM,
  EXAM_STATUS,
  EXAM_STATUS_MAP,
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
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons'; // Hoặc một bộ icon khác
import Realm from 'realm';
const {width} = Dimensions.get('window');

const QuestionItem = ({question}) => {
  let iconName = 'help-circle-outline';
  let iconColor = '#FFA500';

  if (question.status === 'correct') {
    iconName = 'check-circle';
    iconColor = '#4CAF50';
  } else if (question.status === 'incorrect') {
    iconName = 'close-circle';
    iconColor = '#F44336';
  }

  return (
    <View style={styles.questionItemContainer}>
      <Icon
        name={iconName}
        size={24}
        color={iconColor}
        style={styles.questionIcon}
      />
      <View style={styles.questionTextContainer}>
        <Text style={styles.questionTitle}>{question.title}</Text>
        <Text style={styles.questionDetail}>{question.detail}</Text>
      </View>
    </View>
  );
};

const ResultScreen = () => {
  const licenseValue = useLicense();
  const route = useRoute();
  const navigation = useNavigation();
  const params = route.params;
  const examId = params?.examId || '';
  const nameExam = params?.nameExam || '';

  const examAttemptCollection = useQuery(
    {
      type: ExamAttempt,
      query: collection =>
        collection.filtered('_id == $0', new Realm.BSON.ObjectId(examId)),
    },
    [examId],
  );
  const licenseCollection = useQuery(
    {
      type: LicenseType,
      query: collection => collection.filtered('code == $0', licenseValue),
    },
    [examId],
  );

  const questions = [];
  const examAttempt = useMemo(() => {
    return examAttemptCollection?.[0]?.toJSON() || {};
  }, [examId, examAttemptCollection]);

  const licenseData = useMemo(() => {
    return licenseCollection?.[0]?.toJSON() || {};
  }, [examId, licenseCollection]);
  console.log('licenseData', licenseData);

  const [activeFilter, setActiveFilter] = useState('all'); // 'all', 'correct', 'incorrect', 'warning'

  const TAB = useMemo(() => {
    return [
      {id: 1, name: 'all'},
      {
        id: 2,
        name: 'correct',
        number: 0,
        icon: 'check-circle',
        color: '#4CAF50',
      },
      {
        id: 3,
        name: 'incorrect',
        number: 0,
        icon: 'close-circle',
        color: '#F44336',
      },
      {
        id: 4,
        name: 'warning',
        number: 0,
        icon: 'alert-circle',
        color: '#FFC107',
      },
    ];
  }, []);

  const totalAnwser = useMemo(() => {
    return (examAttempt?.totalCorrect || 0) + (examAttempt?.totalWrong || 0);
  }, [examAttempt]);

  const examStatus = useMemo(() => {
    return examAttempt?.status || EXAM_STATUS.FAIL;
  }, [examAttempt]);

  const handleRetryExam = () => {
    console.log('examId ResultScreen', examId);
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
        <View style={styles.statsContainer}>
          <View style={{flexDirection: 'row', alignItems: 'center'}}>
            <Icon name="clock-outline" size={20} color="#555" />
            <Text style={styles.timerText}>29:38</Text>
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
                item.name === 'all' && styles.allTabSpecific, // Kiểu riêng cho tab "Tất cả"
                item.name != 'all' && styles.iconTabSpecific,
                activeFilter === item.name && styles.activeAllTabButton,
              ]}
              onPress={() => setActiveFilter(item.name)}>
              {item.name != 'all' && (
                <Icon
                  name={item?.icon || 'check-circle'}
                  size={18}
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
                {item.name === 'all' ? 'Tất cả' : item.number}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <FlatList
        data={questions}
        renderItem={({item}) => <QuestionItem key={item.id} question={item} />}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={{paddingHorizontal: 15}}
      />

      <View style={styles.footerButtonsContainer}>
        <TouchableOpacity style={styles.retryButton} onPress={handleRetryExam}>
          <Text style={styles.retryButtonText}>THI LẠI</Text>
        </TouchableOpacity>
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
    alignItems: 'flex-start',
    backgroundColor: '#FFF',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    elevation: 2, // Android shadow
    shadowColor: '#000', // iOS shadow
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  questionIcon: {
    marginRight: 10,
    marginTop: 2, // Align icon nicely with text
  },
  questionTextContainer: {
    flex: 1,
  },
  questionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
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
