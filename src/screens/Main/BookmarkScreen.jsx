import IMAGE_DEFAULT from '@assets/questions/36.webp';
import CommonHeader from '@components/CommonHeader';
import ExamNavigationBar from '@components/ExamNavigationBar';
import ExamPager from '@components/ExamPager';
import QuestionPopup from '@components/QuestionPopup';
import QUESTION_MAP from '@data/questionMap';

import {useLicense} from '@hooks/useLicense';
import {useQuery, useRealm} from '@realm/react';
import {COLORS} from '@utils/constants';
import ToastService from '@utils/helper';
import React, {useCallback, useMemo, useRef, useState} from 'react';
import {
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Realm from 'realm';
import {UserQuestionState} from '../../realm/schema';
import {saveStudyResult} from '../../services/examService';
import {useQuestionBookmark} from '@hooks/useQuestionBookmark';

const {ObjectId} = Realm.BSON;
const {width: screenWidth} = Dimensions.get('window');

const QuestionPageItem = React.memo(
  ({item, index, total, insets, handleAnswer, handleSaveBookmark}) => {
    if (!total) return <></>;
    const {isLearned, isWrong, isMarked, userAnswer, _id: questionId} = item;
    const choices = [item.option1, item.option2, item.option3, item.option4];
    const isCorrectAnwser = userAnswer === item.answerIndex;

    return (
      <View
        key={questionId}
        style={[styles.page, {paddingBottom: insets.bottom + 30}]}>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            paddingVertical: 5,
          }}>
          <View style={{flexDirection: 'row'}}>
            <Text style={styles.questionText}>
              Câu {index + 1}/{total}{' '}
              {item?.mustPass && (
                <Ionicons name="flash-outline" size={13} color="#d4a700" />
              )}
            </Text>
            {isLearned && (
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingHorizontal: 2,
                }}>
                <Ionicons
                  name={!isWrong ? 'checkmark-circle' : 'close-circle'}
                  size={15}
                  color={!isWrong ? 'green' : 'red'}
                  style={{paddingRight: 2}}
                />
                <Text style={styles.questionText}>Đã học</Text>
              </View>
            )}
          </View>
          <TouchableOpacity
            onPress={() => handleSaveBookmark(questionId)}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
            <Ionicons
              name={isMarked ? 'bookmark' : 'bookmark-outline'}
              size={18}
              color={isMarked ? 'red' : 'black'}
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
            const isSelected = userAnswer === idx;
            const isCorrect = item.answerIndex === idx;

            let choiceStyle = styles.choice;
            if (userAnswer != null) {
              if (isCorrect) {
                choiceStyle = [styles.choice, styles.correctChoice];
              } else if (isSelected) {
                choiceStyle = [styles.choice, styles.incorrectChoice];
              }
            }

            return (
              <View key={index} style={{marginBottom: 8}}>
                <TouchableOpacity
                  style={choiceStyle}
                  onPress={() => handleAnswer(questionId, idx, isCorrect)}
                  disabled={userAnswer != null}>
                  <View style={styles.choiceCircle}>
                    {isSelected ? (
                      <Ionicons
                        name={isCorrect ? 'checkmark-outline' : 'close-outline'}
                        size={24}
                        color={isCorrect ? '#2e7d32' : 'red'}
                      />
                    ) : (
                      <View style={styles.circle}>
                        <Text style={styles.circleText}>{idx}</Text>
                      </View>
                    )}
                  </View>
                  <View
                    style={{flex: 1, flexShrink: 1, justifyContent: 'center'}}>
                    <Text style={styles.textChoice}>{choice}</Text>
                  </View>
                </TouchableOpacity>
              </View>
            );
          })}

          {userAnswer != null && (
            <View style={styles.answerExplanationBox}>
              <View style={{flexDirection: 'row', alignItems: 'center'}}>
                <Ionicons
                  name={isCorrectAnwser ? 'checkmark-circle' : 'close-circle'}
                  size={15}
                  color={isCorrectAnwser ? 'green' : 'red'}
                />
                <Text
                  style={
                    isCorrectAnwser ? styles.correctText : styles.incorrectText
                  }>
                  {isCorrectAnwser ? 'ĐÚNG' : 'SAI'}
                </Text>
              </View>
              <Text style={styles.explanationTitle}>Giải thích đáp án:</Text>
              <Text style={styles.explanationText}>
                {item?.explanation || 'Chưa có giải thích cho câu hỏi này.'}
              </Text>
            </View>
          )}
        </ScrollView>
      </View>
    );
  },
);

const BookmarkScreen = () => {
  const realm = useRealm();
  const insets = useSafeAreaInsets();
  const licenseValue = useLicense();

  const pagerRef = useRef(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [showQuestionPopup, setShowQuestionPopup] = useState(false);
  const [answers, setAnswers] = useState({});

  const questions = useQuestionBookmark();

  const userStates = useQuery(
    {
      type: UserQuestionState,
      query: collection =>
        collection.filtered('licenseCode == $0 AND isMarked == true', licenseValue),
    },
    [questions],
  );

  const userStateMap = useMemo(() => {
    const data = {};
    console.log('userStates change', userStates.length)
    console.log('!userStates', !userStates)
    if (!userStates) return data;
    userStates.forEach(state => {
      data[state.questionId] = state;
    });
    return data;
  }, [userStates]);
  console.log('userStateMap', userStateMap)

  const questionsForPagers = useMemo(() => {
    return (questions || [])?.map(q => {
      const state = userStateMap[q._id];
      return {
        ...q, // Dữ liệu gốc từ DB
        userAnswer: answers[q._id],
        isLearned: state?.isLearned || false,
        isWrong: state?.isWrong || false,
        isMarked: state?.isMarked || false,
        lastAnsweredIndex: state?.lastAnsweredIndex,
      };
    });
  }, [questions, handleAnswer, handleSaveBookmark, userStateMap]);

  const goToPage = page => {
    if (pagerRef.current && page >= 0 && page < questionsForPagers?.length) {
      pagerRef.current?.scrollToIndex({index: page, animated: true});
    }
  };

  const handleAnswer = async (questionId, answerIndex, isCorrect) => {
    if (!questionId || answerIndex == null || !licenseValue) return;

    setAnswers(prev => ({
      ...prev,
      [questionId]: answerIndex,
    }));

    try {
      const existingState = userStateMap[questionId];

      const data = {
        licenseCode: licenseValue,
        isLearned: true,
        isWrong: !isCorrect,
        lastAnsweredIndex: answerIndex,
        updatedAt: new Date(),
      };

      if (!existingState) {
        data._id = new ObjectId();
        data.userId = 'local';
        data.questionId = questionId;
      } else {
        data._id = existingState._id;
      }

      await saveStudyResult(realm, data);
    } catch (error) {
      console.error('Failed to save answer:', error);
      ToastService.showError('Lưu dữ liệu học thất bại!');
    }
  };

  const handleSaveBookmark = async questionId => {
    if (!questionId || !licenseValue) return;

    try {
      const existingState = userStateMap[questionId];

      const newIsMarkedValue = existingState ? !existingState.isMarked : true;

      if (!existingState) {
        const dataToCreate = {
          _id: new ObjectId(),
          userId: 'local',
          questionId: questionId,
          licenseCode: licenseValue,
          isMarked: newIsMarkedValue,
          lastAnsweredIndex: null,
          updatedAt: new Date(),
        };
        await saveStudyResult(realm, dataToCreate);
      } else {
        const dataToUpdate = {
          _id: existingState._id,
          isMarked: newIsMarkedValue,
          updatedAt: new Date(),
        };
        await saveStudyResult(realm, dataToUpdate);
      }
    } catch (error) {
      console.error('Error saving bookmark:', error);
      ToastService.showError('Đánh dấu câu hỏi thất bại!');
    }
  };

  const renderPagerItem = useCallback(
    ({item, index}) => (
      <QuestionPageItem
        item={item}
        index={index}
        total={questionsForPagers?.length || 0}
        insets={insets}
        handleAnswer={handleAnswer}
        handleSaveBookmark={handleSaveBookmark}
      />
    ),
    [insets, answers, userStateMap, handleAnswer, handleSaveBookmark],
  );

  const onViewableItemsChanged = useRef(({viewableItems}) => {
    if (viewableItems[0].index != null) {
      setCurrentPage(viewableItems[0].index);
    }
  }).current;

  const handleShowQuestionPopup = () => {
    setShowQuestionPopup(!showQuestionPopup);
  };

  return (
    <>
      {!questionsForPagers?.length ? (
        <View style={styles.container}>
          <CommonHeader centerContent={'Câu đánh dấu'} />
          <View
            style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}>
            <Text>Chưa có câu nào được đánh dấu.</Text>
          </View>
        </View>
      ) : (
        <>
          <QuestionPopup
            visible={showQuestionPopup}
            onClose={handleShowQuestionPopup}
            questions={questionsForPagers}
            scrollToQuestion={goToPage}
          />

          <View style={styles.container}>
            <CommonHeader centerContent={'Câu đánh dấu'} />
            <ExamPager
              ref={pagerRef}
              questions={questionsForPagers}
              renderItem={renderPagerItem}
              onViewableItemsChanged={onViewableItemsChanged}
              initialScrollIndex={0}
            />
            {/* Thanh điều hướng */}
            <ExamNavigationBar
              currentPage={currentPage}
              totalQuestions={questionsForPagers?.length || 0}
              onGoToPage={goToPage}
              onShowQuestionPopup={handleShowQuestionPopup}
            />
          </View>
        </>
      )}
    </>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
    backgroundColor: COLORS.lightGray,
  },
  page: {paddingHorizontal: 10, paddingTop: 5, width: screenWidth},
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
    backgroundColor: '#cce5ff',
    // borderWidth: 0.2,
    // borderColor: 'green',
    borderRadius: 5,
  },
  textChoice: {
    // marginLeft: 5,
    lineHeight: 22,
  },

  correctChoice: {
    backgroundColor: '#d4edda',
    borderColor: '#28a745',
  },

  incorrectChoice: {
    backgroundColor: '#f8d7da',
    borderColor: '#dc3545',
  },

  answerExplanationBox: {
    marginTop: 15,
    padding: 10,
    backgroundColor: '#f1f1f1',
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#ccc',
  },

  correctText: {
    color: '#28a745',
    fontWeight: 'bold',
    marginLeft: 1,
  },

  incorrectText: {
    color: '#dc3545',
    fontWeight: 'bold',
    marginLeft: 1,
  },

  explanationTitle: {
    fontWeight: 'bold',
    marginVertical: 5,
  },

  explanationText: {
    color: '#333',
    lineHeight: 20,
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

export default BookmarkScreen;
