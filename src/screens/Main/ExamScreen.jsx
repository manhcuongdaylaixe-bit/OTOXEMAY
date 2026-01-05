import ConfirmExamLeftModal from '@components/ConfirmExamLeftModal';
import ConfirmExamRightModal from '@components/ConfirmExamRightModal';
import CountdownTimer from '@components/CountdownTimer';
import ExamHeader from '@components/ExamHeader';
import ExamNavigationBar from '@components/ExamNavigationBar';
import ExamPager from '@components/ExamPager';
import {useGeneratedRandomQuestions} from '@hooks/useGeneratedRandomQuestions';

import {useLicense} from '@hooks/useLicense';
import {useQuestionByExam} from '@hooks/useQuestionByExam';
import {ExamAttempt, UserAnswer} from '@myrealm/schema';
import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import {useQuery, useRealm} from '@realm/react';
import {
  COLORS,
  COLORS_EXAM,
  EXAM_STATUS,
  RANDOM_ID,
  TAB_NAME,
  NAV_BAR_HEIGHT,
} from '@utils/constants';
import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  BackHandler,
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Realm from 'realm';

import QuestionExamModal from '@components/QuestionExamModal';
import {useLicenseTypeQuery} from '@hooks/useLicenseTypeQuery';
import {
  deleteAllUserAnswerByExamId,
  saveExamResult,
  saveUserAnswerResult,
} from '@myservice/examService';
import {getImageMap} from '@utils/helper';
import ToastService from '@utils/toast';
import {useTypeHe} from '@hooks/useTypeHe';
import {trackStudentExamCompletion} from '@services/reviewService';

const ITEM_QUESTION_WIDTH = 38;
const ITEM_QUESTION_GAP = 5;

const ChoiceItem = React.memo(
  ({choice, questionId, answerIndex, currentAnswer, handleAnswer}) => {
    const isSelected = currentAnswer === answerIndex;

    return (
      <View style={{marginBottom: 8}}>
        <TouchableOpacity
          style={[styles.choice, isSelected && styles.choiceSelected]}
          onPress={() => handleAnswer(questionId, answerIndex)}>
          <View style={styles.choiceCircle}>
            <View
              style={[
                styles.circle,
                isSelected && {backgroundColor: '#646464'},
              ]}>
              <Text style={[styles.circleText, isSelected && {color: '#fff'}]}>
                {answerIndex}
              </Text>
            </View>
          </View>
          <View style={{flex: 1, flexShrink: 1, justifyContent: 'center'}}>
            <Text style={styles.textChoice}>{choice}</Text>
          </View>
        </TouchableOpacity>
      </View>
    );
  },
);

const QuestionItem = React.memo(
  ({
    item,
    index,
    screenWidth,
    insets,
    answers,
    bookmark,
    handleAnswer,
    handleSaveBookmark,
    questions,
    heValue,
  }) => {
    const choices = useMemo(() => {
      return [item.option1, item.option2, item.option3, item.option4];
    }, [item]);
    const questionId = item._id;

    return (
      <View
        key={questionId}
        style={[
          styles.page,
          {paddingBottom: insets.bottom, width: screenWidth},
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
            </Text>
            {item?.isImportant && (
              <Text style={[styles.questionText]}>(Câu điểm liệt)</Text>
            )}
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
          nestedScrollEnabled={true}
          contentContainerStyle={{
            paddingBottom: insets.bottom + NAV_BAR_HEIGHT,
            flexGrow: 1
          }}
          >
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
              source={getImageMap(item.img, heValue, item.typeLicense)}
              style={{width: '100%', height: 200, marginBottom: 20}}
              resizeMode="contain"
            />
          )}
          {choices?.map((choice, index) => {
            if (!choice) return null;
            const idx = index + 1;
            return (
              <ChoiceItem
                key={idx}
                choice={choice}
                questionId={questionId}
                answerIndex={idx}
                currentAnswer={answers[questionId]}
                handleAnswer={handleAnswer}
              />
            );
          })}
        </ScrollView>
      </View>
    );
  },
);

const ExamScreen = () => {
  const realm = useRealm();
  const heValue = useTypeHe();
  const {width: screenWidth} = useWindowDimensions();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const pagerRef = useRef(null);
  const questionPageRef = useRef(null);
  const isFirstRender = useRef(true);
  const isScrollingFromModal = useRef(false);
  const licenseValue = useLicense();

  const [currentPage, setCurrentPage] = useState(0);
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

  //REALM Query
  let examAttemptCollection = [];
  if (examId !== RANDOM_ID) {
    examAttemptCollection = useQuery(
      {
        type: ExamAttempt,
        query: collection =>
          collection.filtered(
            'examSetId == $0 AND licenseCode == $1',
            new Realm.BSON.ObjectId(examId),
            licenseValue,
          ),
      },
      [examId],
    );
  }
  const userAnswerCollection = useQuery({type: UserAnswer});

  //Check PENDING exam
  useEffect(() => {
    try {
      if (!examId || !examAttemptCollection.length) return;

      const pendingExam = examAttemptCollection.find(
        attempt => attempt.status === EXAM_STATUS.PENDING,
      );
      if (!pendingExam) return;

      const userAnswerPending = userAnswerCollection.filtered(
        'examAttemptId == $0 AND licenseCode == $1',
        pendingExam?._id,
        licenseValue,
      );
      if (!userAnswerPending.length) return;

      const newAnswers = {};
      const newBookmark = {};
      userAnswerPending.forEach(item => {
        newAnswers[item.questionId] = item?.selectedIndex ?? null;
        newBookmark[item.questionId] = item?.isMarked ?? false;
      });
      setAnswers(newAnswers);
      setBookmark(newBookmark);
      
      // Khôi phục thời gian còn lại nếu có
      if (pendingExam.remainingTimeSeconds) {
        remainingSecondsRef.current = pendingExam.remainingTimeSeconds;
      }
      
      goToPage(pendingExam?.questionPendingIndex || 0);
    } catch (error) {
      console.error('Check pending exam error', error);
    }
  }, [examId, examAttemptCollection, licenseValue]);

  //HOOK
  const randomQuestionsFromHook = useGeneratedRandomQuestions(
    examId === RANDOM_ID,
  );
  const questionsFromHook = useQuestionByExam(examId);
  const {totalQuestions, passingScore, timeLimit} = useLicenseTypeQuery();

  const timeLimitSeconds = timeLimit * 60;
  const remainingSecondsRef = useRef(timeLimitSeconds);

  const questions = useMemo(() => {
    if (examId === RANDOM_ID) {
      return randomQuestionsFromHook;
    }
    return questionsFromHook;
  }, [examId, questionsFromHook, randomQuestionsFromHook]);

  const isRamdomExam = useMemo(() => {
    return examId === RANDOM_ID;
  }, [examId]);

  const handleAnswer = useCallback((questionId, answer) => {
    if (!questionId || answer === undefined || answer === null) return;
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer,
    }));
  }, []);

  const handleSaveBookmark = useCallback(questionId => {
    if (!questionId) return;
    setBookmark(prev => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  }, []);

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
    if (page < 0 || page >= questions.length) return;
    isScrollingFromModal.current = true; // Set flag để tránh double scroll
    if (pagerRef.current) {
      pagerRef.current?.scrollToIndex({
        index: page,
        animated: true,
      });
    }
    if (questionPageRef.current) {
      questionPageRef.current?.scrollToIndex({
        index: page,
        animated: true,
        viewPosition: 0.5,
      });
    }
  };

  const goToPageFromFlatList = page => {
    if (page < 0 || page >= questions.length) return;
    // KHÔNG set flag để FlatList có thể tự cuộn căn giữa
    if (pagerRef.current) {
      pagerRef.current?.scrollToIndex({
        index: page,
        animated: true,
      });
    }
  };
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    // Không scroll FlatList nếu đang scroll từ modal
    if (isScrollingFromModal.current) {
      isScrollingFromModal.current = false;
      return;
    }
    if (questionPageRef.current) {
      questionPageRef.current?.scrollToIndex({
        index: currentPage,
        animated: true,
        viewPosition: 0.5,
      });
    }
  }, [currentPage]);

  const renderQuestionNumber = ({item, index}) => {
    const activeQuestion = currentPage === index;
    const questionId = item._id;

    return (
      <Pressable
        key={questionId}
        style={[
          styles.qNum,
          activeQuestion && styles.qNumActive,
          answers[questionId] && styles.qNumAnswered,
        ]}
        onPress={() => goToPageFromFlatList(index)}
        hitSlop={{top: 3, bottom: 3, left: 3, right: 3}}>
        {item?.isImportant && <View style={styles.mussPassDot}></View>}
        <Text
          style={[
            {fontSize: 15, color: '#000'},
            (activeQuestion || answers[questionId]) && {color: '#fff'},
          ]}>
          {index + 1}
        </Text>
      </Pressable>
    );
  };

  const renderItem = ({item, index}) => {
    return (
      <QuestionItem
        item={item}
        index={index}
        screenWidth={screenWidth}
        insets={insets}
        answers={answers}
        bookmark={bookmark}
        handleAnswer={handleAnswer}
        handleSaveBookmark={handleSaveBookmark}
        questions={questions}
        heValue={heValue}
      />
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

  const genUserAnswerData = async examAttemptId => {
    const result = [];
    questions.forEach(q => {
      const userAnswer = answers[q._id];
      result.push({
        _id: new Realm.BSON.ObjectId(),
        userId: 'local',
        questionId: new Realm.BSON.ObjectId(q._id),
        examAttemptId: examAttemptId,
        licenseCode: licenseValue,
        selectedIndex: userAnswer,
        isMarked: bookmark[q._id],
        isWrong: userAnswer != q.answerIndex,
        answeredAt: new Date(),
      });
    });
    return result;
  };

  const genExamAttemptResult = async status => {
    let totalCorrect = 0;
    let totalWrong = 0;
    let totalUnanswered = 0;
    let isWrongRequirePoint = false;

    if (!status) {
      questions.forEach(q => {
        const userAnswer = answers[q._id];
        if (userAnswer === undefined || userAnswer === null) {
          //Nếu chưa trả lời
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

    const elapsedTime = timeLimitSeconds - remainingSecondsRef?.current;
    const minutes = String(Math.floor(elapsedTime / 60)).padStart(2, '0');
    const seconds = String(elapsedTime % 60).padStart(2, '0');
    const timeComplete = `${minutes}:${seconds}`;

    const result = {
      _id: examAttemptCollection?.[0]
        ? examAttemptCollection?.[0]?._id
        : new Realm.BSON.ObjectId(),
      userId: 'local',
      licenseCode: licenseValue,
      status,
      totalCorrect,
      totalWrong,
      totalUnanswered,
      isWrongRequirePoint,
      timeComplete: timeComplete,
      questionPendingIndex: currentPage,
      // Lưu thời gian còn lại khi tạm dừng
      remainingTimeSeconds: status === EXAM_STATUS.PENDING ? remainingSecondsRef.current : null,
    };
    if (examId != RANDOM_ID) {
      result.examSetId = new Realm.BSON.ObjectId(examId);
    } else {
      result.examSetId = null;
      result.questionIds = questions?.map(q => q._id.toJSON()) || [];
    }

    return result;
  };

  //Tạm dừng bài thi
  const onPendingLeft = async () => {
    setShowExitLeftModal(false);
    try {
      const examAttemptResult = await genExamAttemptResult(EXAM_STATUS.PENDING);
      await saveExamResult(realm, examAttemptResult);

      const examAttemptId = examAttemptResult?._id;

      await deleteAllUserAnswerByExamId(realm, examAttemptId);

      const userAnswerData = await genUserAnswerData(examAttemptId);
      await saveUserAnswerResult(realm, userAnswerData);

      // -> thay màn hình bằng màn bộ đề thi
      navigation.replace('Main', {
        screen: TAB_NAME.EXAM,
      });
    } catch (error) {
      console.error(error);
      ToastService.showError('Tạm dừng bài thi thất bại!');
    }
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
      const examAttemptResult = await genExamAttemptResult();
      await saveExamResult(realm, examAttemptResult);

      const examAttemptId = examAttemptResult?._id;
      console.log('examAttemptId', examAttemptId);

      await deleteAllUserAnswerByExamId(realm, examAttemptId);

      const userAnswerData = await genUserAnswerData(examAttemptId);
      await saveUserAnswerResult(realm, userAnswerData);

      // -> thay màn hình bằng màn kết quả
      navigation.replace('ResultScreen', {
        examId: examId,
        examAttemptId: examAttemptId.toHexString(),
        nameExam,
      });

      // Track for in-app review
      trackStudentExamCompletion();
    } catch (error) {
      console.error(error);
      ToastService.showError('Hoàn thành bài thi thất bại!');
    }
  };

  const handleTimeUp = () => {
    console.log('⏰ Hết giờ!');
    onSubmitRight();
  };

  const handleTimeUpdate = useCallback(remainingSeconds => {
    remainingSecondsRef.current = remainingSeconds;
  }, []);

  const handleShowQuestionPopup = () => {
    setShowQuestionPopup(!showQuestionPopup);
  };

  const onViewableItemsChanged = useRef(({viewableItems}) => {
    if (viewableItems.length > 0 && viewableItems[0].index != null) {
      setCurrentPage(viewableItems[0].index);
    }
  }).current;

  const initialScrollIndexForPager = 0;

  const getItemLayout = (data, index) => ({
    length: ITEM_QUESTION_WIDTH + ITEM_QUESTION_GAP,
    offset: (ITEM_QUESTION_WIDTH + ITEM_QUESTION_GAP) * index,
    index,
  });

  const unansweredCount = useMemo(() => {
    let totalAnswered = 0;
    (Object.values(answers) || [])?.forEach(item => {
      if (item != null) {
        totalAnswered++;
      }
    });
    return totalQuestions - totalAnswered;
  }, [showExitRightModal]);

  const handleQuestionShow = index => {
    isScrollingFromModal.current = true; // Set flag trước khi scroll
    goToPage(index);
    setShowQuestionPopup(false);
    // Scroll FlatList câu hỏi ngay lập tức để sync
    if (questionPageRef.current) {
      setTimeout(() => {
        questionPageRef.current?.scrollToIndex({
          index: index,
          animated: true,
          viewPosition: 0.5,
        });
      }, 100);
    }
  };

  // Lấy thời gian còn lại từ bài thi pending (nếu có)
  const initialRemainingTime = useMemo(() => {
    if (examAttemptCollection.length > 0) {
      const pendingExam = examAttemptCollection.find(
        attempt => attempt.status === EXAM_STATUS.PENDING,
      );
      if (pendingExam?.remainingTimeSeconds) {
        return pendingExam.remainingTimeSeconds;
      }
    }
    return null;
  }, [examAttemptCollection]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.lightGray} />

      <QuestionExamModal
        visible={showQuestionPopup}
        onClose={handleShowQuestionPopup}
        questions={questions}
        scrollToQuestion={handleQuestionShow}
        answers={answers}
        bookmark={bookmark}
        currentPage={currentPage}
      />

      <ConfirmExamLeftModal
        visible={showExitLeftModal}
        onCancel={onCancelLeft}
        onPending={onPendingLeft}
        onResume={onResume}
        isRamdomExam={isRamdomExam}
      />

      <ConfirmExamRightModal
        visible={showExitRightModal}
        onSubmit={onSubmitRight}
        onResume={onResume}
        unansweredCount={unansweredCount}
      />

      {/* Header */}
      <ExamHeader
        onLeftPress={handleLeftExam}
        centerContent={
          <CountdownTimer
            durationInMinutes={timeLimit}
            initialRemainingSeconds={initialRemainingTime}
            onTimeUp={handleTimeUp}
            onTimeUpdate={handleTimeUpdate}
          />
        }
        rightText="NỘP BÀI"
        onRightPress={handleRightExam}
      />

      {/* Danh sách câu */}
      <View style={styles.questionNumbers}>
        <FlatList
          ref={questionPageRef}
          data={questions}
          renderItem={renderQuestionNumber}
          keyExtractor={(item, index) => item._id.toString()}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{gap: ITEM_QUESTION_GAP, marginTop: 5}}
          initialScrollIndex={initialScrollIndexForPager}
          getItemLayout={getItemLayout}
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
    width: ITEM_QUESTION_WIDTH,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#EAEAEA',
  },
  mussPassDot: {
    position: 'absolute',
    top: 3,
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: COLORS_EXAM.PENDING,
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
