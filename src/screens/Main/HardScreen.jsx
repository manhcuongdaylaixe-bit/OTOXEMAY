import CommonHeader from '@components/CommonHeader';
import ExamNavigationBar from '@components/ExamNavigationBar';
import ExamPager from '@components/ExamPager';
import QuestionBottomSheet from '@components/QuestionBottomSheet';

import {useLicense} from '@hooks/useLicense';
import {useQuestionWrong} from '@hooks/useQuestionWrong';
import {useTypeHe} from '@hooks/useTypeHe';
import {useRealm} from '@realm/react';
import {COLORS} from '@utils/constants';
import {getImageMap} from '@utils/helper';
import ToastService from '@utils/toast';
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
import {saveStudyResult} from '../../services/examService';
import {useHardQuestion} from '@hooks/useHardQuestion';
import SignModal from '@components/SignModal';
import { QuestionPageItem } from '@components/QuestionPageItem';

const {ObjectId} = Realm.BSON;
const {width: screenWidth} = Dimensions.get('window');

const HardScreen = () => {
  const realm = useRealm();
  const insets = useSafeAreaInsets();
  const licenseValue = useLicense();
  const heValue = useTypeHe();

  const pagerRef = useRef(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [answers, setAnswers] = useState({});
  const [bookmark, setBookmark] = useState({});
  const [showSignModal, setShowSignModal] = useState(false);
  const [currentSign, setCurrentSign] = useState('');

  const bottomSheetModalRef = useRef(null);

  const handlePresentModalPress = useCallback(() => {
    bottomSheetModalRef.current?.present();
  }, []);
  
  const handleSheetChanges = useCallback(index => {
    console.log('handleSheetChanges', index);
  }, []);

  const handleDismiss = useCallback(() => {
    bottomSheetModalRef.current = null;
  }, []);

  const handleClosePress = useCallback(() => {
    bottomSheetModalRef.current?.close();
  }, []);

  const {userQuestionStateCollection: userQuestions, questions} =
    useHardQuestion();

  const questionInit = useMemo(() => {
    return questions;
  }, []);
  console.log('questionInit', questionInit)

  const userStateMap = userQuestions?.reduce((acc, state) => {
    acc[state.questionId] = state;
    return acc;
  }, {});

  const questionsForPagers = useMemo(() => {
    return (questionInit || []).map(q => {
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
  }, [answers, bookmark]);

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
    setBookmark(prev => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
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
  };
  const handleShowSign = sign => {
    setCurrentSign(sign);
    setShowSignModal(true);
  };

  const renderPagerItem = ({item, index}) => (
    <QuestionPageItem
      item={item}
      index={index}
      total={questionsForPagers?.length || 0}
      insets={insets}
      handleAnswer={handleAnswer}
      handleSaveBookmark={handleSaveBookmark}
      heValue={heValue}
      handleShowSign={handleShowSign}
    />
  );

  const onViewableItemsChanged = useRef(({viewableItems}) => {
    if (viewableItems.length > 0 && viewableItems[0].index != null) {
      setCurrentPage(viewableItems[0].index);
    }
  }).current;

  return (
    <>
      <QuestionBottomSheet
        ref={bottomSheetModalRef}
        questions={questionsForPagers}
        parentTab={-2} // Tab câu hỏi khó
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
      {!questionsForPagers?.length ? (
        <View style={styles.container}>
          <CommonHeader centerContent={'Câu hỏi khó'} />
          <View
            style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}>
            <Text>Hiện tại không có câu hỏi khó nào.</Text>
          </View>
        </View>
      ) : (
        <View style={styles.container}>
          <CommonHeader centerContent={'Câu hỏi khó'} />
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
            onShowQuestionPopup={handlePresentModalPress}
          />
        </View>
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

export default HardScreen;
