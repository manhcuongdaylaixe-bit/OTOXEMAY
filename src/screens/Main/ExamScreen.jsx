import React, {useCallback, useEffect, useRef, useState} from 'react';
import {BackHandler, StatusBar, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {COLORS} from '../../utils/constants';
import {ScrollView, TouchableOpacity, Button, Image} from 'react-native';
import PagerView from 'react-native-pager-view';
import Ionicons from 'react-native-vector-icons/Ionicons';
import CommonHeader from '~/components/CommonHeader';
import ConfirmExitModal from '~/components/ConfirmExitModal';

const questions = [
  {
    id: 'q1',
    question:
      'Theo tín hiệu đèn, xe nào được quyền đi là đúng quy tắc giao thông?',
    image: 'https://your-image-url.jpg',
    choices: ['Xe khách, mô tô.', 'Xe con, xe tải.', 'Xe tải, mô tô.'],
  },
  {
    id: 'q2',
    question:
      'Theo tín hiệu đèn, xe nào được quyền đi là đúng quy tắc giao thông?',
    image: 'https://your-image-url.jpg',
    choices: ['Xe khách, mô tô.', 'Xe con, xe tải.', 'Xe tải, mô tô.'],
    mustPass: true,
  },
];

const ExamScreen = ({navigation}) => {
  const pagerRef = useRef(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [bookmark, setBookmark] = useState(false);
  const [answers, setAnswers] = useState({});
  const [showExitModal, setShowExitModal] = useState(false);

  const disabledPrevPage = currentPage === 0;
  const disabledNextPage = currentPage === (questions?.length || 2) - 1;

  const handleAnswer = (questionId, answer) => {
    if (!questionId || !answer) return;
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer,
    }));
  };

  useEffect(() => {
    if (bookmark) {
      //TODO: update bookmark db for question
    }
  }, [bookmark]);

  const goToPage = page => {
    if (!page) return;
    if (pagerRef.current && page >= 0 && page < questions.length) {
      pagerRef.current?.setPage(page);
    }
  };

  const handleRightPress = () => {};


  //Check exit exam
  const handleBackPress = () => {
    setShowExitModal(true);
    return true; // chặn back mặc định
  };

  const confirmExit = () => {
    setShowExitModal(false);
    navigation.goBack();
  };

  const cancelExit = () => {
    setShowExitModal(false);
  };

  useFocusEffect(
    useCallback(() => {
      BackHandler.addEventListener('hardwareBackPress', handleBackPress);
      return () => {
        BackHandler.removeEventListener('hardwareBackPress', handleBackPress);
      };
    }, [])
  );
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.lightGray} />
      <ConfirmExitModal
        visible={showExitModal}
        onConfirm={confirmExit}
        onCancel={cancelExit}
      />
      <View>
        {/* Header */}
        <CommonHeader
          onLeftPress={handleBackPress}
          centerContent="17:46"
          rightText="NỘP BÀI"
          onRightPress={handleRightPress}
        />

        {/* Danh sách câu */}
        <View style={styles.questionNumbers}>
          {questions.map((_, idx) => (
            <TouchableOpacity
              key={idx}
              style={[
                styles.qNum,
                currentPage === idx && styles.qNumActive,
                answers[questions[idx].id] && styles.qNumAnswered,
              ]}
              onPress={() => goToPage(idx)}>
              <Text>{idx + 1}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Pager View */}
        <PagerView
          style={styles.pager}
          initialPage={0}
          ref={pagerRef}
          onPageSelected={e => setCurrentPage(e.nativeEvent.position)}>
          {questions.map((q, idx) => (
            <View key={q.id} style={styles.page}>
              <View
                style={{flexDirection: 'row', justifyContent: 'space-between'}}>
                <Text style={styles.questionText}>
                  Câu {idx + 1}/{questions.length}{' '}
                  {q?.mustPass && <Text>Câu điểm liệt</Text>}
                </Text>
                <TouchableOpacity
                  onPress={() => setBookmark(!bookmark)}
                  hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                  <Ionicons
                    name={bookmark ? 'bookmark' : 'bookmark-outline'}
                    size={18}
                    color={bookmark ? 'yellow' : '#fff'}
                  />
                </TouchableOpacity>
              </View>
              <Text style={styles.questionContent}>{q.question}</Text>
              {q.image && (
                <Image
                  source={{uri: q.image}}
                  style={{width: '100%', height: 200, marginVertical: 10}}
                  resizeMode="contain"
                />
              )}
              {q.choices.map((choice, cIdx) => (
                <TouchableOpacity
                  key={cIdx}
                  style={[
                    styles.choice,
                    answers[q.id] === choice && styles.choiceSelected,
                  ]}
                  onPress={handleAnswer(q.id, choice)}>
                  <Text>{`${cIdx + 1}. ${choice}`}</Text>
                </TouchableOpacity>
              ))}
            </View>
          ))}
        </PagerView>

        {/* Thanh điều hướng */}
        <View style={styles.navButtons}>
          <TouchableOpacity
            disabled={disabledPrevPage}
            onPress={() => goToPage(currentPage - 1)}>
            <Text>Prev</Text>
          </TouchableOpacity>
          <TouchableOpacity
            disabled={disabledNextPage}
            onPress={() => goToPage(currentPage + 1)}>
            <Text>Next</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.lightGray,
  },
  questionNumbers: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderColor: '#ddd',
  },
  qNum: {
    width: 30,
    height: 30,
    borderRadius: 15,
    marginHorizontal: 4,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#aaa',
  },
  qNumActive: {
    backgroundColor: '#3399ff',
  },
  qNumAnswered: {
    backgroundColor: '#a6e3a1',
  },

  pager: {flex: 1},

  page: {padding: 16},
  questionText: {fontSize: 16, fontWeight: 'bold'},
  questionContent: {marginVertical: 8, fontSize: 15},

  navButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 10,
  },
});

export default ExamScreen;
