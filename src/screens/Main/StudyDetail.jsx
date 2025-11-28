import CommonHeader from '@components/CommonHeader';
import ExamNavigationBar from '@components/ExamNavigationBar';
import ExamPager from '@components/ExamPager';
import {HintModal} from '@components/HintModal';

import QuestionBottomSheet from '@components/QuestionBottomSheet';
import {useLicense} from '@hooks/useLicense';
import {useQuestionQuery} from '@hooks/useQuestionQuery';
import {useTypeHe} from '@hooks/useTypeHe';
import {useRoute} from '@react-navigation/native';
import {useQuery, useRealm} from '@realm/react';
import {COLORS, NAV_BAR_HEIGHT} from '@utils/constants';
import {getImageMap} from '@utils/helper';
import ToastService from '@utils/toast';
import React, {useCallback, useMemo, useRef, useState} from 'react';
import {
  Button,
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
import {BottomSheetModal, BottomSheetView} from '@gorhom/bottom-sheet';
import SignModal from '@components/SignModal';
import IMAGE_MAP from '@data/imageMap';
import IMAGE_DEFAULT from '@assets/logo.png';
import signMap from '@data/signMap';
import {
  setCurrentQuestionPosition,
  getCurrentQuestionPosition,
} from '@storage/index';

const {ObjectId} = Realm.BSON;
const {width: screenWidth} = Dimensions.get('window');

const QuestionPageItem = React.memo(
  ({
    item,
    index,
    total,
    insets,
    handleAnswer,
    handleSaveBookmark,
    heValue,
    handleShowSign,
  }) => {
    const {isLearned, isWrong, isMarked, userAnswer, _id: questionId} = item;
    const [hintModalVisible, setHintModalVisible] = useState(false);
    
    const choices = [item.option1, item.option2, item.option3, item.option4];
    const signs = [item.sign1, item.sign2, item.sign3, item.sign4].filter(
      item => item !== null,
    );
    const isCorrectAnwser = userAnswer === item.answerIndex;

    return (
      <View
        key={questionId}
        style={[styles.page, {paddingBottom: insets.bottom}]}>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            paddingVertical: 5,
          }}>
          <View style={{flexDirection: 'row', alignItems: 'center'}}>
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
          <View style={{flexDirection: 'row', alignItems: 'center'}}>
            {/* Icon gợi ý bên cạnh bookmark */}
            {item.hint && (
              <TouchableOpacity
                style={styles.hintButtonNext}
                onPress={() => {
                  setHintModalVisible(true);
                }}
                hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                <Ionicons
                  name="bulb-outline"
                  size={16}
                  color="#FFA500"
                />
              </TouchableOpacity>
            )}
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
        </View>

        <ScrollView
          bounces={false}
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled={true}
          contentContainerStyle={{paddingBottom: insets.bottom + NAV_BAR_HEIGHT}}>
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
            <>
              <View style={styles.answerExplanationBox}>
                <View style={{flexDirection: 'row', alignItems: 'center'}}>
                  <Ionicons
                    name={isCorrectAnwser ? 'checkmark-circle' : 'close-circle'}
                    size={15}
                    color={isCorrectAnwser ? 'green' : 'red'}
                  />
                  <Text
                    style={
                      isCorrectAnwser
                        ? styles.correctText
                        : styles.incorrectText
                    }>
                    {isCorrectAnwser ? 'ĐÚNG' : 'SAI'}
                  </Text>
                </View>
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
                        onPress={() => handleShowSign(item)}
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
            </>
          )}
        </ScrollView>

        {/* HintModal */}
        <HintModal
          visible={hintModalVisible}
          hintKey={item.hint}
          onClose={() => setHintModalVisible(false)}
        />
      </View>
    );
  },
);

const StudyDetail = () => {
  const realm = useRealm();
  const insets = useSafeAreaInsets();
  const route = useRoute();
  const params = route.params;
  const licenseValue = useLicense();
  const heValue = useTypeHe();

  const pagerRef = useRef(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showSignModal, setShowSignModal] = useState(false);
  const [currentSign, setCurrentSign] = useState('');

  const bottomSheetModalRef = useRef(null);

  const handlePresentModalPress = useCallback(() => {
    bottomSheetModalRef.current?.present();
  }, []);
  const handleSheetChanges = useCallback(index => {
    console.log('handleSheetChanges', index);
  }, []);
  const handleShowSign = sign => {
    setCurrentSign(sign);
    setShowSignModal(true);
  };

  const questionType = params?.questionType || 1;
  const isImportantQuestions = params?.isImportantQuestions || false;
  const tab = params?.tab || 0;

  const questions = useQuestionQuery(questionType, isImportantQuestions);
  const userStates = useQuery(
    {
      type: UserQuestionState,
      query: collection =>
        collection.filtered('licenseCode == $0', licenseValue),
    },
    [licenseValue],
  );

  const userStateMap = useMemo(() => {
    const data = {};
    userStates.forEach(state => {
      data[state.questionId] = state;
    });
    return data;
  }, [userStates]);

  const questionsInit = useMemo(() => {
    const data = questions.map(q => {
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
    // 2. Bước lọc dữ liệu dựa trên `tab`
    if (tab === 1) {
      // Chưa học
      return data.filter(item => item.lastAnsweredIndex == null);
    } else if (tab === 2) {
      // Câu sai
      return data.filter(
        item => item.lastAnsweredIndex != null && item.isWrong === true,
      );
    } else {
      // tab === 0 (Tất cả)
      return data;
    }
  }, [tab]);

  const questionsForPagers = useMemo(() => {
    // 1. Bước chuẩn bị dữ liệu gốc từ `questionsInit` và `userStateMap`
    return questionsInit.map(q => {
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
    if (pagerRef.current && page >= 0 && page < questionsForPagers.length) {
      pagerRef.current?.scrollToIndex({index: page, animated: true});
    }
  };

  const handleAnswer = useCallback(
    async (questionId, answerIndex, isCorrect) => {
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
    },
    [userStateMap],
  );
  const handleSaveBookmark = useCallback(
    async questionId => {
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
        const message =
          newIsMarkedValue === true
            ? 'Đã đánh dấu câu hỏi!'
            : 'Đã bỏ đánh dấu câu hỏi!';
        ToastService.showSuccess(message);
      } catch (error) {
        console.error('Error saving bookmark:', error);
        ToastService.showError('Đánh dấu câu hỏi thất bại!');
      }
    },
    [userStateMap],
  );

  const renderPagerItem = useCallback(
    ({item, index}) => (
      <QuestionPageItem
        item={item}
        index={index}
        total={questionsForPagers.length}
        insets={insets}
        handleAnswer={handleAnswer}
        handleSaveBookmark={handleSaveBookmark}
        heValue={heValue}
        handleShowSign={handleShowSign}
      />
    ),
    [insets, questionsForPagers.length, answers, userStateMap],
  );

  const onViewableItemsChanged = useRef(({viewableItems}) => {
    if (viewableItems.length > 0 && viewableItems[0].index != null) {
      const newPage = viewableItems[0].index;
      setCurrentPage(newPage);

      // Chỉ lưu vị trí nếu tab cha là "Tất cả" (tab === 0)
      if (tab === 0) {
        setCurrentQuestionPosition(questionType, newPage);
      }
    }
  }).current;

  const initialScrollIndexForPager = useMemo(() => {
    // Nếu có tham số từ route, ưu tiên sử dụng
    if (params?.initialQuestionIndex != null) {
      return params.initialQuestionIndex;
    }

    // Chỉ khôi phục vị trí nếu tab cha là "Tất cả" (tab === 0)
    if (tab === 0) {
      const savedPosition = getCurrentQuestionPosition(questionType);
      // Đảm bảo vị trí không vượt quá số câu hỏi hiện có
      return Math.min(savedPosition, questionsForPagers.length - 1);
    }

    return 0;
  }, [
    params?.initialQuestionIndex,
    tab,
    questionType,
    questionsForPagers.length,
  ]);

  const handleDismiss = useCallback(() => {
    bottomSheetModalRef.current = null;
  }, []);

  const handleClosePress = useCallback(() => {
    bottomSheetModalRef.current?.close();
  }, []);

  return (
    <>
      <QuestionBottomSheet
        ref={bottomSheetModalRef}
        questions={questionsForPagers}
        parentTab={tab}
        onDismiss={handleDismiss}
        handleSheetChanges={handleSheetChanges}
        goToPage={goToPage}
        currentPage={currentPage}
        handleClosePress={handleClosePress}
      />
      <SignModal
        visible={showSignModal}
        onClose={() => setShowSignModal(false)}
        currentSign={currentSign}
      />
      <View style={styles.container}>
        <CommonHeader centerContent={params?.header || 'Ôn theo chủ đề'} />
        {/* <Button title="Mở Modal" onPress={openModal} /> */}
        <ExamPager
          ref={pagerRef}
          questions={questionsForPagers}
          renderItem={renderPagerItem}
          onViewableItemsChanged={onViewableItemsChanged}
          initialScrollIndex={initialScrollIndexForPager}
        />
        {/* Thanh điều hướng */}
        <ExamNavigationBar
          currentPage={currentPage}
          totalQuestions={questionsForPagers?.length || 0}
          onGoToPage={goToPage}
          onShowQuestionPopup={handlePresentModalPress}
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
    // paddingBottom: 30,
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
  hintButtonNext: {
    marginHorizontal: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 15,
    padding: 5,
  },
});

export default StudyDetail;
