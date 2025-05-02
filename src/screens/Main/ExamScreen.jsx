import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {BackHandler, StatusBar, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';
import {COLORS} from '../../utils/constants';
import {
  ScrollView,
  TouchableOpacity,
  Button,
  Image,
  TouchableWithoutFeedback,
} from 'react-native';
import PagerView from 'react-native-pager-view';
import Ionicons from 'react-native-vector-icons/Ionicons';
import CommonHeader from '@components/CommonHeader';
import ConfirmExamRightModal from '@components/ConfirmExamRightModal';
import CountdownTimer from '@components/CountdownTimer';
import {TYPE_FINISH_EXAM} from '@data/Exam';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import ConfirmExamLeftModal from '@components/ConfirmExamLeftModal';
// import LinearGradient from 'react-native-linear-gradient';

const questions = Array.from({length: 30}, (_, index) => {
  const id = `q${index + 1}`;
  const hasImage = index % 3 === 0; // Cứ 3 câu có 1 hình
  const mustPass = index % 5 === 0; // Cứ 5 câu là bắt buộc
  const bookMark = index % 3 === 0;
  return {
    id,
    question: `Theo tín hiệu đèn, xe nào được quyền đi là đúng quy tắc giao thông?`,
    ...(hasImage && {
      image: 'https://your-image-url.jpg',
    }),
    choices: ['Xe khách, mô tô.', 'Xe con, xe tải.', 'Xe tải, mô tô.'],
    ...(mustPass && {mustPass: true}),
    ...(bookMark && {bookMark: true}),
  };
});

//TODO: Có 2 cách thoát bài thi:
//1: Khi hết thời gian -> Show thông báo hết thời gian -> HIển thị màn hình kết quả
//2: Khi chưa hết thời gian
// -> Nếu đã làm hết -> HIển thị màn hình kết quả
// -> Nếu chưa làm hết -> Hiển thị màn hình xác nhận còn ... câu chưa thực hiện -> HIển thị màn hình kết quả

const ExamScreen = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const pagerRef = useRef(null);
  const [currentPage, setCurrentPage] = useState(0);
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
      pagerRef.current?.setPage(page);
    }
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
      screen: 'exam',
    });
  };

  //Tạm dừng bài thi
  const onPendingLeft = () => {
    setShowExitLeftModal(false);
    // Realm save user result
    // -> thay màn hình bằng màn bộ đề thi
    navigation.replace('Main', {
      screen: 'exam',
    });
  };

  //Tiếp tục bài thi
  const onResume = () => {
    setShowExitLeftModal(false);
    setShowExitRightModal(false);
  };

  //Hoàn thành bài thi
  const onSubmitRight = () => {
    setShowExitRightModal(false);
    // -> lưu kết quả bài thi của user
    // -> thay màn hình bằng màn kết quả
    // Realm save user result
    navigation.replace('Main', {
      screen: 'exam',
    });
  };

  const handleTimeUp = () => {
    console.log('⏰ Hết giờ!');
    // navigation.replace('Main', {
    //   screen: 'exam',
    // });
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
          <CountdownTimer durationInMinutes={0.5} onTimeUp={handleTimeUp} />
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
            onPress={() => goToPage(idx)}
            hitSlop={{top: 3, bottom: 3, left: 3, right: 3}}>
            {questions[idx].mustPass && (
              <View style={styles.mussPassDot}></View>
            )}
            <Text
              style={[
                {fontSize: 10},
                (currentPage === idx || answers[questions[idx].id]) && {
                  color: '#fff',
                },
              ]}>
              {idx + 1}
            </Text>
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
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                paddingVertical: 5,
              }}>
              <Text style={styles.questionText}>
                Câu {idx + 1}/{questions.length}{' '}
                {q?.mustPass && (
                  <Ionicons name="flash-outline" size={13} color="#d4a700" />
                )}
              </Text>
              <TouchableOpacity
                onPress={() => {}}
                hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                <Ionicons
                  name={q.bookMark ? 'flag' : 'flag-outline'}
                  size={18}
                  color={q.bookMark ? 'red' : 'black'}
                />
              </TouchableOpacity>
            </View>

            <ScrollView
              bounces={false}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{paddingBottom: insets.bottom + 10}}>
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
                  onPress={() => handleAnswer(q.id, choice)}>
                  <Text style={styles.textChoice}>{`${
                    cIdx + 1
                  }. ${choice}`}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        ))}
      </PagerView>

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
            // color="red"
          />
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
            // color="red"
          />
        </TouchableWithoutFeedback>
      </View>
      {/* <LinearGradient
        colors={['rgba(255, 255, 255, 0.99)', 'white']}
        style={{
          position: 'absolute',
          bottom: 80,
          left: 0,
          right: 0,
          height: 30,
        }}
        pointerEvents="none"
      /> */}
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
    flexWrap: 'wrap',
    paddingVertical: 5,
    paddingHorizontal: 10,
    maxWidth: '100%',
    rowGap: 4,
    columnGap: 5.8,
  },
  qNum: {
    position: 'relative',
    width: 20,
    height: 20,
    borderRadius: 5,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: '#aaa',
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
    backgroundColor: 'red',
  },
  qNumAnswered: {
    backgroundColor: '#3399ff',
  },

  pager: {flex: 1},

  page: {paddingHorizontal: 10, paddingTop: 5},
  questionText: {fontSize: 14, color: 'grey'},
  questionContent: {fontSize: 16, fontWeight: 'bold', marginBottom: 5},
  choice: {
    paddingVertical: 15,
    paddingHorizontal: 2,
  },
  choiceSelected: {
    backgroundColor: '#cce5ff',
    // borderWidth: 0.2,
    // borderColor: 'green',
    borderRadius: 5,
  },
  textChoice: {
    // marginLeft: 5,
  },

  navButtons: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 40,
    backgroundColor: '#fff',
  },
});

export default ExamScreen;
