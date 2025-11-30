import LogoText from '@assets/Logo_Text_White.svg';
import {COLORS} from '@utils/constants';
import {
  SA_HINH_EXAMS_B,
  COMMON_ERRORS,
  TIMER_TYPE,
  INITIAL_SCORE,
  DANGER_SITUATION,
  getExamsByLicense,
  getTotalTimeByLicense,
  getDisqualifyScoreByMode,
  getPassScoreByMode,
} from '@data/saHinhConfig';
import {playSound, stopSound, clearQueue} from '@utils/soundUtils';
import {
  getSaHinhLicense,
  getSaHinhMode,
  getSaHinhExamOrder,
} from '@storage/index';
import React, {useState, useEffect, useRef, useCallback} from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

const AdminSaHinhExam = ({navigation}) => {
  const insets = useSafeAreaInsets();
  
  // Load settings from storage
  const storedLicense = getSaHinhLicense() || 'B';
  const storedMode = getSaHinhMode() || 'exam';
  const storedExamOrder = getSaHinhExamOrder();
  
  const currentLicense = storedLicense.toLowerCase();
  const currentMode = storedMode;
  const customExamOrder = storedExamOrder;
  const disqualifyScore = getDisqualifyScoreByMode(currentMode);
  const passScore = getPassScoreByMode(currentMode);
  
  const exams = customExamOrder && customExamOrder.length > 0 
    ? customExamOrder.map(orderItem => {
        const originalExam = SA_HINH_EXAMS_B.find(e => e.id === orderItem.id);
        return originalExam;
      }).filter(Boolean)
    : getExamsByLicense(currentLicense);
  const totalTimeLimit = getTotalTimeByLicense(currentLicense);

  const [isIntroPlaying, setIsIntroPlaying] = useState(true);
  const [isStarted, setIsStarted] = useState(false);
  const [totalScore, setTotalScore] = useState(INITIAL_SCORE);
  const [currentExamIndex, setCurrentExamIndex] = useState(0);
  const [examTimeRemaining, setExamTimeRemaining] = useState(0);
  const [totalTimeElapsed, setTotalTimeElapsed] = useState(0);
  const [isDisqualified, setIsDisqualified] = useState(false);
  const [disqualifyReason, setDisqualifyReason] = useState('');
  const [errorHistory, setErrorHistory] = useState([]);
  const [isWarningPlayed, setIsWarningPlayed] = useState(false);
  const [showNextExamPreview, setShowNextExamPreview] = useState(false);
  const [isDangerPlayed, setIsDangerPlayed] = useState(false);
  const [pressedExamErrors, setPressedExamErrors] = useState({});
  const [showDangerScreen, setShowDangerScreen] = useState(false);
  const [dangerTimers, setDangerTimers] = useState({ brake: 3, signal: 5 });
  const [dangerErrors, setDangerErrors] = useState({ brake: false, signalOn: false, signalOff: false });

  const timerRef = useRef(null);
  const dangerTimerRef = useRef(null);
  const currentExam = exams[currentExamIndex];
  const hasTimer = currentExam?.timerType !== TIMER_TYPE.NO_TIMER;

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (dangerTimerRef.current) clearInterval(dangerTimerRef.current);
      stopSound();
    };
  }, []);

  useEffect(() => {
    playSound('Intro_Otoxemay.mp3', () => {
      setIsIntroPlaying(false);
    }, () => {
      setIsIntroPlaying(false);
    });
  }, []);

  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);

    if (!isStarted || isDisqualified || showNextExamPreview || showDangerScreen) return;

    timerRef.current = setInterval(() => {
      setTotalTimeElapsed((prev) => {
        const newTotal = prev + 1;
        if (newTotal >= totalTimeLimit) {
          handleDisqualify('Hết tổng thời gian quy định');
        }
        return newTotal;
      });

      if (hasTimer) {
        setExamTimeRemaining((prev) => {
          const newTime = prev - 1;
          
          if (currentExam?.warningAt && newTime === currentExam.warningAt && !isWarningPlayed) {
            if (currentExam.sound?.warning) {
              playSound(currentExam.sound.warning);
            }
            setIsWarningPlayed(true);
          }

          if (newTime <= 0 && (currentExam?.timerType === TIMER_TYPE.COUNTDOWN_30S_FAIL || currentExam?.timerType === TIMER_TYPE.COUNTDOWN_30S)) {
            handleDisqualify(`Hết thời gian ${currentExam.name}`, currentExam.sound?.fail);
          }

          return Math.max(0, newTime);
        });
      }
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isStarted, isDisqualified, currentExamIndex, isWarningPlayed, showNextExamPreview, showDangerScreen, hasTimer]);

  const startExam = useCallback(() => {
    setIsStarted(true);
    setCurrentExamIndex(0);
    setTotalScore(INITIAL_SCORE);
    setTotalTimeElapsed(0);
    setErrorHistory([]);
    setIsDisqualified(false);
    setDisqualifyReason('');
    setShowNextExamPreview(false);
    
    const firstExam = exams[0];
    setExamTimeRemaining(firstExam?.duration || 0);
    setIsWarningPlayed(false);
    
    if (firstExam?.sound?.start) {
      playSound(firstExam.sound.start);
    }
  }, [exams]);

  const showNextExamInfo = useCallback(() => {
    setShowNextExamPreview(true);
    
    const nextExam = exams[currentExamIndex + 1];
    if (nextExam?.sound?.start) {
      playSound(nextExam.sound.start);
    }
  }, [exams, currentExamIndex]);

  const cancelExam = useCallback(() => {
    Alert.alert(
      'Xác nhận',
      'Bạn có chắc muốn huỷ bài thi?',
      [
        {text: 'Không', style: 'cancel'},
        {
          text: 'Huỷ',
          style: 'destructive',
          onPress: () => {
            stopSound();
            if (timerRef.current) clearInterval(timerRef.current);
            setIsStarted(false);
            setShowNextExamPreview(false);
            setIsDangerPlayed(false);
          },
        },
      ]
    );
  }, []);

  const goToNextExam = useCallback(() => {
    const nextIndex = currentExamIndex + 1;
    
    if (nextIndex >= exams.length) {
      endExam();
      return;
    }

    const nextExam = exams[nextIndex];
    setCurrentExamIndex(nextIndex);
    setExamTimeRemaining(nextExam?.duration || 0);
    setIsWarningPlayed(false);
    setShowNextExamPreview(false);
  }, [currentExamIndex, exams]);

  const handleDangerSituation = useCallback(() => {
    if (isDangerPlayed || showDangerScreen) return;
    
    if (DANGER_SITUATION?.sound) {
      playSound(DANGER_SITUATION.sound);
    }
    setIsDangerPlayed(true);
    setShowDangerScreen(true);
    setDangerTimers({ brake: 3, signal: 5 });
    setDangerErrors({ brake: false, signalOn: false, signalOff: false });
    
    // Start danger timer
    dangerTimerRef.current = setInterval(() => {
      setDangerTimers(prev => ({
        brake: Math.max(0, prev.brake - 1),
        signal: Math.max(0, prev.signal - 1),
      }));
    }, 1000);
  }, [isDangerPlayed, showDangerScreen]);

  const handleDangerBrake = useCallback(() => {
    if (dangerErrors.brake) return;
    
    if (dangerTimers.brake <= 0) {
      // Quá 3s - trừ 10 điểm
      setTotalScore(prev => Math.max(0, prev - 10));
      setErrorHistory(prev => [...prev, {
        id: 'khong_phanh_3s',
        name: 'Không phanh trong 3s',
        points: -10,
        examId: 'danger',
        timestamp: Date.now(),
      }]);
    }
    setDangerErrors(prev => ({ ...prev, brake: true }));
  }, [dangerTimers.brake, dangerErrors.brake]);

  const handleDangerSignalOn = useCallback(() => {
    if (dangerErrors.signalOn) return;
    
    if (dangerTimers.signal <= 0) {
      // Quá 5s - trừ 10 điểm
      setTotalScore(prev => Math.max(0, prev - 10));
      setErrorHistory(prev => [...prev, {
        id: 'khong_bat_tin_hieu_5s',
        name: 'Không bật tín hiệu trong 5s',
        points: -10,
        examId: 'danger',
        timestamp: Date.now(),
      }]);
    }
    setDangerErrors(prev => ({ ...prev, signalOn: true }));
  }, [dangerTimers.signal, dangerErrors.signalOn]);

  const handleDangerSignalOff = useCallback(() => {
    if (dangerErrors.signalOff) return;
    setDangerErrors(prev => ({ ...prev, signalOff: true }));
  }, [dangerErrors.signalOff]);

  const handleDangerComplete = useCallback(() => {
    if (dangerTimerRef.current) {
      clearInterval(dangerTimerRef.current);
      dangerTimerRef.current = null;
    }
    
    let penalty = 0;
    const newErrors = [];
    
    // Nếu không phanh trong 3s
    if (!dangerErrors.brake) {
      penalty += 10;
      newErrors.push({
        id: 'khong_phanh_3s',
        name: 'Không phanh trong 3s',
        points: -10,
        examId: 'danger',
        timestamp: Date.now(),
      });
    }
    
    // Nếu không bật tín hiệu trong 5s
    if (!dangerErrors.signalOn) {
      penalty += 10;
      newErrors.push({
        id: 'khong_bat_tin_hieu_5s',
        name: 'Không bật tín hiệu trong 5s',
        points: -10,
        examId: 'danger',
        timestamp: Date.now(),
      });
    }
    
    // Nếu không tắt tín hiệu trước khi đi tiếp
    if (!dangerErrors.signalOff) {
      penalty += 10;
      newErrors.push({
        id: 'khong_tat_tin_hieu',
        name: 'Không tắt tín hiệu trước khi đi tiếp',
        points: -10,
        examId: 'danger',
        timestamp: Date.now(),
      });
      if (DANGER_SITUATION?.rules?.[2]?.sound) {
        playSound(DANGER_SITUATION.rules[2].sound);
      }
    }
    
    if (newErrors.length > 0) {
      setErrorHistory(prev => [...prev, ...newErrors]);
      setTotalScore(prev => Math.max(0, prev - penalty));
    }
    
    setShowDangerScreen(false);
  }, [dangerErrors]);

  const handleManualDisqualify = useCallback(() => {
    Alert.alert(
      'Xác nhận truất quyền',
      'Bạn có chắc muốn truất quyền thí sinh?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Truất quyền',
          style: 'destructive',
          onPress: () => handleDisqualify('Giám khảo truất quyền'),
        },
      ]
    );
  }, [handleDisqualify]);

  const handleDisqualify = useCallback((reason, failSound) => {
    if (isDisqualified) return;
    
    setIsDisqualified(true);
    setDisqualifyReason(reason);
    if (timerRef.current) clearInterval(timerRef.current);
    
    clearQueue();
    stopSound();
    
    const soundToPlay = failSound || 'ban_da_thi_truot_ban_can_luyen_tap_them.wav';
    playSound(soundToPlay, () => {
      if (failSound) {
        playSound('ban_da_thi_truot_ban_can_luyen_tap_them.wav', () => {
          Alert.alert(
            'Truất quyền thi',
            `Lý do: ${reason}`,
            [{text: 'OK', onPress: () => navigation?.goBack?.()}]
          );
        });
      } else {
        Alert.alert(
          'Truất quyền thi',
          `Lý do: ${reason}`,
          [{text: 'OK', onPress: () => navigation?.goBack?.()}]
        );
      }
    });
  }, [navigation, isDisqualified]);

  const handleError = useCallback((error, isExamError = false) => {
    if (isDisqualified || !isStarted) return;

    // Nếu là lỗi bài tập và đã được ấn rồi thì không cho ấn nữa
    if (isExamError) {
      const errorKey = `${currentExam?.id}_${error.id}`;
      if (pressedExamErrors[errorKey]) return;
      
      // Đánh dấu đã ấn
      setPressedExamErrors(prev => ({...prev, [errorKey]: true}));
    }

    const newError = {
      ...error,
      examId: currentExam?.id,
      timestamp: Date.now(),
    };
    setErrorHistory((prev) => [...prev, newError]);

    if (error.disqualify) {
      handleDisqualify(error.name, error.sound);
      return;
    }

    // Tính điểm mới trước
    const newScore = Math.max(0, totalScore + error.points);
    const shouldDisqualify = newScore < disqualifyScore;
    
    if (error.sound) {
      // Phát sound lỗi, sau đó check truất quyền
      playSound(error.sound, () => {
        if (shouldDisqualify && !isDisqualified) {
          handleDisqualify(`Điểm dưới ${disqualifyScore} (${newScore} điểm)`);
        }
      });
    } else if (shouldDisqualify && !isDisqualified) {
      // Không có sound lỗi, truất quyền ngay
      handleDisqualify(`Điểm dưới ${disqualifyScore} (${newScore} điểm)`);
    }

    setTotalScore(newScore);
  }, [isDisqualified, isStarted, currentExam, disqualifyScore, handleDisqualify, totalScore, pressedExamErrors]);

  const endExam = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    
    const passed = totalScore >= passScore && !isDisqualified;
    const finalExam = exams[exams.length - 1];
    
    if (passed && finalExam?.sound?.pass) {
      playSound(finalExam.sound.pass);
    } else if (!passed && finalExam?.sound?.fail) {
      playSound(finalExam.sound.fail);
    }

    Alert.alert(
      passed ? '🎉 ĐẠT' : '❌ KHÔNG ĐẠT',
      `Điểm số: ${isDisqualified ? 0 : totalScore}/100\nĐiểm đạt: ${passScore}`,
      [
        {text: 'Thi lại', onPress: () => startExam()},
        {text: 'Thoát', onPress: () => navigation?.goBack?.()},
      ]
    );
  }, [totalScore, isDisqualified, exams, navigation, startExam, passScore]);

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
        ]
      );
    } else {
      navigation?.goBack?.();
    }
  }, [isStarted, isDisqualified, navigation]);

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
            <Text style={styles.infoTitle}>Chấm điểm Sa Hình</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Hạng bằng:</Text>
              <Text style={styles.infoValue}>{currentLicense.toUpperCase()}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Chế độ:</Text>
              <Text style={styles.infoValue}>{currentMode === 'exam' ? 'Thi' : 'Tập'}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Số bài thi:</Text>
              <Text style={styles.infoValue}>{exams.length}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Tổng thời gian:</Text>
              <Text style={styles.infoValue}>{Math.floor(totalTimeLimit / 60)} phút</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Điểm đạt:</Text>
              <Text style={styles.infoValue}>{passScore}/100</Text>
            </View>
          </View>


          <TouchableOpacity 
            style={[styles.startButton, isIntroPlaying && styles.buttonDisabled]} 
            onPress={startExam}
            disabled={isIntroPlaying}
          >
            <Text style={styles.startButtonText}>Bắt đầu chấm điểm</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Text style={styles.backButtonText}>Quay lại</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (showNextExamPreview) {
    const nextExam = exams[currentExamIndex + 1];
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
              <Text style={[
                styles.statValue,
                totalScore < passScore && styles.statValueFail
              ]}>
                {totalScore}
              </Text>
            </View>
            <View style={styles.statBoxTop}>
              <Text style={styles.statLabel}>Tổng thời gian</Text>
              <Text style={styles.statValueTime}>
                {formatTime(totalTimeLimit - totalTimeElapsed)}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.previewContent}>
          <View style={styles.examNavContainer}>
            {exams.map((exam, idx) => (
              <View
                key={exam.id}
                style={[
                  styles.examNavItem,
                  idx < currentExamIndex + 1 && styles.examNavItemDone,
                  idx === currentExamIndex + 1 && styles.examNavItemCurrent,
                ]}
              >
                <Text style={[
                  styles.examNavText,
                  (idx < currentExamIndex + 1 || idx === currentExamIndex + 1) && styles.examNavTextActive,
                ]}>
                  {exam.shortName}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.previewCard}>
            <Text style={styles.previewLabel}>Bài thi tiếp theo:</Text>
            <Text style={styles.previewExamName}>{nextExam?.name}</Text>
            <Text style={styles.previewProgress}>{currentExamIndex + 2}/{exams.length}</Text>
          </View>

          {!isDangerPlayed && (
            <TouchableOpacity 
              style={styles.dangerButton} 
              onPress={handleDangerSituation}
            >
              <Text style={styles.dangerButtonText}>🚨 Vào bài tình huống nguy hiểm</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity 
            style={styles.continueButton} 
            onPress={goToNextExam}
          >
            <Text style={styles.continueButtonText}>Vào bài tiếp theo</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.cancelButton} 
            onPress={cancelExam}
          >
            <Text style={styles.cancelButtonText}>Huỷ bài thi</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Màn hình tình huống nguy hiểm
  if (showDangerScreen) {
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
              <Text style={[
                styles.statValue,
                totalScore < passScore && styles.statValueFail
              ]}>
                {totalScore}
              </Text>
            </View>
            <View style={styles.statBoxTop}>
              <Text style={styles.statLabel}>Tổng thời gian</Text>
              <Text style={styles.statValueTime}>
                {formatTime(totalTimeLimit - totalTimeElapsed)}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.dangerContent}>
          <View style={styles.dangerCard}>
            <Text style={styles.dangerTitle}>🚨 Tình huống nguy hiểm</Text>
            <Text style={styles.dangerSubtitle}>Thí sinh cần thực hiện các thao tác sau:</Text>
          </View>

          <View style={styles.dangerActionsContainer}>
            <TouchableOpacity
              style={[
                styles.dangerActionItem,
                dangerErrors.brake && styles.dangerActionDone,
                !dangerErrors.brake && dangerTimers.brake <= 0 && styles.dangerActionFail,
              ]}
              onPress={handleDangerBrake}
              disabled={dangerErrors.brake}
            >
              <View style={styles.dangerActionContent}>
                <Text style={styles.dangerActionTitle}>
                  {dangerErrors.brake ? '✓' : '1.'} Phanh dừng xe
                </Text>
                <Text style={styles.dangerActionDesc}>Trong vòng 3 giây</Text>
              </View>
              <View style={styles.dangerTimerBox}>
                <Text style={[
                  styles.dangerTimerText,
                  dangerTimers.brake <= 0 && !dangerErrors.brake && styles.dangerTimerFail,
                ]}>
                  {dangerErrors.brake ? 'OK' : `${dangerTimers.brake}s`}
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.dangerActionItem,
                dangerErrors.signalOn && styles.dangerActionDone,
                !dangerErrors.signalOn && dangerTimers.signal <= 0 && styles.dangerActionFail,
              ]}
              onPress={handleDangerSignalOn}
              disabled={dangerErrors.signalOn}
            >
              <View style={styles.dangerActionContent}>
                <Text style={styles.dangerActionTitle}>
                  {dangerErrors.signalOn ? '✓' : '2.'} Bật tín hiệu nguy hiểm
                </Text>
                <Text style={styles.dangerActionDesc}>Trong vòng 5 giây</Text>
              </View>
              <View style={styles.dangerTimerBox}>
                <Text style={[
                  styles.dangerTimerText,
                  dangerTimers.signal <= 0 && !dangerErrors.signalOn && styles.dangerTimerFail,
                ]}>
                  {dangerErrors.signalOn ? 'OK' : `${dangerTimers.signal}s`}
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.dangerActionItem,
                dangerErrors.signalOff && styles.dangerActionDone,
              ]}
              onPress={handleDangerSignalOff}
              disabled={dangerErrors.signalOff}
            >
              <View style={styles.dangerActionContent}>
                <Text style={styles.dangerActionTitle}>
                  {dangerErrors.signalOff ? '✓' : '3.'} Tắt tín hiệu trước khi đi tiếp
                </Text>
                <Text style={styles.dangerActionDesc}>Trước khi tiếp tục di chuyển</Text>
              </View>
              <View style={styles.dangerTimerBox}>
                <Text style={styles.dangerTimerText}>
                  {dangerErrors.signalOff ? 'OK' : '-10đ'}
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.dangerCompleteButton}
            onPress={handleDangerComplete}
          >
            <Text style={styles.dangerCompleteButtonText}>Hoàn thành tình huống</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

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
            <Text style={[
              styles.statValue,
              totalScore < passScore && styles.statValueFail
            ]}>
              {totalScore}
            </Text>
          </View>
          <View style={styles.statBoxTop}>
            <Text style={styles.statLabel}>Tổng thời gian</Text>
            <Text style={styles.statValueTime}>
              {formatTime(totalTimeLimit - totalTimeElapsed)}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.scrollContainer} bounces={false}>
        <SafeAreaView>
          <View style={styles.content}>

            <View style={styles.examNavContainer}>
              {exams.map((exam, idx) => (
                <View
                  key={exam.id}
                  style={[
                    styles.examNavItem,
                    idx < currentExamIndex && styles.examNavItemDone,
                    idx === currentExamIndex && styles.examNavItemCurrent,
                  ]}
                >
                  <Text style={[
                    styles.examNavText,
                    (idx < currentExamIndex || idx === currentExamIndex) && styles.examNavTextActive,
                  ]}>
                    {exam.shortName}
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.examHeaderRow}>
              <Text style={styles.examName}>{currentExam?.name}</Text>
              <Text style={styles.examProgress}>{currentExamIndex + 1}/{exams.length}</Text>
            </View>

            {hasTimer && (
              <View style={styles.timerCard}>
                <Text style={styles.timerLabel}>Thời gian bài thi</Text>
                <Text style={[
                  styles.timerValue,
                  examTimeRemaining <= 10 && examTimeRemaining > 0 && styles.timerWarning,
                  examTimeRemaining <= 0 && styles.timerFail,
                ]}>
                  {formatTime(examTimeRemaining)}
                </Text>
              </View>
            )}

            {currentExam?.successAction && (
              <TouchableOpacity
                style={[
                  styles.successActionButton,
                  isDisqualified && styles.errorItemDisabled,
                ]}
                onPress={() => {
                  if (currentExam.successAction.sound) {
                    playSound(currentExam.successAction.sound);
                  }
                }}
                disabled={isDisqualified}
              >
                <Text style={styles.successActionText}>{currentExam.successAction.name}</Text>
              </TouchableOpacity>
            )}

            {currentExam?.errors?.length > 0 && (
              <View style={styles.errorCard}>
                <View style={styles.errorHeader}>
                  <Text style={styles.errorTitle}>Lỗi của bài hiện tại</Text>
                </View>
                <View style={styles.errorItemsContainer}>
                  {currentExam.errors.map((error) => {
                    const errorKey = `${currentExam.id}_${error.id}`;
                    const isPressed = pressedExamErrors[errorKey];
                    const isButtonDisabled = isDisqualified || isPressed;
                    return (
                      <TouchableOpacity
                        key={error.id}
                        style={[
                          styles.errorItem,
                          error.disqualify && styles.errorItemDisqualify,
                          isButtonDisabled && styles.errorItemDisabled,
                        ]}
                        onPress={() => handleError(error, true)}
                        disabled={isButtonDisabled}
                      >
                        <Text style={[
                          styles.errorItemTitle,
                          isButtonDisabled && styles.errorTextDisabled,
                        ]}>{error.name}</Text>
                        <View style={styles.errorScoreContainer}>
                          <Text style={[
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
            )}

            <View style={styles.errorCard}>
              <View style={styles.errorHeader}>
                <Text style={styles.errorTitle}>Lỗi chung</Text>
                <Text style={styles.errorSubtitle}>Áp dụng cho mọi bài</Text>
              </View>
              <View style={styles.errorItemsContainer}>
                {COMMON_ERRORS.map((error) => {
                  const isButtonDisabled = isDisqualified;
                  return (
                    <TouchableOpacity
                      key={error.id}
                      style={[
                        styles.errorItem,
                        isButtonDisabled && styles.errorItemDisabled,
                      ]}
                      onPress={() => handleError(error, false)}
                      disabled={isButtonDisabled}
                    >
                      <Text style={[
                        styles.errorItemTitle,
                        isButtonDisabled && styles.errorTextDisabled,
                      ]}>{error.name}</Text>
                      {error.perSeconds && (
                        <Text style={[
                          styles.errorItemSubtitle,
                          isButtonDisabled && styles.errorTextDisabled,
                        ]}>
                          Mỗi {error.perSeconds}s trừ {Math.abs(error.points)}đ
                        </Text>
                      )}
                      <View style={styles.errorScoreContainer}>
                        <Text style={[
                          styles.errorScoreText,
                          isButtonDisabled && styles.errorTextDisabled,
                        ]}>{error.points}</Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {errorHistory.length > 0 && (
              <View style={styles.historyCard}>
                <Text style={styles.historyTitle}>Lỗi đã ghi ({errorHistory.length})</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {errorHistory.slice(-5).reverse().map((err, idx) => (
                    <View key={`${err.id}-${err.timestamp}`} style={styles.historyItem}>
                      <Text style={styles.historyExam}>Bài {err.examId}</Text>
                      <Text style={styles.historyError}>{err.name}</Text>
                      <Text style={styles.historyPoints}>{err.points}</Text>
                    </View>
                  ))}
                </ScrollView>
              </View>
            )}
          </View>
        </SafeAreaView>
      </ScrollView>

      <View style={[styles.bottomButtonsContainer, {paddingBottom: insets.bottom + 10}]}>
        <TouchableOpacity 
          style={[styles.buttonDisqualify, isDisqualified && styles.buttonDisabled]} 
          onPress={handleManualDisqualify}
          disabled={isDisqualified}
        >
          <Text style={[styles.buttonDisqualifyText, isDisqualified && styles.buttonTextDisabled]}>Truất quyền</Text>
        </TouchableOpacity>
        
        {currentExamIndex < exams.length - 1 ? (
          <TouchableOpacity 
            style={[styles.buttonPass, isDisqualified && styles.buttonDisabled]} 
            onPress={showNextExamInfo}
            disabled={isDisqualified}
          >
            <Text style={[styles.buttonPassText, isDisqualified && styles.buttonTextDisabled]}>Bài tiếp theo</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity 
            style={styles.buttonPass} 
            onPress={endExam}
          >
            <Text style={styles.buttonPassText}>Kết thúc</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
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
  content: {
    paddingHorizontal: 20,
    // paddingTop: 10,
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
  introButton: {
    backgroundColor: '#3b82f6',
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 12,
  },
  introButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  introPlayingBox: {
    backgroundColor: '#dbeafe',
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#3b82f6',
  },
  introPlayingText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1d4ed8',
    textAlign: 'center',
  },
  startButton: {
    backgroundColor: COLORS.mainTabExamRed,
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  startButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#9ca3af',
    opacity: 0.7,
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
  previewContainer: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  previewContent: {
    flex: 1,
    padding: 20,
  },
  previewCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 15,
    padding: 25,
    marginBottom: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  previewLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  previewExamName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
  },
  previewProgress: {
    fontSize: 14,
    color: '#666',
  },
  dangerButton: {
    backgroundColor: '#eb8143ff',
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  dangerButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  dangerButtonInline: {
    backgroundColor: '#fef3c7',
    paddingVertical: 14,
    borderRadius: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#fbbf24',
  },
  dangerButtonInlineText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#92400e',
    textAlign: 'center',
  },
  continueButton: {
    backgroundColor: COLORS.mainTabExamRed,
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  continueButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  cancelButton: {
    backgroundColor: '#f3f4f6',
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 12,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    textAlign: 'center',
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
  examNavContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: 15,
    gap: 6,
  },
  examNavItem: {
    backgroundColor: '#e5e7eb',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    minWidth: 32,
    alignItems: 'center',
  },
  examNavItemDone: {
    backgroundColor: '#28a745',
  },
  examNavItemCurrent: {
    backgroundColor: '#3b82f6',
  },
  examNavText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6b7280',
  },
  examNavTextActive: {
    color: '#fff',
  },
  timerCard: {
    backgroundColor: '#f0f9ff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#bae6fd',
  },
  timerLabel: {
    fontSize: 12,
    color: '#0369a1',
    marginBottom: 4,
  },
  timerValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#0284c7',
    fontFamily: 'monospace',
  },
  timerWarning: {
    color: '#f59e0b',
  },
  timerFail: {
    color: COLORS.mainTabExamRed,
  },
  examHeader: {
    marginBottom: 15,
  },
  examHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  examProgress: {
    fontSize: 13,
    color: '#666',
  },
  examName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  fixedStatsContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 5,
    backgroundColor: '#fff',
  },
  statLabel: {
    fontSize: 12,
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
  errorSubtitle: {
    fontSize: 11,
    color: '#666',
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
  errorItemTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    paddingRight: 30,
  },
  errorItemSubtitle: {
    fontSize: 10,
    color: '#666',
    marginTop: 2,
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
  errorItemDisabled: {
    opacity: 0.4,
    backgroundColor: '#f0f0f0',
  },
  errorTextDisabled: {
    color: '#999',
  },
  successActionButton: {
    backgroundColor: '#dcfce7',
    borderRadius: 12,
    padding: 16,
    marginBottom: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#22c55e',
  },
  successActionText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#16a34a',
  },
  historyCard: {
    backgroundColor: '#fef2f2',
    borderRadius: 12,
    padding: 12,
    marginBottom: 15,
  },
  historyTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#991b1b',
    marginBottom: 8,
  },
  historyItem: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 8,
    marginRight: 8,
    minWidth: 80,
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  historyExam: {
    fontSize: 10,
    color: '#666',
  },
  historyError: {
    fontSize: 11,
    fontWeight: '500',
    color: '#333',
  },
  historyPoints: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.mainTabExamRed,
  },
  bottomButtonsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 10,
    paddingTop: 10,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  buttonDisqualify: {
    backgroundColor: '#fee2e2',
    paddingVertical: 15,
    borderRadius: 14,
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.mainTabExamRed,
  },
  buttonDisqualifyText: {
    color: COLORS.mainTabExamRed,
    fontSize: 15,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  buttonPass: {
    backgroundColor: COLORS.mainTabExamRed,
    paddingVertical: 15,
    borderRadius: 14,
    flex: 1,
  },
  buttonPassText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#e5e7eb',
    borderColor: '#d1d5db',
    opacity: 0.6,
  },
  buttonTextDisabled: {
    color: '#9ca3af',
  },
  // Danger screen styles
  dangerContent: {
    flex: 1,
    padding: 20,
  },
  dangerCard: {
    backgroundColor: '#fef2f2',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  dangerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#991b1b',
    textAlign: 'center',
    marginBottom: 8,
  },
  dangerSubtitle: {
    fontSize: 14,
    color: '#b91c1c',
    textAlign: 'center',
  },
  dangerActionsContainer: {
    gap: 12,
    marginBottom: 20,
  },
  dangerActionItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 2,
    borderColor: '#e5e7eb',
  },
  dangerActionDone: {
    backgroundColor: '#dcfce7',
    borderColor: '#22c55e',
  },
  dangerActionFail: {
    backgroundColor: '#fef2f2',
    borderColor: COLORS.mainTabExamRed,
  },
  dangerActionContent: {
    flex: 1,
  },
  dangerActionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  dangerActionDesc: {
    fontSize: 13,
    color: '#666',
  },
  dangerTimerBox: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    minWidth: 60,
    alignItems: 'center',
  },
  dangerTimerText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  dangerTimerFail: {
    color: COLORS.mainTabExamRed,
  },
  dangerCompleteButton: {
    backgroundColor: COLORS.mainTabExamRed,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  dangerCompleteButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
});

export default AdminSaHinhExam;
