import CommonHeader from '@components/CommonHeader';
import ExamNavigationBar from '@components/ExamNavigationBar';
import ExamPager from '@components/ExamPager';
import {useTypeHe} from '@hooks/useTypeHe';

import {useRoute} from '@react-navigation/native';
import {COLORS, COLORS_EXAM} from '@utils/constants';
import {getImageMap} from '@utils/helper';
import React, {useEffect, useRef, useState} from 'react';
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
import IMAGE_DEFAULT from '@assets/logo.png';
import IMAGE_MAP from '@data/imageMap';
import signMap from '@data/signMap';
import SignModal from '@components/SignModal';
const {width: screenWidth} = Dimensions.get('window');

const ReviewExam = () => {
  const insets = useSafeAreaInsets();
  const route = useRoute();
  const heValue = useTypeHe();

  const pagerRef = useRef(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [showSignModal, setShowSignModal] = useState(false);
  const [currentSign, setCurrentSign] = useState('');
  const [answers, setAnswers] = useState({});

  const params = route.params;
  const position = params?.position || 0;
  const questions = params?.questions || [];

  useEffect(() => {
    const newAnswers = {};
    questions.forEach(item => {
      newAnswers[item.questionId] = item?.selectedIndex ?? null;
    });
    setAnswers(newAnswers);
  }, []);

  const goToPage = page => {
    if (pagerRef.current && page >= 0 && page < questions.length) {
      pagerRef.current?.scrollToIndex({index: page, animated: true});
    }
  };

  const renderItem = ({item, index}) => {
    const choices = [item.option1, item.option2, item.option3, item.option4];
    const signs = [item.sign1, item.sign2, item.sign3, item.sign4].filter(
      item => item !== null,
    );
    const isMarked = item?.isMarked || false;
    const questionId = item._id;
    const isCorrectAnwser = answers[questionId] === item.answerIndex;
    const isUnanswered = answers[questionId] === null || !answers[questionId];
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
          </View>
          {/* <TouchableOpacity
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
            <Ionicons
              name={isMarked ? 'bookmark' : 'bookmark-outline'}
              size={18}
              color={isMarked ? 'red' : 'black'}
            />
          </TouchableOpacity> */}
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
              source={getImageMap(item.img, heValue, item.typeLicense)}
              style={{width: '100%', height: 200, marginBottom: 20}}
              resizeMode="contain"
            />
          )}
          {choices?.map((choice, index) => {
            if (!choice) return null;
            const idx = index + 1;
            const userAnswer =
              answers[questionId] != null
                ? answers[questionId]
                : item.answerIndex;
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
                <TouchableOpacity style={choiceStyle} disabled={true}>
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

          <View style={styles.answerExplanationBox}>
            <View style={{flexDirection: 'row', alignItems: 'center', gap: 5}}>
              <Ionicons
                name={
                  isUnanswered
                    ? 'alert-circle'
                    : isCorrectAnwser
                    ? 'checkmark-circle'
                    : 'close-circle'
                }
                size={18}
                color={
                  isUnanswered
                    ? COLORS_EXAM.PENDING
                    : isCorrectAnwser
                    ? 'green'
                    : 'red'
                }
              />
              <Text
                style={
                  isUnanswered
                    ? styles.unansweredText
                    : isCorrectAnwser
                    ? styles.correctText
                    : styles.incorrectText
                }>
                {isUnanswered
                  ? 'CHƯA TRẢ LỜI'
                  : isCorrectAnwser
                  ? 'ĐÚNG'
                  : 'SAI'}
              </Text>
            </View>
            <Text style={styles.explanationTitle}>
              Đáp án đúng: {item?.answerIndex || 1}
            </Text>
            <Text style={styles.explanationTitle}>Giải thích đáp án:</Text>
            <Text style={styles.explanationText}>
              {item?.explanation || 'Chưa có giải thích cho câu hỏi này.'}
            </Text>
          </View>

          {signs?.length > 0 && (
            <View style={{marginTop: 10}}>
              <Text style={{fontSize: 16, fontWeight: 600}}>
                Tra cứu thông tin biển báo
              </Text>
              {signs?.map(item => {
                if (!item) return;
                return (
                  <TouchableOpacity
                    key={item}
                    style={[styles.containerSign]}
                    onPress={() => {
                      setCurrentSign(item);
                      setShowSignModal(true);
                    }}
                    activeOpacity={0.7}>
                    <View style={styles.content}>
                      {/* Icon */}
                      <View style={styles.iconContainer}>
                        <Image
                          source={IMAGE_MAP[item] || IMAGE_DEFAULT}
                          style={styles.imageStyle}
                          resizeMode="contain"
                        />
                      </View>

                      {/* Text Content */}
                      <View style={styles.textContainer}>
                        <Text style={styles.idText}>{item}</Text>
                        <Text style={styles.messageText}>
                          {signMap[item]?.name || ''}
                        </Text>
                      </View>

                      {/* Arrow Icon */}
                      <View style={styles.arrowContainer}>
                        <Ionicons
                          name="chevron-forward"
                          size={20}
                          color="#ccc"
                        />
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </ScrollView>
      </View>
    );
  };

  const onViewableItemsChanged = useRef(({viewableItems}) => {
    if (viewableItems.length > 0 && viewableItems[0].index != null) {
      setCurrentPage(viewableItems[0].index);
    }
  }).current;
  const initialScrollIndexForPager = position || 0;

  return (
    <>
      <SignModal
        visible={showSignModal}
        onClose={() => setShowSignModal(false)}
        currentSign={currentSign}
      />
      <View style={styles.container}>
        <CommonHeader centerContent={params?.header || 'Kết quả thi'} />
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
          totalQuestions={questions?.length || 0}
          onGoToPage={goToPage}
          onShowQuestionPopup={() => {}}
          hideQuestionPopUp={true}
        />
      </View>
    </>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
    backgroundColor: COLORS.lightGray,
    paddingBottom: 30,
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

  unansweredText: {
    color: COLORS_EXAM.PENDING,
    fontWeight: 'bold',
    marginLeft: 1,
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

  //sign
  containerSign: {
    marginVertical: 10,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    marginRight: 6,
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
  },
  idText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.mainTabExamRed,
  },
  messageText: {
    fontSize: 14,
    color: 'black',
    fontWeight: '400',
  },
  arrowContainer: {
    marginLeft: 8,
  },
  imageStyle: {
    flex: 1,
    width: '100%', // Chiếm toàn bộ chiều rộng của cha
    height: '100%', // Chiếm toàn bộ chiều cao của cha
  },
});

export default ReviewExam;
