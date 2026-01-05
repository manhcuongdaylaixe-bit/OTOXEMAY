import LogoText from '@assets/Logo_Text_White.svg';
import {COLORS} from '@utils/constants';
import {
  INITIAL_SCORE,
  PASS_SCORE,
  EXAM_PHASE,
  COMMON_ERRORS,
  EXAM_XUAT_PHAT,
  EXAM_TANG_SO,
  EXAM_GIAM_SO,
  EXAM_KET_THUC,
  KHU_VUC_TU_DO_INFO,
  DISQUALIFY_ERROR,
  canFinishExam,
  getPhaseDisplayName,
  getPhaseCode,
} from '@data/duongTruongConfig';
import {playSound, stopSound, clearQueue} from '@utils/soundUtils';
import {trackTeacherGradingCompletion} from '@services/reviewService';
import React, {useState, useEffect, useRef, useCallback} from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
  BackHandler,
  Animated,
  AppState,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

const formatTime = seconds => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

const AdminDuongTruongExam = ({navigation}) => {
  const insets = useSafeAreaInsets();

  const [isStarted, setIsStarted] = useState(false);
  const [totalScore, setTotalScore] = useState(INITIAL_SCORE);
  const [currentPhase, setCurrentPhase] = useState(EXAM_PHASE.NOT_STARTED);
  const [totalTimeElapsed, setTotalTimeElapsed] = useState(0);
  const [examElapsedTime, setExamElapsedTime] = useState(0);
  const [isDisqualified, setIsDisqualified] = useState(false);
  const [disqualifyReason, setDisqualifyReason] = useState('');
  const [errorHistory, setErrorHistory] = useState([]);
  const [showResultScreen, setShowResultScreen] = useState(false);
  const [introSoundPlaying, setIntroSoundPlaying] = useState(true);

  // Track bài Tăng số và Giảm số đã hoàn thành
  const [tangSoCompletedCount, setTangSoCompletedCount] = useState(0);
  const [giamSoCompletedCount, setGiamSoCompletedCount] = useState(0);

  // Track lỗi đã ấn (cho các lỗi không repeatable)
  const [pressedErrors, setPressedErrors] = useState({});

  // Animation
  const blinkAnim = useRef(new Animated.Value(1)).current;

  const timerRef = useRef(null);
  const backgroundTimeRef = useRef(null);
  const appStateRef = useRef(AppState.currentState);

  // Kiểm tra có thể kết thúc bài thi không
  const canFinish = canFinishExam(
    tangSoCompletedCount > 0,
    giamSoCompletedCount > 0,
  );

  // Lấy exam config theo phase hiện tại
  const getCurrentExamConfig = useCallback(() => {
    switch (currentPhase) {
      case EXAM_PHASE.XUAT_PHAT:
        return EXAM_XUAT_PHAT;
      case EXAM_PHASE.TANG_SO:
        return EXAM_TANG_SO;
      case EXAM_PHASE.GIAM_SO:
        return EXAM_GIAM_SO;
      case EXAM_PHASE.KET_THUC:
        return EXAM_KET_THUC;
      default:
        return null;
    }
  }, [currentPhase]);

  const currentExam = getCurrentExamConfig();

  // Animation nhấp nháy
  useEffect(() => {
    blinkAnim.setValue(1);
    const blink = Animated.loop(
      Animated.sequence([
        Animated.timing(blinkAnim, {
          toValue: 0.3,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(blinkAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]),
    );
    blink.start();
    return () => blink.stop();
  }, [blinkAnim, currentPhase]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      stopSound();
    };
  }, []);

  // AppState handling
  useEffect(() => {
    const handleAppStateChange = nextAppState => {
      if (
        appStateRef.current.match(/active/) &&
        nextAppState.match(/inactive|background/)
      ) {
        backgroundTimeRef.current = Date.now();
      } else if (
        appStateRef.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        if (backgroundTimeRef.current && isStarted && !showResultScreen) {
          const elapsedSeconds = Math.floor(
            (Date.now() - backgroundTimeRef.current) / 1000,
          );
          if (elapsedSeconds > 0) {
            setTotalTimeElapsed(prev => prev + elapsedSeconds);
            if (currentPhase === EXAM_PHASE.XUAT_PHAT && !isDisqualified) {
              setExamElapsedTime(prev => prev + elapsedSeconds);
            }
          }
          backgroundTimeRef.current = null;
        }
      }
      appStateRef.current = nextAppState;
    };

    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange,
    );
    return () => subscription?.remove();
  }, [isStarted, showResultScreen, currentPhase, isDisqualified]);

  // Play intro sound
  useEffect(() => {
    setIntroSoundPlaying(true);
    playSound('Intro_Otoxemay.mp3', () => {
      setIntroSoundPlaying(false);
    });
  }, []);

  // Play result sound
  useEffect(() => {
    if (showResultScreen) {
      const passed = totalScore >= PASS_SCORE && !isDisqualified;
      const sound = passed
        ? EXAM_KET_THUC.sound.pass
        : EXAM_KET_THUC.sound.fail;
      playSound(sound);
      // Track teacher grading completion for in-app review
      trackTeacherGradingCompletion();
    }
  }, [showResultScreen, totalScore, isDisqualified]);

  // Timer logic
  useEffect(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    if (!isStarted || showResultScreen || isDisqualified) {
      return;
    }

    timerRef.current = setInterval(() => {
      setTotalTimeElapsed(prev => prev + 1);

      // Timer cho bài Xuất phát
      if (currentPhase === EXAM_PHASE.XUAT_PHAT) {
        setExamElapsedTime(prev => {
          const newTime = prev + 1;
          const duration = EXAM_XUAT_PHAT.duration;

          // Quá 30 giây = đình chỉ
          if (newTime >= duration) {
            handleDisqualify(
              EXAM_XUAT_PHAT.timeoutReason,
              EXAM_XUAT_PHAT.sound.timeout,
            );
          }

          return newTime;
        });
      }
    }, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isStarted, isDisqualified, currentPhase, showResultScreen]);

  // Block back navigation
  useEffect(() => {
    if (!isStarted || showResultScreen) {
      return;
    }

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      () => true,
    );

    navigation?.setOptions?.({
      gestureEnabled: false,
    });

    const unsubscribe = navigation?.addListener?.('beforeRemove', e => {
      if (showResultScreen) {
        return;
      }
      e.preventDefault();
    });

    return () => {
      backHandler.remove();
      unsubscribe?.();
      navigation?.setOptions?.({
        gestureEnabled: true,
      });
    };
  }, [isStarted, showResultScreen, navigation]);

  const startExam = useCallback(() => {
    playSound(EXAM_XUAT_PHAT.sound.start);

    setIsStarted(true);
    setCurrentPhase(EXAM_PHASE.XUAT_PHAT);
    setTotalScore(INITIAL_SCORE);
    setTotalTimeElapsed(0);
    setExamElapsedTime(0);
    setErrorHistory([]);
    setIsDisqualified(false);
    setDisqualifyReason('');
    setShowResultScreen(false);
    setTangSoCompletedCount(0);
    setGiamSoCompletedCount(0);
    setPressedErrors({});
  }, []);

  const handleDisqualify = useCallback(
    (reason, failSound) => {
      if (isDisqualified) {
        return;
      }

      setIsDisqualified(true);
      setDisqualifyReason(reason);
      setTotalScore(0);

      clearQueue();
      stopSound();

      if (failSound) {
        playSound(failSound, () => {
          setShowResultScreen(true);
        });
      } else {
        setShowResultScreen(true);
      }
    },
    [isDisqualified],
  );

  const handleManualDisqualify = useCallback(() => {
    Alert.alert('Xác nhận truất quyền', 'Bạn có chắc muốn truất quyền?', [
      {text: 'Hủy', style: 'cancel'},
      {
        text: 'Truất quyền',
        style: 'destructive',
        onPress: () =>
          handleDisqualify('Giám khảo truất quyền', DISQUALIFY_ERROR.sound),
      },
    ]);
  }, [handleDisqualify]);

  const handleError = useCallback(
    (error, isExamError = false) => {
      if (isDisqualified || !isStarted) {
        return;
      }

      // Check nếu lỗi không repeatable và đã ấn rồi
      if (isExamError && !error.repeatable) {
        const errorKey = `${currentPhase}_${error.id}`;
        if (pressedErrors[errorKey]) {
          return;
        }
        setPressedErrors(prev => ({...prev, [errorKey]: true}));
      }

      const newError = {
        ...error,
        phase: currentPhase,
        timestamp: Date.now(),
      };
      setErrorHistory(prev => [...prev, newError]);

      if (error.disqualify) {
        handleDisqualify(error.name, error.sound);
        return;
      }

      const newScore = totalScore + error.points;
      setTotalScore(newScore);

      if (error.sound) {
        playSound(error.sound, () => {
          if (newScore < 80 && !isDisqualified) {
            setShowResultScreen(true);
          }
        });
      } else if (newScore < 80 && !isDisqualified) {
        setShowResultScreen(true);
      }
    },
    [
      isDisqualified,
      isStarted,
      currentPhase,
      totalScore,
      pressedErrors,
      handleDisqualify,
    ],
  );

  // Hoàn thành bài Xuất phát -> vào Khu vực tự do
  const handleXuatPhatComplete = useCallback(() => {
    if (isDisqualified) {
      return;
    }
    playSound('nhan_bai.wav');
    setCurrentPhase(EXAM_PHASE.KHU_VUC_TU_DO);
    setExamElapsedTime(0);
    setPressedErrors({});
  }, [isDisqualified]);

  // Bắt đầu bài Tăng số
  const handleStartTangSo = useCallback(() => {
    if (isDisqualified) {
      return;
    }
    playSound(EXAM_TANG_SO.sound.start);
    setCurrentPhase(EXAM_PHASE.TANG_SO);
    setPressedErrors({});
  }, [isDisqualified]);

  // Bắt đầu bài Giảm số
  const handleStartGiamSo = useCallback(() => {
    if (isDisqualified) {
      return;
    }
    playSound(EXAM_GIAM_SO.sound.start);
    setCurrentPhase(EXAM_PHASE.GIAM_SO);
    setPressedErrors({});
  }, [isDisqualified]);

  // Hoàn thành bài Tăng số -> về Khu vực tự do
  const handleTangSoComplete = useCallback(() => {
    if (isDisqualified) {
      return;
    }
    playSound('nhan_bai.wav');
    setTangSoCompletedCount(prev => prev + 1);
    setCurrentPhase(EXAM_PHASE.KHU_VUC_TU_DO);
    setPressedErrors({});
  }, [isDisqualified]);

  // Hoàn thành bài Giảm số -> về Khu vực tự do
  const handleGiamSoComplete = useCallback(() => {
    if (isDisqualified) {
      return;
    }
    playSound('nhan_bai.wav');
    setGiamSoCompletedCount(prev => prev + 1);
    setCurrentPhase(EXAM_PHASE.KHU_VUC_TU_DO);
    setPressedErrors({});
  }, [isDisqualified]);

  // Bắt đầu bài Kết thúc
  const handleStartKetThuc = useCallback(() => {
    if (isDisqualified || !canFinish) {
      return;
    }
    playSound(EXAM_KET_THUC.sound.start);
    setCurrentPhase(EXAM_PHASE.KET_THUC);
    setPressedErrors({});
  }, [isDisqualified, canFinish]);

  // Kết thúc bài thi
  const handleEndExam = useCallback(() => {
    // playSound('nhan_bai.wav');
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    setShowResultScreen(true);
  }, []);

  const handleBack = useCallback(() => {
    if (isStarted && !isDisqualified) {
      Alert.alert(
        'Xác nhận',
        'Bạn có chắc muốn thoát? Kết quả sẽ không được lưu.',
        [
          {text: 'Hủy', style: 'cancel'},
          {
            text: 'Thoát',
            style: 'destructive',
            onPress: () => {
              stopSound();
              navigation?.goBack?.();
            },
          },
        ],
      );
    } else {
      navigation?.goBack?.();
    }
  }, [isStarted, isDisqualified, navigation]);

  // Render navigation bar
  const renderNavBar = () => {
    const phases = [
      {code: 'XP', phase: EXAM_PHASE.XUAT_PHAT},
      {code: 'TS', phase: EXAM_PHASE.TANG_SO, count: tangSoCompletedCount},
      {code: 'GS', phase: EXAM_PHASE.GIAM_SO, count: giamSoCompletedCount},
      {code: 'KT', phase: EXAM_PHASE.KET_THUC},
    ];

    return (
      <View style={styles.examNavWrapper}>
        <View style={styles.examNavContainer}>
          {phases.map((item, idx) => {
            const isCurrent = currentPhase === item.phase;
            const isCompleted =
              item.phase === EXAM_PHASE.XUAT_PHAT
                ? currentPhase !== EXAM_PHASE.XUAT_PHAT &&
                  currentPhase !== EXAM_PHASE.NOT_STARTED
                : item.phase === EXAM_PHASE.TANG_SO
                  ? tangSoCompletedCount > 0
                  : item.phase === EXAM_PHASE.GIAM_SO
                    ? giamSoCompletedCount > 0
                    : currentPhase === EXAM_PHASE.FINISHED;

            return (
              <View key={idx} style={styles.examNavItem}>
                <Text
                  style={[
                    styles.examNavText,
                    isCurrent && styles.examNavTextCurrent,
                  ]}>
                  {item.code}
                  {item.count > 0 ? ` (${item.count})` : ''}
                </Text>
                <Animated.View
                  style={[
                    styles.radioOuter,
                    isCurrent && {opacity: blinkAnim},
                  ]}>
                  {isCurrent ? (
                    <View style={styles.radioInnerCurrent} />
                  ) : isCompleted ? (
                    <View style={styles.radioInnerCompleted} />
                  ) : (
                    <View style={styles.radioInnerEmpty} />
                  )}
                </Animated.View>
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  // Render common errors - chia thành 2 hàng, mỗi hàng 3 lỗi
  const renderCommonErrors = () => {
    const row1 = COMMON_ERRORS.slice(0, 3);
    const row2 = COMMON_ERRORS.slice(3, 6);
    
    const renderErrorButton = (error) => {
      const isButtonDisabled = isDisqualified;
      return (
        <TouchableOpacity
          key={error.id}
          style={[
            styles.commonErrorButton,
            isButtonDisabled && styles.commonErrorButtonDisabled,
          ]}
          onPress={() => handleError(error, false)}
          disabled={isButtonDisabled}>
          <Text
            style={[
              styles.commonErrorButtonText,
              isButtonDisabled && styles.buttonTextDisabled,
            ]}>
            {error.name}
          </Text>
        </TouchableOpacity>
      );
    };
    
    return (
      <View style={styles.commonErrorsContainer}>
        <View style={styles.commonErrorsRow}>
          {row1.map(renderErrorButton)}
        </View>
        <View style={styles.commonErrorsRow}>
          {row2.map(renderErrorButton)}
        </View>
      </View>
    );
  };

  // Render bottom buttons
  const renderBottomButtons = (onComplete, completeText = 'Kết thúc bài') => (
    <View style={styles.bottomMainButtons}>
      <TouchableOpacity
        style={[styles.buttonDisqualify, isDisqualified && styles.buttonDisabled]}
        onPress={handleManualDisqualify}
        disabled={isDisqualified}>
        <Text
          style={[
            styles.buttonDisqualifyText,
            isDisqualified && styles.buttonTextDisabled,
          ]}>
          Truất quyền
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.buttonPass, isDisqualified && styles.buttonDisabled]}
        onPress={onComplete}
        disabled={isDisqualified}>
        <Text
          style={[
            styles.buttonPassText,
            isDisqualified && styles.buttonTextDisabled,
          ]}>
          {completeText}
        </Text>
      </TouchableOpacity>
    </View>
  );

  // Màn hình chưa bắt đầu
  if (!isStarted) {
    return (
      <View style={styles.container}>
        <View style={styles.headerContainer}>
          <View style={[styles.headerContent, {marginTop: insets.top}]}>
            <LogoText height={24} />
          </View>
        </View>

        <View style={styles.startContainer}>
          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>Chấm điểm Đường Trường</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Số bài thi:</Text>
              <Text style={styles.infoValue}>4</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Điểm đạt:</Text>
              <Text style={styles.infoValue}>{PASS_SCORE}/100</Text>
            </View>
          </View>

          <TouchableOpacity
            style={[
              styles.startButton,
              introSoundPlaying && styles.startButtonDisabled,
            ]}
            onPress={startExam}
            disabled={introSoundPlaying}>
            <Text
              style={[
                styles.startButtonText,
                introSoundPlaying && styles.startButtonTextDisabled,
              ]}>
              VÀO THI
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Text style={styles.backButtonText}>Quay lại</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Màn hình kết quả
  if (showResultScreen) {
    const passed = totalScore >= PASS_SCORE && !isDisqualified;

    return (
      <View style={styles.container}>
        <View style={styles.headerContainer}>
          <View style={[styles.headerContent, {marginTop: insets.top}]}>
            <LogoText height={24} />
          </View>
        </View>

        <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.scrollContentContainer} bounces={false}>
          <View style={styles.resultContent}>
            <View
              style={[
                styles.resultHeaderCard,
                passed && styles.resultHeaderCardPass,
              ]}>
              <Text style={[styles.resultTitle, passed && styles.resultTitlePass]}>
                {passed ? '🎉 ĐẠT' : '❌ TRƯỢT'}
              </Text>
              {!passed && disqualifyReason ? (
                <Text style={styles.resultReason}>{disqualifyReason}</Text>
              ) : null}
            </View>

            <View style={styles.resultStatsRow}>
              <View style={styles.resultStatBox}>
                <Text style={styles.resultStatLabel}>Tổng điểm</Text>
                <Text
                  style={
                    passed
                      ? styles.resultStatValuePass
                      : styles.resultStatValueFail
                  }>
                  {totalScore}/100
                </Text>
              </View>
              <View style={styles.resultStatBox}>
                <Text style={styles.resultStatLabel}>Thời gian</Text>
                <Text style={styles.resultStatValue}>
                  {formatTime(totalTimeElapsed)}
                </Text>
              </View>
            </View>

            <View style={styles.resultStatsRow}>
              <View style={styles.resultStatBox}>
                <Text style={styles.resultStatLabel}>Tăng số</Text>
                <Text style={styles.resultStatValue}>
                  {tangSoCompletedCount} lần
                </Text>
              </View>
              <View style={styles.resultStatBox}>
                <Text style={styles.resultStatLabel}>Giảm số</Text>
                <Text style={styles.resultStatValue}>
                  {giamSoCompletedCount} lần
                </Text>
              </View>
            </View>

            <View style={styles.resultErrorsCard}>
              <Text style={styles.resultErrorsTitle}>
                Các lỗi mắc phải ({errorHistory.length})
              </Text>

              {errorHistory.map((err, idx) => (
                <View key={`${err.id}-${idx}`} style={styles.resultErrorItem}>
                  <View style={styles.resultErrorInfo}>
                    <Text style={styles.resultErrorExam}>
                      {getPhaseDisplayName(err.phase)}
                    </Text>
                    <Text style={styles.resultErrorName}>{err.name}</Text>
                  </View>
                  <Text style={styles.resultErrorPoints}>
                    {err.disqualify ? 'Truất' : err.points}
                  </Text>
                </View>
              ))}

              {errorHistory.length === 0 && (
                <Text style={styles.resultNoErrors}>Không có lỗi ghi nhận</Text>
              )}
            </View>
          </View>
        </ScrollView>

        <View
          style={[
            styles.resultButtonsContainer,
            {paddingBottom: insets.bottom + 10},
          ]}>
          <TouchableOpacity style={styles.resultRetryButton} onPress={startExam}>
            <Text style={styles.resultRetryButtonText}>Thi lại</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.resultExitButton}
            onPress={() => navigation?.goBack?.()}>
            <Text style={styles.resultExitButtonText}>Thoát</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Màn hình Bài Xuất phát
  if (currentPhase === EXAM_PHASE.XUAT_PHAT) {
    const duration = EXAM_XUAT_PHAT.duration;
    const isWarning = examElapsedTime >= (duration - 10) && examElapsedTime < duration;
    const isOvertime = examElapsedTime >= duration;

    return (
      <View style={styles.container}>
        <View style={styles.headerContainer}>
          <View style={[styles.headerContent, {marginTop: insets.top}]}>
            <LogoText height={24} />
          </View>
        </View>

        <View style={styles.fixedStatsContainer}>
          <View style={styles.statsContainerTop}>
            <View style={styles.statBoxTopSmall}>
              <Text style={styles.statLabel}>Tổng điểm:</Text>
              <Text
                style={[
                  styles.statValue,
                  totalScore < PASS_SCORE && styles.statValueFail,
                ]}>
                {totalScore}
              </Text>
            </View>
            <View style={styles.statBoxTop}>
              <Text style={styles.statLabel}>Tổng thời gian</Text>
              <Text style={styles.statValueTime}>
                {formatTime(totalTimeElapsed)}
              </Text>
            </View>
            <View style={styles.statBoxTop}>
              <Text style={styles.statLabel}>Thời gian bài</Text>
              <Text
                style={[
                  styles.statValueTime,
                  isWarning && styles.statValueWarning,
                  isOvertime && styles.statValueFail,
                ]}>
                {formatTime(examElapsedTime)}
              </Text>
            </View>
          </View>
        </View>

        {renderNavBar()}

        <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.scrollContentContainer} bounces={false}>
          <SafeAreaView>
            <View style={styles.content}>
              <View style={styles.examHeaderRow}>
                <Text style={styles.examName}>{EXAM_XUAT_PHAT.name}</Text>
              </View>

              <View style={styles.errorCard}>
                <View style={styles.errorHeader}>
                  <Text style={styles.errorTitle}>Lỗi bài thi</Text>
                </View>
                <View style={styles.errorItemsContainer}>
                  {EXAM_XUAT_PHAT.errors.map(error => {
                    const errorKey = `${currentPhase}_${error.id}`;
                    const isPressed = pressedErrors[errorKey];
                    const disabledByPressed = isPressed && !error.repeatable;
                    const isButtonDisabled = isDisqualified || disabledByPressed;

                    return (
                      <TouchableOpacity
                        key={error.id}
                        style={[
                          styles.errorItem,
                          error.disqualify && styles.errorItemDisqualify,
                          isButtonDisabled && styles.errorItemDisabled,
                        ]}
                        onPress={() => handleError(error, true)}
                        disabled={isButtonDisabled}>
                        <Text
                          style={[
                            styles.errorItemTitle,
                            error.disqualify && {paddingRight: 45},
                            isButtonDisabled && styles.errorTextDisabled,
                          ]}>
                          {error.name}
                        </Text>
                        <View style={styles.errorScoreContainer}>
                          <Text
                            style={[
                              styles.errorScoreText,
                              error.disqualify && styles.errorScoreDisqualify,
                              isButtonDisabled && styles.errorTextDisabled,
                            ]}>
                            {error.disqualify ? 'Truất' : error.points}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            </View>
          </SafeAreaView>
        </ScrollView>

        <View
          style={[
            styles.bottomButtonsContainer,
            {paddingBottom: insets.bottom + 10},
          ]}>
          {renderCommonErrors()}
          <View style={styles.bottomMainButtons}>
            <TouchableOpacity
              style={[styles.buttonDisqualify, isDisqualified && styles.buttonDisabled]}
              onPress={handleManualDisqualify}
              disabled={isDisqualified}>
              <Text
                style={[
                  styles.buttonDisqualifyText,
                  isDisqualified && styles.buttonTextDisabled,
                ]}>
                Truất quyền
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.buttonPass, isDisqualified && styles.buttonDisabled]}
              onPress={handleXuatPhatComplete}
              disabled={isDisqualified}>
              <Text
                style={[
                  styles.buttonPassText,
                  isDisqualified && styles.buttonTextDisabled,
                ]}>
                Hoàn thành bài
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  // Màn hình Khu vực tự do
  if (currentPhase === EXAM_PHASE.KHU_VUC_TU_DO) {
    return (
      <View style={styles.container}>
        <View style={styles.headerContainer}>
          <View style={[styles.headerContent, {marginTop: insets.top}]}>
            <LogoText height={24} />
          </View>
        </View>

        <View style={styles.fixedStatsContainer}>
          <View style={styles.statsContainerTop}>
            <View style={styles.statBoxTop}>
              <Text style={styles.statLabel}>Tổng điểm:</Text>
              <Text
                style={[
                  styles.statValue,
                  totalScore < PASS_SCORE && styles.statValueFail,
                ]}>
                {totalScore}
              </Text>
            </View>
            <View style={styles.statBoxTop}>
              <Text style={styles.statLabel}>Tổng thời gian</Text>
              <Text style={styles.statValueTime}>
                {formatTime(totalTimeElapsed)}
              </Text>
            </View>
          </View>
        </View>

        {renderNavBar()}

        <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.scrollContentContainer} bounces={false}>
          <SafeAreaView>
            <View style={styles.content}>
              <View style={styles.freeZoneCard}>
                <Text style={styles.freeZoneTitle}>
                  {KHU_VUC_TU_DO_INFO.title}
                </Text>
                <Text style={styles.freeZoneDescription}>
                  {KHU_VUC_TU_DO_INFO.description}
                </Text>
              </View>

              <View style={styles.examButtonsContainer}>
                <TouchableOpacity
                  style={[
                    styles.examSelectButton,
                    isDisqualified && styles.buttonDisabled,
                  ]}
                  onPress={handleStartTangSo}
                  disabled={isDisqualified}>
                  <Text style={styles.examSelectButtonText}>
                    {EXAM_TANG_SO.name}
                  </Text>
                  {tangSoCompletedCount > 0 && (
                    <Text style={styles.examSelectButtonCount}>
                      Đã hoàn thành: {tangSoCompletedCount} lần
                    </Text>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.examSelectButton,
                    isDisqualified && styles.buttonDisabled,
                  ]}
                  onPress={handleStartGiamSo}
                  disabled={isDisqualified}>
                  <Text style={styles.examSelectButtonText}>
                    {EXAM_GIAM_SO.name}
                  </Text>
                  {giamSoCompletedCount > 0 && (
                    <Text style={styles.examSelectButtonCount}>
                      Đã hoàn thành: {giamSoCompletedCount} lần
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </SafeAreaView>
        </ScrollView>

        <View
          style={[
            styles.bottomButtonsContainer,
            {paddingBottom: insets.bottom + 10},
          ]}>
          {renderCommonErrors()}

          <View style={styles.bottomMainButtons}>
            <TouchableOpacity
              style={[
                styles.buttonDisqualify,
                isDisqualified && styles.buttonDisabled,
              ]}
              onPress={handleManualDisqualify}
              disabled={isDisqualified}>
              <Text
                style={[
                  styles.buttonDisqualifyText,
                  isDisqualified && styles.buttonTextDisabled,
                ]}>
                Truất quyền
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.buttonPass,
                (!canFinish || isDisqualified) && styles.buttonDisabled,
              ]}
              onPress={handleStartKetThuc}
              disabled={!canFinish || isDisqualified}>
              <Text
                style={[
                  styles.buttonPassText,
                  (!canFinish || isDisqualified) && styles.buttonTextDisabled,
                ]}>
                Bài thi kết thúc
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  // Màn hình Tăng số
  if (currentPhase === EXAM_PHASE.TANG_SO) {
    return (
      <View style={styles.container}>
        <View style={styles.headerContainer}>
          <View style={[styles.headerContent, {marginTop: insets.top}]}>
            <LogoText height={24} />
          </View>
        </View>

        <View style={styles.fixedStatsContainer}>
          <View style={styles.statsContainerTop}>
            <View style={styles.statBoxTop}>
              <Text style={styles.statLabel}>Tổng điểm:</Text>
              <Text
                style={[
                  styles.statValue,
                  totalScore < PASS_SCORE && styles.statValueFail,
                ]}>
                {totalScore}
              </Text>
            </View>
            <View style={styles.statBoxTop}>
              <Text style={styles.statLabel}>Tổng thời gian</Text>
              <Text style={styles.statValueTime}>
                {formatTime(totalTimeElapsed)}
              </Text>
            </View>
          </View>
        </View>

        {renderNavBar()}

        <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.scrollContentContainer} bounces={false}>
          <SafeAreaView>
            <View style={styles.content}>
              <View style={styles.examHeaderRow}>
                <Text style={styles.examName}>{EXAM_TANG_SO.name}</Text>
              </View>

              <View style={styles.errorCard}>
                <View style={styles.errorHeader}>
                  <Text style={styles.errorTitle}>Lỗi bài thi</Text>
                </View>
                <View style={styles.errorItemsContainer}>
                  {EXAM_TANG_SO.errors.map(error => {
                    const errorKey = `${currentPhase}_${error.id}`;
                    const isPressed = pressedErrors[errorKey];
                    const disabledByPressed = isPressed && !error.repeatable;
                    const isButtonDisabled = isDisqualified || disabledByPressed;

                    return (
                      <TouchableOpacity
                        key={error.id}
                        style={[
                          styles.errorItem,
                          error.disqualify && styles.errorItemDisqualify,
                          isButtonDisabled && styles.errorItemDisabled,
                        ]}
                        onPress={() => handleError(error, true)}
                        disabled={isButtonDisabled}>
                        <Text
                          style={[
                            styles.errorItemTitle,
                            error.disqualify && {paddingRight: 45},
                            isButtonDisabled && styles.errorTextDisabled,
                          ]}>
                          {error.name}
                        </Text>
                        <View style={styles.errorScoreContainer}>
                          <Text
                            style={[
                              styles.errorScoreText,
                              error.disqualify && styles.errorScoreDisqualify,
                              isButtonDisabled && styles.errorTextDisabled,
                            ]}>
                            {error.disqualify ? 'Truất' : error.points}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            </View>
          </SafeAreaView>
        </ScrollView>

        <View
          style={[
            styles.bottomButtonsContainer,
            {paddingBottom: insets.bottom + 10},
          ]}>
          {renderCommonErrors()}
          {renderBottomButtons(handleTangSoComplete, 'Hoàn thành bài')}
        </View>
      </View>
    );
  }

  // Màn hình Giảm số
  if (currentPhase === EXAM_PHASE.GIAM_SO) {
    return (
      <View style={styles.container}>
        <View style={styles.headerContainer}>
          <View style={[styles.headerContent, {marginTop: insets.top}]}>
            <LogoText height={24} />
          </View>
        </View>

        <View style={styles.fixedStatsContainer}>
          <View style={styles.statsContainerTop}>
            <View style={styles.statBoxTop}>
              <Text style={styles.statLabel}>Tổng điểm:</Text>
              <Text
                style={[
                  styles.statValue,
                  totalScore < PASS_SCORE && styles.statValueFail,
                ]}>
                {totalScore}
              </Text>
            </View>
            <View style={styles.statBoxTop}>
              <Text style={styles.statLabel}>Tổng thời gian</Text>
              <Text style={styles.statValueTime}>
                {formatTime(totalTimeElapsed)}
              </Text>
            </View>
          </View>
        </View>

        {renderNavBar()}

        <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.scrollContentContainer} bounces={false}>
          <SafeAreaView>
            <View style={styles.content}>
              <View style={styles.examHeaderRow}>
                <Text style={styles.examName}>{EXAM_GIAM_SO.name}</Text>
              </View>

              <View style={styles.errorCard}>
                <View style={styles.errorHeader}>
                  <Text style={styles.errorTitle}>Lỗi bài thi</Text>
                </View>
                <View style={styles.errorItemsContainer}>
                  {EXAM_GIAM_SO.errors.map(error => {
                    const errorKey = `${currentPhase}_${error.id}`;
                    const isPressed = pressedErrors[errorKey];
                    const disabledByPressed = isPressed && !error.repeatable;
                    const isButtonDisabled = isDisqualified || disabledByPressed;

                    return (
                      <TouchableOpacity
                        key={error.id}
                        style={[
                          styles.errorItem,
                          error.disqualify && styles.errorItemDisqualify,
                          isButtonDisabled && styles.errorItemDisabled,
                        ]}
                        onPress={() => handleError(error, true)}
                        disabled={isButtonDisabled}>
                        <Text
                          style={[
                            styles.errorItemTitle,
                            error.disqualify && {paddingRight: 45},
                            isButtonDisabled && styles.errorTextDisabled,
                          ]}>
                          {error.name}
                        </Text>
                        <View style={styles.errorScoreContainer}>
                          <Text
                            style={[
                              styles.errorScoreText,
                              error.disqualify && styles.errorScoreDisqualify,
                              isButtonDisabled && styles.errorTextDisabled,
                            ]}>
                            {error.disqualify ? 'Truất' : error.points}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            </View>
          </SafeAreaView>
        </ScrollView>

        <View
          style={[
            styles.bottomButtonsContainer,
            {paddingBottom: insets.bottom + 10},
          ]}>
          {renderCommonErrors()}
          {renderBottomButtons(handleGiamSoComplete, 'Hoàn thành bài')}
        </View>
      </View>
    );
  }

  // Màn hình Kết thúc
  if (currentPhase === EXAM_PHASE.KET_THUC) {
    return (
      <View style={styles.container}>
        <View style={styles.headerContainer}>
          <View style={[styles.headerContent, {marginTop: insets.top}]}>
            <LogoText height={24} />
          </View>
        </View>

        <View style={styles.fixedStatsContainer}>
          <View style={styles.statsContainerTop}>
            <View style={styles.statBoxTop}>
              <Text style={styles.statLabel}>Tổng điểm:</Text>
              <Text
                style={[
                  styles.statValue,
                  totalScore < PASS_SCORE && styles.statValueFail,
                ]}>
                {totalScore}
              </Text>
            </View>
            <View style={styles.statBoxTop}>
              <Text style={styles.statLabel}>Tổng thời gian</Text>
              <Text style={styles.statValueTime}>
                {formatTime(totalTimeElapsed)}
              </Text>
            </View>
          </View>
        </View>

        {renderNavBar()}

        <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.scrollContentContainer} bounces={false}>
          <SafeAreaView>
            <View style={styles.content}>
              <View style={styles.examHeaderRow}>
                <Text style={styles.examName}>{EXAM_KET_THUC.name}</Text>
              </View>

              <View style={styles.errorCard}>
                <View style={styles.errorHeader}>
                  <Text style={styles.errorTitle}>Lỗi bài thi</Text>
                </View>
                <View style={styles.errorItemsContainer}>
                  {EXAM_KET_THUC.errors.map(error => {
                    const errorKey = `${currentPhase}_${error.id}`;
                    const isPressed = pressedErrors[errorKey];
                    const disabledByPressed = isPressed && !error.repeatable;
                    const isButtonDisabled = isDisqualified || disabledByPressed;

                    return (
                      <TouchableOpacity
                        key={error.id}
                        style={[
                          styles.errorItem,
                          error.disqualify && styles.errorItemDisqualify,
                          isButtonDisabled && styles.errorItemDisabled,
                        ]}
                        onPress={() => handleError(error, true)}
                        disabled={isButtonDisabled}>
                        <Text
                          style={[
                            styles.errorItemTitle,
                            error.disqualify && {paddingRight: 45},
                            isButtonDisabled && styles.errorTextDisabled,
                          ]}>
                          {error.name}
                        </Text>
                        <View style={styles.errorScoreContainer}>
                          <Text
                            style={[
                              styles.errorScoreText,
                              error.disqualify && styles.errorScoreDisqualify,
                              isButtonDisabled && styles.errorTextDisabled,
                            ]}>
                            {error.disqualify ? 'Truất' : error.points}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            </View>
          </SafeAreaView>
        </ScrollView>

        <View
          style={[
            styles.bottomButtonsContainer,
            {paddingBottom: insets.bottom + 10},
          ]}>
          {renderCommonErrors()}
          {renderBottomButtons(handleEndExam, 'Hoàn thành bài')}
        </View>
      </View>
    );
  }

  return null;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  headerContainer: {
    backgroundColor: COLORS.mainTabExamRed,
    borderBottomLeftRadius: 40,
    paddingVertical: 10,
    paddingBottom: 15,
  },
  headerContent: {
    paddingHorizontal: 25,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContentContainer: {
    flexGrow: 1,
    paddingBottom: 10,
  },
  content: {
    paddingHorizontal: 15,
    paddingBottom: 20,
  },
  startContainer: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  infoCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  infoLabel: {
    fontSize: 15,
    color: '#666',
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  startButton: {
    backgroundColor: COLORS.mainTabExamRed,
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  startButtonDisabled: {
    backgroundColor: '#9ca3af',
    opacity: 0.7,
  },
  startButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  startButtonTextDisabled: {
    color: '#e5e7eb',
  },
  backButton: {
    backgroundColor: '#f3f4f6',
    paddingVertical: 14,
    borderRadius: 12,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    textAlign: 'center',
  },
  fixedStatsContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 5,
    backgroundColor: '#fff',
  },
  statsContainerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 15,
    gap: 10,
  },
  statBoxTop: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    flex: 1,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statBoxTopSmall: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    flex: 0.75,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#666',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#28a745',
  },
  statValueFail: {
    color: COLORS.mainTabExamRed,
  },
  statValueWarning: {
    color: '#f59e0b',
  },
  statValueTime: {
    fontSize: 26,
    fontWeight: '700',
    color: '#333',
    fontFamily: 'monospace',
  },
  examNavWrapper: {
    paddingVertical: 10,
    backgroundColor: '#fff',
    marginBottom: 5,
  },
  examNavContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 15,
    gap: 20,
  },
  examNavItem: {
    alignItems: 'center',
    minWidth: 40,
  },
  examNavText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9ca3af',
    marginBottom: 5,
    textAlign: 'center',
  },
  examNavTextCurrent: {
    color: '#3b82f6',
    fontWeight: '700',
  },
  radioOuter: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: '#d1d5db',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInnerEmpty: {
    width: 0,
    height: 0,
  },
  radioInnerCurrent: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#ef4444',
  },
  radioInnerCompleted: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#ef4444',
  },
  examHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  examName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  errorCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 15,
    padding: 15,
    width: '100%',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  errorHeader: {
    marginBottom: 12,
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  errorItemsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  errorItem: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 12,
    width: '48%',
    marginBottom: 10,
    position: 'relative',
    minHeight: 55,
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.08,
    shadowRadius: 1.5,
    elevation: 1,
  },
  errorItemDisqualify: {
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: COLORS.mainTabExamRed,
  },
  errorItemDisabled: {
    opacity: 0.4,
    backgroundColor: '#f0f0f0',
  },
  errorItemTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    paddingRight: 30,
  },
  errorScoreContainer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 8,
    justifyContent: 'center',
  },
  errorScoreText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.mainTabExamRed,
  },
  errorScoreDisqualify: {
    fontSize: 11,
  },
  errorTextDisabled: {
    color: '#999',
  },
  freeZoneCard: {
    backgroundColor: '#f0f9ff',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#bae6fd',
  },
  freeZoneTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0369a1',
    marginBottom: 8,
  },
  freeZoneDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  freeZoneInstruction: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
  examButtonsContainer: {
    gap: 12,
  },
  examSelectButton: {
    backgroundColor: '#3b82f6',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  examSelectButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  examSelectButtonCount: {
    fontSize: 12,
    color: '#bfdbfe',
    marginTop: 4,
  },
  bottomButtonsContainer: {
    paddingHorizontal: 15,
    paddingTop: 10,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  commonErrorsContainer: {
    marginBottom: 10,
  },
  commonErrorsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  commonErrorButton: {
    flex: 1,
    backgroundColor: '#fef3c7',
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#f59e0b',
    alignItems: 'center',
    justifyContent: 'center',
  },
  commonErrorButtonDisabled: {
    backgroundColor: '#e5e7eb',
    borderColor: '#d1d5db',
    opacity: 0.6,
  },
  commonErrorButtonText: {
    color: '#92400e',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  buttonTextDisabled: {
    // color: '#9ca3af',
  },
  bottomMainButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  buttonDisqualify: {
    flex: 1,
    backgroundColor: '#fee2e2',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonDisqualifyText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.mainTabExamRed,
  },
  buttonPass: {
    flex: 1,
    backgroundColor: COLORS.mainTabExamRed,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonPassText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  buttonDisabled: {
    backgroundColor: '#9ca3af',
    opacity: 0.7,
  },
  resultContent: {
    padding: 20,
  },
  resultHeaderCard: {
    backgroundColor: '#fef2f2',
    borderRadius: 15,
    padding: 25,
    marginBottom: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.mainTabExamRed,
  },
  resultHeaderCardPass: {
    backgroundColor: '#f0fdf4',
    borderColor: '#10b981',
  },
  resultTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.mainTabExamRed,
  },
  resultTitlePass: {
    color: '#10b981',
  },
  resultReason: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  resultStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    gap: 10,
  },
  resultStatBox: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  resultStatLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
  },
  resultStatValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  resultStatValuePass: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#10b981',
  },
  resultStatValueFail: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.mainTabExamRed,
  },
  resultErrorsCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  resultErrorsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  resultErrorItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#fef2f2',
    borderRadius: 8,
    marginBottom: 8,
  },
  resultErrorInfo: {
    flex: 1,
  },
  resultErrorExam: {
    fontSize: 12,
    color: '#3b82f6',
    fontWeight: '600',
    marginBottom: 2,
  },
  resultErrorName: {
    fontSize: 13,
    color: '#333',
  },
  resultErrorPoints: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.mainTabExamRed,
  },
  resultNoErrors: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    padding: 20,
  },
  resultButtonsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 10,
    paddingTop: 10,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  resultRetryButton: {
    flex: 1,
    backgroundColor: COLORS.mainTabExamRed,
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
  },
  resultRetryButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  resultExitButton: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
  },
  resultExitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
});

export default AdminDuongTruongExam;
