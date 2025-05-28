import CommonHeader from '@components/CommonHeader';
import {useRoute} from '@react-navigation/native';
import {useQuery, useRealm} from '@realm/react';
import {COLORS} from '@utils/constants';
import React, {useRef, useState} from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {Question, UserQuestionState} from '../../realm/schema';
import Realm from 'realm';
import {saveStudyBookmark, saveStudyResult} from '../../services/examService';
import QUESTION_MAP from '@data/questionMap';
import IMAGE_DEFAULT from '@assets/questions/36.webp';
import QuestionPopup from '@components/QuestionPopup';

const {ObjectId} = Realm.BSON;
const {width: screenWidth} = Dimensions.get('window');

const StudyDetail = () => {
  const realm = useRealm();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const params = route.params;
  const pagerRef = useRef(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [showQuestionPopup, setShowQuestionPopup] = useState(false);
  const [answers, setAnswers] = useState({});
  const [bookmark, setBookmark] = useState({});

  const questionType = params?.questionType || 1;
  const questions = useQuery(
    {
      type: Question,
      query: collection =>
        collection.filtered('questionType == $0', questionType),
    },
    [questionType],
  );
  const userStates = useQuery({type: UserQuestionState}, [answers]);

  const goToPage = page => {
    if (pagerRef.current && page >= 0 && page < questions.length) {
      pagerRef.current?.scrollToIndex({index: page, animated: true});
    }
  };

  const handleAnswer = async (questionId, answerIndex, isCorrect) => {
    if (!questionId || answerIndex == null) return;
    setAnswers(prev => ({
      ...prev,
      [questionId]: answerIndex,
    }));
    try {
      const questionStates = userStates.filtered(
        'questionId == $0',
        questionId,
      );
      if (!questionStates) return;
      const data = {
        isLearned: true,
        isWrong: !isCorrect,
        lastAnsweredIndex: answerIndex,
        updatedAt: new Date(),
      };
      if (!questionStates[0]) {
        data._id = new ObjectId();
        data.userId = 'local';
        data.questionId = questionId;
      } else {
        data._id = questionStates[0]._id;
      }
      await saveStudyResult(realm, data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSaveBookmark = async questionId => {
    if (!questionId) return;
    try {
      const questionStates = userStates.filtered(
        'questionId == $0',
        questionId,
      );
      if (!questionStates) return;
      const valueBookmark = !bookmark[questionId];
      await saveStudyBookmark(realm, {
        _id: questionStates[0]._id,
        isMarked: valueBookmark,
      });

      setBookmark(prev => ({
        ...prev,
        [questionId]: valueBookmark,
      }));
    } catch (error) {
      console.error(error);
    }
  };

  const disabledPrevPage = currentPage === 0;
  const disabledNextPage = currentPage === (questions?.length || 1) - 1;
  const renderItem = ({item, index}) => {
    const choices = [item.option1, item.option2, item.option3, item.option4];
    const questionStates = userStates.filtered('questionId == $0', item._id);
    const isLearned = questionStates?.[0]?.isLearned || false;
    const isWrong = questionStates?.[0]?.isWrong || false;
    const isMarked = questionStates?.[0]?.isMarked || false;
    const questionId = item._id;
    const isCorrectAnwser = answers[questionId] === item.answerIndex;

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
              Câu {index + 1}/{questions.length}{' '}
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
            const userAnswer = answers[questionId];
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

          {answers[questionId] != null && (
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
  };

  const onViewableItemsChanged = useRef(({viewableItems}) => {
    if (viewableItems.length > 0) {
      setCurrentPage(viewableItems[0].index);
    }
  }).current;

  const viewabilityConfig = {
    itemVisiblePercentThreshold: 50,
  };
  const handleShowQuestionPopup = () => {
    setShowQuestionPopup(!showQuestionPopup);
  };
  const scrollToQuestion = index => {
    if (index === null || !pagerRef?.current) return;
    // setShowQuestionPopup(!showQuestionPopup);
    pagerRef.current?.scrollToIndex({
      index,
      animated: false,
    });
  };
  return (
    <>
      {showQuestionPopup && (
        <QuestionPopup
          visible={showQuestionPopup}
          onClose={handleShowQuestionPopup}
          questions={questions}
          scrollToQuestion={scrollToQuestion}
        />
      )}

      <View style={styles.container}>
        <CommonHeader centerContent={params?.header || 'Lý thuyết'} />
        <FlatList
          data={questions}
          ref={pagerRef}
          horizontal
          pagingEnabled
          keyExtractor={item => item._id.toString()}
          renderItem={renderItem}
          getItemLayout={(data, index) => ({
            length: screenWidth,
            offset: screenWidth * index,
            index,
          })}
          initialScrollIndex={0}
          windowSize={3}
          initialNumToRender={1}
          maxToRenderPerBatch={2}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
          showsHorizontalScrollIndicator={false}
        />
        {/* Thanh điều hướng */}
        <View
          style={[
            styles.navButtons,
            {paddingBottom: insets.bottom, paddingTop: 10},
          ]}>
          <TouchableWithoutFeedback
            disabled={disabledPrevPage}
            onPress={() => goToPage(currentPage - 1)}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
            <Ionicons
              name={
                disabledPrevPage
                  ? 'arrow-back-circle-outline'
                  : 'arrow-back-circle'
              }
              size={38}
              color="#fff"
            />
          </TouchableWithoutFeedback>

          <TouchableWithoutFeedback
            onPress={handleShowQuestionPopup}
            hitSlop={{top: 20, bottom: 20, left: 20, right: 20}}>
            <Text
              style={{
                fontSize: 16,
                textTransform: 'uppercase',
                fontWeight: 500,
                color: '#fff',
              }}>
              Danh sách câu hỏi
            </Text>
          </TouchableWithoutFeedback>

          <TouchableWithoutFeedback
            disabled={disabledNextPage}
            onPress={() => goToPage(currentPage + 1)}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
            <Ionicons
              name={
                disabledNextPage
                  ? 'arrow-forward-circle-outline'
                  : 'arrow-forward-circle'
              }
              size={38}
              color="#fff"
            />
          </TouchableWithoutFeedback>
        </View>
      </View>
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
    marginBottom: 5,
    color: COLORS.mainTabExamRed,
  },
  choice: {
    flexDirection: 'row',
    // alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderRadius: 12,

    // border: '1px solid #D0D0D0',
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

  navButtons: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 30,
    backgroundColor: COLORS.mainTabExamRed,
    alignItems: 'center',
  },
});

export default StudyDetail;
