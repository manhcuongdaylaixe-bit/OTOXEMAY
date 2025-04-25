import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {BackHandler, StatusBar, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {COLORS} from '../../utils/constants';
import {ScrollView, TouchableOpacity, Button, Image} from 'react-native';
import PagerView from 'react-native-pager-view';
import Ionicons from 'react-native-vector-icons/Ionicons';
import CommonHeader from '@components/CommonHeader';
import ConfirmExamRightModal from '@components/ConfirmExamRightModal';
import CountdownTimer from '@components/CountdownTimer';
import {TYPE_FINISH_EXAM} from '@data/Exam';
import {useFocusEffect} from '@react-navigation/native';
import ConfirmExamLeftModal from '@components/ConfirmExamLeftModal';

const questions = [
  {
    id: 'q1',
    question:
      'Theo tín hiệu đèn, xe nào được quyền đi là đúng quy tắc giao thông?',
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
  {
    id: 'q3',
    question:
      'Theo tín hiệu đèn, xe nào được quyền đi là đúng quy tắc giao thông?',
    image: 'https://your-image-url.jpg',
    choices: ['Xe khách, mô tô.', 'Xe con, xe tải.', 'Xe tải, mô tô.'],
    mustPass: true,
  },
];

//TODO: Có 2 cách thoát bài thi:
//1: Khi hết thời gian -> Show thông báo hết thời gian -> HIển thị màn hình kết quả
//2: Khi chưa hết thời gian
// -> Nếu đã làm hết -> HIển thị màn hình kết quả
// -> Nếu chưa làm hết -> Hiển thị màn hình xác nhận còn ... câu chưa thực hiện -> HIển thị màn hình kết quả

const ExamScreen = ({navigation}) => {
  const pagerRef = useRef(null);
  const timerRef = useRef(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [bookmark, setBookmark] = useState(false);
  const [answers, setAnswers] = useState({});
  const [showExitLeftModal, setShowExitLeftModal] = useState(false);
  const [showExitRightModal, setShowExitRightModal] = useState(false);

  const disabledPrevPage = currentPage === 0;
  const disabledNextPage = currentPage === (questions?.length || 2) - 1;

  const totalQuestions = useMemo(() => {
    return questions.length;
  }, [questions]);

  const handleAnswer = (questionId, answer) => {
    if (!questionId || !answer) return;
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer,
    }));
  };
  console.log('currentPage', currentPage);

  // //Ẩn bottom tab
  // useFocusEffect(
  //   React.useCallback(() => {
  //     navigation.getParent()?.setOptions({tabBarStyle: {display: 'none'}});

  //     return () => {
  //       navigation.getParent()?.setOptions({tabBarStyle: undefined});
  //     };
  //   }, []),
  // );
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

  //Check hết thời gian làm bài thi
  useEffect(() => {
    const interval = setInterval(() => {
      const timeLeft = timerRef.current?.getRemainingTime?.();
      if (timeLeft === 0) {
        clearInterval(interval);
        // Show modal hết thời gian
        // Realm save user result
        // navigation.replace('ExamResultScreen', { ... })
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const goToPage = page => {
    if (pagerRef.current && page >= 0 && page < questions.length) {
      pagerRef.current?.setPage(page);
    }
  };

  const handleLeftExam = () => {
    setShowExitLeftModal(true);
  };

  const handleRightExam = () => {
    setShowExitRightModal(true);
  };

  //Hủy bỏ bài thi
  const onCancelLeft = () => {
    setShowExitLeftModal(false);
    navigation.replace('MainTabExamScreen');
  };

  //Tạm dừng bài thi
  const onPendingLeft = () => {
    setShowExitLeftModal(false);
    // Realm save user result
    // -> thay màn hình bằng màn bộ đề thi
    navigation.replace('MainTabExamScreen');
  };

  //Tiếp tục bài thi
  const onResume = () => {
    setShowExitLeftModal(false);
  };

  //Hoàn thành bài thi
  const onSubmitRight = () => {
    setShowExitRightModal(false);
    // -> lưu kết quả bài thi của user
    // -> thay màn hình bằng màn kết quả
    // Realm save user result
    // navigation.replace('ExamResultScreen', { ... })
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.lightGray} />

      {/* Modal khi thoát bên trái */}
      <ConfirmExamLeftModal
        visible={showExitLeftModal}
        onCancel={onCancelLeft}
        onPending={onPendingLeft}
        onResume={onResume}
      />

      {/* Modal khi thoát bên phải */}
      <ConfirmExamRightModal
        visible={showExitRightModal}
        onSubmit={onSubmitRight}
        onResume={onResume}
        unansweredCount={totalQuestions - Object.keys(answers).length}
      />

      {/* Header */}
      <CommonHeader
        onLeftPress={handleLeftExam}
        centerContent={
          <CountdownTimer timerRef={timerRef} durationInMinutes={1} />
        }
        rightText="NỘP BÀI"
        onRightPress={handleRightExam}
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
        onPageSelected={e => setCurrentPage(e.nativeEvent.position)}
        offscreenPageLimit={3}>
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
            <ScrollView
              bounces={false}
              showsVerticalScrollIndicator={false}
              style={{
                borderBottomLeftRadius: 10,
                borderBottomRightRadius: 10,
              }}>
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
                  onPress={() => handleAnswer(q.id, choice)}>
                  <Text>{`${cIdx + 1}. ${choice}`}</Text>
                </TouchableOpacity>
              ))}
              <Text>{'test'}</Text>
              <Text>{'test'}</Text>
              <Text>{'test'}</Text>
              <Text>{'test'}</Text>
              <Text>{'test'}</Text>
              <Text>{'test'}</Text>
              <Text>{'test'}</Text>
              <Text>{'test'}</Text>
              <Text>{'test'}</Text>
              <Text>{'test'}</Text>
              <Text>{'test'}</Text>
              <Text>{'test'}</Text>
              <Text>{'test'}</Text>
              <Text>{'test'}</Text>
              <Text>{'test'}</Text>
              <Text>{'test'}</Text>
              <Text>{'test'}</Text>
              <Text>{'test'}</Text>
              <Text>{'test'}</Text>
              <Text>{'test'}</Text>
            </ScrollView>
          </View>
        ))}
      </PagerView>

      {/* Thanh điều hướng */}
      <View style={styles.navButtons}>
        <TouchableOpacity
          disabled={disabledPrevPage}
          onPress={() => goToPage(currentPage - 1)}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
          style={{opacity: disabledPrevPage ? 0.2 : 1}}>
          <Ionicons
            name={
              disabledPrevPage
                ? 'arrow-back-circle-outline'
                : 'arrow-back-circle'
            }
            size={38}
          />
        </TouchableOpacity>
        <TouchableOpacity
          disabled={disabledNextPage}
          onPress={() => goToPage(currentPage + 1)}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
          style={{opacity: disabledNextPage ? 0.2 : 1}}>
          <Ionicons
            name={
              disabledNextPage
                ? 'arrow-forward-circle-outline'
                : 'arrow-forward-circle'
            }
            size={38}
          />
        </TouchableOpacity>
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
    flexDirection: 'row',
    paddingVertical: 5,
    paddingRight: 5,
    // paddingHorizontal: 10,
    // borderBottomWidth: 1,
    // borderColor: '#ddd',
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
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 40,
  },
});

export default ExamScreen;
