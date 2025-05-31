import IMAGE_DEFAULT from '@assets/questions/36.webp';
import ConfirmExamLeftModal from '@components/ConfirmExamLeftModal';
import ConfirmExamRightModal from '@components/ConfirmExamRightModal';
import CountdownTimer from '@components/CountdownTimer';
import ExamHeader from '@components/ExamHeader';
import ExamNavigationBar from '@components/ExamNavigationBar';
import ExamPager from '@components/ExamPager';
import QuestionPopup from '@components/QuestionPopup';
import { useGeneratedRandomQuestions } from '@hooks/useGeneratedRandomQuestions';

import QUESTION_MAP from '@data/questionMap';
import { useQuestionByExam } from '@hooks/useQuestionByExam';
import { UserAnswer } from '@myrealm/schema';
import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { useQuery, useRealm } from '@realm/react';
import { COLORS, EXAM_STATUS, RANDOM_ID, TAB_NAME } from '@utils/constants';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  BackHandler,
  FlatList,
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';

import { useLicense } from '@hooks/useLicense';

import { saveExamResult, saveUserAnswerResult } from '@myservice/examService';
import { useLicenseTypeQuery } from '@hooks/useLicenseTypeQuery';

const ExamScreen = () => {
  const realm = useRealm();
  const {width: screenWidth} = useWindowDimensions();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const pagerRef = useRef(null);
  const questionPageRef = useRef(null);
  const [currentPage, setCurrentPage] = useState(0);
  const licenseValue = useLicense();
  const [answers, setAnswers] = useState({});
  const [bookmark, setBookmark] = useState({});
  const [showExitLeftModal, setShowExitLeftModal] = useState(false);
  const [showExitRightModal, setShowExitRightModal] = useState(false);
  const [showQuestionPopup, setShowQuestionPopup] = useState(false);

  const route = useRoute();
  const params = route.params;
  const examId = params?.examId;
  const nameExam = params?.nameExam;
  if (!examId) {
    navigation.goBack();
    return;
  }

  //HOOK
  const randomQuestionsFromHook = useGeneratedRandomQuestions(
    examId === RANDOM_ID,
  );
  const questionsFromHook = useQuestionByExam(examId);
  console.log('questionsFromHook', questionsFromHook)
  const {totalQuestions, passingScore, timeLimit} = useLicenseTypeQuery();

  const questions = useMemo(() => {
    if (examId === RANDOM_ID) {
      return randomQuestionsFromHook;
    }
    return questionsFromHook;
  }, [examId, questionsFromHook, randomQuestionsFromHook]);

  // const totalQuestions = useMemo(() => {
  //   return questions?.length || 0;
  // }, [questions]);

  const handleAnswer = (questionId, answer) => {
    if (!questionId || !answer) return;
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer,
    }));
  };
  const handleSaveBookmark = questionId => {
    if (!questionId) return;
    setBookmark(prev => ({
      ...prev,
      [questionId]: !bookmark[questionId],
    }));
  };

  //Check hành động vuốt trở lại (Android)
  useFocusEffect(
    useCallback(() => {
      const subcribe = BackHandler.addEventListener(
        'hardwareBackPress',
        handleLeftExam,
      );
      return () => {
        subcribe.remove();
      };
    }, []),
  );

  const goToPage = page => {
    if (pagerRef.current && page >= 0 && page < questions.length) {
      pagerRef.current?.scrollToIndex({
        index: page,
        animated: true,
      });
    }
  };

  const userStates = useQuery({type: UserAnswer});
  const getQuestionStates = useCallback(
    questionId => {
      const questionStates = userStates.filtered(
        'questionId == $0 AND licenseCode == $1',
        questionId,
        licenseValue,
      );
      return questionStates;
    },
    [userStates, licenseValue],
  );

  const renderQuestionNumber = ({item, index}) => {
    const activeQuestion = currentPage === index;
    const questionId = item._id;
    return (
      <TouchableOpacity
        key={questionId}
        style={[
          styles.qNum,
          activeQuestion && styles.qNumActive,
          answers[questionId] && styles.qNumAnswered,
        ]}
        onPress={() => goToPage(index)}
        hitSlop={{top: 3, bottom: 3, left: 3, right: 3}}>
        {item.mustPass && <View style={styles.mussPassDot}></View>}
        <Text
          style={[
            {fontSize: 15, color: '#000'},
            (activeQuestion || answers[questionId]) && {color: '#fff'},
          ]}>
          {index + 1}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderItem = ({item, index}) => {
    const choices = [item.option1, item.option2, item.option3, item.option4];
    const questionId = item._id;
    return (
      <View
        key={questionId}
        style={[
          styles.page,
          {paddingBottom: insets.bottom + 30, width: screenWidth},
        ]}>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            paddingVertical: 5,
          }}>
          <View style={{flexDirection: 'row'}}>
            <Text style={styles.questionText}>
              Câu {index + 1}/{questions.length}{' '}
              {item?.mustPass && (
                <Ionicons name="flash-outline" size={13} color="#d4a700" />
              )}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => handleSaveBookmark(questionId)}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
            <Ionicons
              name={!!bookmark[questionId] ? 'bookmark' : 'bookmark-outline'}
              size={18}
              color={!!bookmark[questionId] ? 'red' : 'black'}
            />
          </TouchableOpacity>
        </View>

        <ScrollView
          bounces={false}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{paddingBottom: insets.bottom + 10}}>
          <View
            style={{
              backgroundColor: '#F5F5F5',
              borderRadius: 5,
              padding: 10,
              marginBottom: 20,
            }}>
            <Text style={styles.questionContent}>{item.content}</Text>
          </View>
          {item.img && (
            <Image
              source={QUESTION_MAP[item.img] || IMAGE_DEFAULT}
              style={{width: '100%', height: 200, marginBottom: 20}}
              resizeMode="contain"
            />
          )}
          {choices?.map((choice, index) => {
            if (!choice) return null;
            const idx = index + 1;
            return (
              <View key={index} style={{marginBottom: 8}}>
                <TouchableOpacity
                  style={[
                    styles.choice,
                    answers[questionId] === idx && styles.choiceSelected,
                  ]}
                  onPress={() => handleAnswer(questionId, idx)}>
                  <View style={styles.choiceCircle}>
                    <View style={styles.circle}>
                      <Text style={styles.circleText}>{idx}</Text>
                    </View>
                  </View>
                  <View
                    style={{flex: 1, flexShrink: 1, justifyContent: 'center'}}>
                    <Text style={styles.textChoice}>{choice}</Text>
                  </View>
                </TouchableOpacity>
              </View>
            );
          })}
        </ScrollView>
      </View>
    );
  };

  const handleLeftExam = () => {
    setShowExitLeftModal(true);
    return true;
  };

  const handleRightExam = () => {
    setShowExitRightModal(true);
    return true;
  };

  //Hủy bỏ bài thi
  const onCancelLeft = () => {
    setShowExitLeftModal(false);
    navigation.replace('Main', {
      screen: TAB_NAME.EXAM,
    });
  };

  const getUserAnswerData = async () => {
    return [];
  };

  const genExamResultData = async status => {
    let totalCorrect = 0;
    let totalWrong = 0;
    let totalUnanswered = 0;
    let isWrongRequirePoint = false;

    if (!status) {
      questions.forEach(q => {
        const userAnswer = answers[q._id];
        //Nếu chưa trả lời
        if (userAnswer === undefined || userAnswer === null) {
          totalUnanswered++;
          if (q.isImportant) {
            isWrongRequirePoint = true;
          }
        } else {
          //Nếu đã trả lời
          if (userAnswer === q.answerIndex) {
            totalCorrect++;
          } else {
            totalWrong++;
            if (q.isImportant) {
              isWrongRequirePoint = true;
            }
          }
        }
      });

      status =
        totalCorrect >= passingScore && !isWrongRequirePoint
          ? EXAM_STATUS.PASS
          : EXAM_STATUS.FAIL;
    }

    const result = {
      userId: 'local',
      examSetId: examId,
      licenseCode: licenseValue,
      status,
      totalCorrect,
      totalWrong,
      totalUnanswered,
      isWrongRequirePoint,
    };

    return result;
  };

  //Tạm dừng bài thi
  const onPendingLeft = async () => {
    setShowExitLeftModal(false);
    try {
      const userAnswerData = await getUserAnswerData();
      await saveUserAnswerResult(realm, userAnswerData);
      const examResultData = await genExamResultData(EXAM_STATUS.PENDING);
      await saveExamResult(realm, examResultData);
    } catch (error) {
      console.error(error);
    }
    // -> thay màn hình bằng màn bộ đề thi
    navigation.replace('Main', {
      screen: TAB_NAME.EXAM,
    });
  };

  //Tiếp tục bài thi
  const onResume = () => {
    setShowExitLeftModal(false);
    setShowExitRightModal(false);
  };

  //Hoàn thành bài thi
  const onSubmitRight = async () => {
    setShowExitRightModal(false);
    // -> lưu kết quả bài thi của user
    try {
      const userAnswerData = await getUserAnswerData();
      await saveUserAnswerResult(realm, userAnswerData);
      const examResultData = await genExamResultData();
      await saveExamResult(realm, examResultData);
    } catch (error) {
      console.error(error);
    }
    console.log('examId ExamScreen', examId)
    // -> thay màn hình bằng màn kết quả
    navigation.replace('ResultScreen',{
      examId,
      nameExam
    });
  };

  const handleTimeUp = () => {
    console.log('⏰ Hết giờ!');
    onSubmitRight();
  };

  const handleShowQuestionPopup = () => {
    setShowQuestionPopup(!showQuestionPopup);
  };

  const onViewableItemsChanged = useRef(({viewableItems}) => {
    if (viewableItems.length > 0 && viewableItems[0].index != null) {
      setCurrentPage(viewableItems[0].index);
    }
  }).current;
  const initialScrollIndexForPager = params?.initialQuestionIndex || 0;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.lightGray} />

      {showQuestionPopup && (
        <QuestionPopup
          visible={showQuestionPopup}
          onClose={handleShowQuestionPopup}
          questions={questions}
          scrollToQuestion={goToPage}
          getQuestionStates={getQuestionStates}
        />
      )}

      {/* Modal khi thoát bên trái */}
      {showExitLeftModal && (
        <ConfirmExamLeftModal
          visible={showExitLeftModal}
          onCancel={onCancelLeft}
          onPending={onPendingLeft}
          onResume={onResume}
        />
      )}

      {/* Modal khi thoát bên phải */}
      {showExitRightModal && (
        <ConfirmExamRightModal
          visible={showExitRightModal}
          onSubmit={onSubmitRight}
          onResume={onResume}
          unansweredCount={totalQuestions - Object.keys(answers).length}
        />
      )}

      {/* Header */}
      <ExamHeader
        onLeftPress={handleLeftExam}
        centerContent={
          <CountdownTimer
            durationInMinutes={timeLimit}
            onTimeUp={handleTimeUp}
          />
        }
        rightText="NỘP BÀI"
        onRightPress={handleRightExam}
      />

      {/* Danh sách câu */}
      <View style={styles.questionNumbers}>
        <FlatList
          data={questions}
          renderItem={renderQuestionNumber}
          keyExtractor={(item, index) => item._id.toString()}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{gap: 5, marginTop: 5}}
        />
      </View>

      <ExamPager
        ref={pagerRef}
        questions={questions}
        renderItem={renderItem}
        onViewableItemsChanged={onViewableItemsChanged}
        initialScrollIndex={initialScrollIndexForPager}
      />

      {/* Thanh điều hướng */}
      <ExamNavigationBar
        currentPage={currentPage}
        totalQuestions={totalQuestions}
        onGoToPage={goToPage}
        onShowQuestionPopup={handleShowQuestionPopup}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.lightGray,
    position: 'relative',
  },
  questionNumbers: {
    flexDirection: 'row',
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  qNum: {
    position: 'relative',
    width: 38,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#EAEAEA',
  },
  mussPassDot: {
    position: 'absolute',
    top: 1,
    width: 3,
    height: 3,
    borderRadius: 3,
    backgroundColor: '#d4a700',
  },
  qNumActive: {
    backgroundColor: COLORS.mainTabExamRed,
  },
  qNumAnswered: {
    backgroundColor: '#626262',
  },

  page: {paddingHorizontal: 10, paddingTop: 5, flex: 1},
  questionText: {fontSize: 14, color: 'grey'},
  questionContent: {
    fontSize: 16,
    fontWeight: 'bold',
    // marginBottom: 5,
    color: COLORS.mainTabExamRed,
  },
  choice: {
    flexDirection: 'row',
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D0D0D0',
  },
  choiceSelected: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    borderColor: '#646464',
  },
  textChoice: {
    lineHeight: 22,
  },
  choiceCircle: {
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },

  circle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#555',
    justifyContent: 'center',
    alignItems: 'center',
  },

  circleText: {
    fontSize: 12,
    color: '#555',
  },
});

export default ExamScreen;
