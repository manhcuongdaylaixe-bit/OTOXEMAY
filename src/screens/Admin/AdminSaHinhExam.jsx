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
  getSaHinhDangerAfterExam,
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
  BackHandler,
  Animated,
  Dimensions,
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
  
  // Tìm vị trí KC trong examOrder để xác định bài nào trigger khẩn cấp
  const DANGER_EXAM_ID = 'danger';
  const kcIndex = customExamOrder ? customExamOrder.findIndex(e => e.id === DANGER_EXAM_ID) : -1;
  const dangerAfterExamId = kcIndex > 0 ? customExamOrder[kcIndex - 1]?.id : getSaHinhDangerAfterExam();
  
  const exams = customExamOrder && customExamOrder.length > 0 
    ? customExamOrder
        .filter(orderItem => orderItem.id !== DANGER_EXAM_ID) // Loại bỏ KC khỏi danh sách bài thi
        .map(orderItem => {
          const originalExam = SA_HINH_EXAMS_B.find(e => e.id === orderItem.id);
          return originalExam;
        }).filter(Boolean)
    : getExamsByLicense(currentLicense);
  const totalTimeLimit = getTotalTimeByLicense(currentLicense);

  const [isStarted, setIsStarted] = useState(false);
  const [totalScore, setTotalScore] = useState(INITIAL_SCORE);
  const [currentExamIndex, setCurrentExamIndex] = useState(0);
  const [totalTimeElapsed, setTotalTimeElapsed] = useState(0);
  const [isDisqualified, setIsDisqualified] = useState(false);
  const [disqualifyReason, setDisqualifyReason] = useState('');
  const [errorHistory, setErrorHistory] = useState([]);
  const [isWarningPlayed, setIsWarningPlayed] = useState(false);
  const [showNextExamPreview, setShowNextExamPreview] = useState(false);
  const [isFirstExamPreview, setIsFirstExamPreview] = useState(false); // Preview bài 1 lần đầu
  const [isDangerPlayed, setIsDangerPlayed] = useState(false);
  const [isDangerPending, setIsDangerPending] = useState(false); // Đang chờ 5s để vào bài khẩn cấp
  const [dangerCountdown, setDangerCountdown] = useState(0); // Đếm ngược 5s
  const [pressedExamErrors, setPressedExamErrors] = useState({});
  const [showDangerScreen, setShowDangerScreen] = useState(false);
  const [dangerTimer, setDangerTimer] = useState(5); // Timer 5s cho dừng xe
  const [dangerErrors, setDangerErrors] = useState({ stopped: false, signal: false });
  const [successActionPressed, setSuccessActionPressed] = useState(false);
  const [showResultScreen, setShowResultScreen] = useState(false);
  const [examElapsedTime, setExamElapsedTime] = useState(0);

  const timerRef = useRef(null);
  const dangerTimerRef = useRef(null);
  const dangerCountdownRef = useRef(null);
  const blinkAnim = useRef(new Animated.Value(1)).current;
  const blinkKCAnim = useRef(new Animated.Value(1)).current; // Animation riêng cho KC
  const examNavScrollRef = useRef(null);
  const ITEM_WIDTH = 27; // width của mỗi examNavItem
  const screenWidth = Dimensions.get('window').width;
  const currentExam = exams[currentExamIndex];
  const hasTimer = currentExam?.timerType !== TIMER_TYPE.NO_TIMER;
  
  // Tìm index của bài mà sau đó sẽ có khẩn cấp
  const dangerAfterExamIndex = exams.findIndex(e => e.id === dangerAfterExamId);

  // Tạo danh sách examNav gộp 4 bài ngã tư thành 1 nút CR + nút KC (Khẩn cấp)
  const NGA_TU_IDS = [5, 7, 9, 13]; // ID của 4 bài qua ngã tư
  const examNavItems = React.useMemo(() => {
    const items = [];
    let crAdded = false;
    let kcInsertAfterIdx = -1; // Index trong items[] để chèn KC sau
    
    exams.forEach((exam, idx) => {
      if (NGA_TU_IDS.includes(exam.id)) {
        if (!crAdded) {
          items.push({ abbr: 'CR', indices: [idx], isNgaTu: true });
          crAdded = true;
        } else {
          items[items.findIndex(i => i.isNgaTu)].indices.push(idx);
        }
      } else {
        items.push({ abbr: exam.abbr || exam.shortName, indices: [idx], isNgaTu: false });
      }
      
      // Đánh dấu vị trí chèn KC (sau bài trigger khẩn cấp)
      if (exam.id === dangerAfterExamId) {
        kcInsertAfterIdx = items.length - 1;
      }
    });
    
    // Chèn KC vào đúng vị trí (sau bài trigger) hoặc cuối nếu không tìm thấy
    const kcItem = { abbr: 'KC', indices: [], isKhanCap: true };
    if (kcInsertAfterIdx >= 0) {
      items.splice(kcInsertAfterIdx + 1, 0, kcItem);
    } else {
      items.push(kcItem);
    }
    return items;
  }, [exams, dangerAfterExamId]);

  // Tìm index của nav item tương ứng với currentExamIndex
  const getNavItemIndex = (examIdx) => {
    return examNavItems.findIndex(item => item.indices.includes(examIdx));
  };

  // Animation nhấp nháy cho radio button - restart khi đổi bài hoặc vào màn preview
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
      ])
    );
    blink.start();
    return () => blink.stop();
  }, [blinkAnim, currentExamIndex, showNextExamPreview]);

  // Animation nhấp nháy cho nút KC khi đang chờ khẩn cấp
  useEffect(() => {
    if (isDangerPending) {
      blinkKCAnim.setValue(1);
      const blink = Animated.loop(
        Animated.sequence([
          Animated.timing(blinkKCAnim, {
            toValue: 0.2,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(blinkKCAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
        ])
      );
      blink.start();
      return () => blink.stop();
    }
  }, [blinkKCAnim, isDangerPending]);

  // Scroll examNav đến item hiện tại ở giữa màn hình
  useEffect(() => {
    if (examNavScrollRef.current) {
      const activeExamIdx = showNextExamPreview ? (currentExamIndex + 1) : currentExamIndex;
      const navItemIdx = getNavItemIndex(activeExamIdx);
      const scrollX = (navItemIdx * ITEM_WIDTH) - (screenWidth / 2) + (ITEM_WIDTH / 2) + 15;
      examNavScrollRef.current.scrollTo({ x: Math.max(0, scrollX), animated: true });
    }
  }, [currentExamIndex, showNextExamPreview, screenWidth, ITEM_WIDTH]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (dangerTimerRef.current) clearInterval(dangerTimerRef.current);
      if (dangerCountdownRef.current) clearInterval(dangerCountdownRef.current);
      stopSound();
    };
  }, []);

  useEffect(() => {
    playSound('Intro_Otoxemay.mp3');
  }, []);

  // Phát âm thanh thi trượt khi show màn hình kết quả
  useEffect(() => {
    if (showResultScreen) {
      playSound('ban_da_thi_truot_ban_can_luyen_tap_them.wav');
    }
  }, [showResultScreen]);

  // Block goBack khi đã bắt đầu thi (cả Android và iOS)
  useEffect(() => {
    if (!isStarted || showResultScreen) return;
    
    // Android: Block hardware back button
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      return true; // Return true to prevent default behavior
    });
    
    // iOS: Disable swipe gesture
    navigation?.setOptions?.({
      gestureEnabled: false,
    });
    
    // Block navigation action
    const unsubscribe = navigation?.addListener?.('beforeRemove', (e) => {
      // Cho phép thoát khi đang ở màn kết quả
      if (showResultScreen) return;
      e.preventDefault();
    });
    
    return () => {
      backHandler.remove();
      unsubscribe?.();
      // Restore gesture khi unmount
      navigation?.setOptions?.({
        gestureEnabled: true,
      });
    };
  }, [isStarted, showResultScreen, navigation]);

  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);

    if (!isStarted || showResultScreen) return;

    timerRef.current = setInterval(() => {
      // Thời gian luôn chạy, không dừng lại
      setTotalTimeElapsed((prev) => {
        const newTotal = prev + 1;
        if (newTotal >= totalTimeLimit && !isDisqualified) {
          handleDisqualify('Hết tổng thời gian quy định');
        }
        return newTotal;
      });

      // Đếm xuôi thời gian bài thi - chạy cả khi showNextExamPreview với bài 1
      const shouldCountExamTime = hasTimer && !showDangerScreen && !isDisqualified && (!showNextExamPreview || isFirstExamPreview);
      
      if (shouldCountExamTime) {
        setExamElapsedTime((prev) => {
          const newTime = prev + 1;
          const duration = currentExam?.duration || 30;
          const warningTime = currentExam?.warningAt || 10; // Mặc định 10s = còn 10s = đã 20s
          
          // Cảnh báo khi quá 20s (còn 10s) - trừ 5đ
          if (newTime === (duration - warningTime) && !isWarningPlayed) {
            if (currentExam.sound?.warning) {
              playSound(currentExam.sound.warning);
            }
            // Trừ 5 điểm khi quá 20s
            setTotalScore(prevScore => Math.max(0, prevScore - 5));
            setErrorHistory(prevErrors => [...prevErrors, {
              id: 'qua_20s',
              name: 'Quá 20 giây',
              points: -5,
              examId: currentExam?.id,
              timestamp: Date.now(),
            }]);
            setIsWarningPlayed(true);
          }

          // Hết giờ 30s - trượt
          if (newTime >= duration && (currentExam?.timerType === TIMER_TYPE.COUNTDOWN_30S_FAIL || currentExam?.timerType === TIMER_TYPE.COUNTDOWN_30S)) {
            handleDisqualify(`Hết thời gian ${currentExam.name}`, currentExam.sound?.fail);
          }

          return newTime;
        });
      }
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isStarted, isDisqualified, currentExamIndex, isWarningPlayed, showNextExamPreview, showDangerScreen, hasTimer, showResultScreen, currentExam]);

  const startExam = useCallback(() => {
    setIsStarted(true);
    setCurrentExamIndex(0);
    setTotalScore(INITIAL_SCORE);
    setTotalTimeElapsed(0);
    setErrorHistory([]);
    setIsDisqualified(false);
    setDisqualifyReason('');
    setShowNextExamPreview(true); // Show preview cho bài 1
    setIsFirstExamPreview(true); // Đánh dấu đây là preview bài 1 lần đầu
    setSuccessActionPressed(false);
    setShowResultScreen(false);
    setExamElapsedTime(0);
    setPressedExamErrors({});
    setIsDangerPlayed(false);
    setIsDangerPending(false);
    setDangerCountdown(0);
    setDangerErrors({ stopped: false, signal: false });
    
    setIsWarningPlayed(false);
    
    // Phát âm thanh bắt đầu bài thi
    playSound('bai_thi_sat_hach_lai_xe_bat_dau.wav');
  }, [exams]);

  // Bắt đầu countdown 5s cho khẩn cấp
  const startDangerCountdown = useCallback(() => {
    if (isDangerPlayed || isDangerPending) return;
    
    setIsDangerPending(true);
    setDangerCountdown(DANGER_SITUATION.delaySeconds || 5);
    
    dangerCountdownRef.current = setInterval(() => {
      setDangerCountdown(prev => {
        if (prev <= 1) {
          // Hết 5s - vào bài khẩn cấp
          clearInterval(dangerCountdownRef.current);
          dangerCountdownRef.current = null;
          triggerDangerScreen();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [isDangerPlayed, isDangerPending]);

  // Trigger màn hình khẩn cấp
  const triggerDangerScreen = useCallback(() => {
    setIsDangerPending(false);
    setIsDangerPlayed(true);
    setShowDangerScreen(true);
    setDangerTimer(5);
    setDangerErrors({ stopped: false, signal: false });
    
    // Phát sound khẩn cấp
    if (DANGER_SITUATION?.sound) {
      playSound(DANGER_SITUATION.sound);
    }
    
    // Start danger timer - đếm ngược 5s
    dangerTimerRef.current = setInterval(() => {
      setDangerTimer(prev => Math.max(0, prev - 1));
    }, 1000);
  }, []);

  const showNextExamInfo = useCallback(() => {
    // Kiểm tra nếu bài hiện tại là bài cấu hình cho khẩn cấp và chưa chơi khẩn cấp
    if (currentExam?.id === dangerAfterExamId && !isDangerPlayed && !isDangerPending) {
      // Bắt đầu countdown 5s cho khẩn cấp
      startDangerCountdown();
    }
    
    setShowNextExamPreview(true);
    
    const nextExam = exams[currentExamIndex + 1];
    if (nextExam?.sound?.start) {
      playSound(nextExam.sound.start);
    }
  }, [exams, currentExamIndex, currentExam, dangerAfterExamId, isDangerPlayed, isDangerPending, startDangerCountdown]);

  const goToFirstExam = useCallback(() => {
    // Bắt đầu bài 1 - không reset examElapsedTime vì đã bắt đầu đếm từ lúc startExam
    setShowNextExamPreview(false);
    setIsFirstExamPreview(false); // Không còn là preview bài 1 nữa
    setSuccessActionPressed(false);
    
    // Phát âm thanh xác nhận vào bài
    playSound('dinh_dong.wav');
  }, []);

  const goToNextExam = useCallback(() => {
    const nextIndex = currentExamIndex + 1;
    
    if (nextIndex >= exams.length) {
      endExam();
      return;
    }

    setCurrentExamIndex(nextIndex);
    setExamElapsedTime(0);
    setIsWarningPlayed(false);
    setShowNextExamPreview(false);
    setSuccessActionPressed(false);
    
    // Phát âm thanh xác nhận vào bài
    playSound('dinh_dong.wav');
  }, [currentExamIndex, exams, endExam]);

  // Xử lý dừng xe trong bài khẩn cấp
  const handleDangerStopped = useCallback(() => {
    if (dangerErrors.stopped) return;
    
    if (dangerTimer <= 0) {
      // Quá 5s - trừ 5 điểm
      setTotalScore(prev => Math.max(0, prev - 5));
      setErrorHistory(prev => [...prev, {
        id: 'qua_5s_chua_dung_xe',
        name: 'Quá 5s chưa dừng được xe',
        points: -5,
        examId: 'danger',
        timestamp: Date.now(),
      }]);
    }
    setDangerErrors(prev => ({ ...prev, stopped: true }));
  }, [dangerTimer, dangerErrors.stopped]);

  // Xử lý tuân thủ tín hiệu khẩn cấp
  const handleDangerSignal = useCallback(() => {
    if (dangerErrors.signal) return;
    setDangerErrors(prev => ({ ...prev, signal: true }));
  }, [dangerErrors.signal]);

  // Hoàn thành bài khẩn cấp
  const handleDangerComplete = useCallback(() => {
    if (dangerTimerRef.current) {
      clearInterval(dangerTimerRef.current);
      dangerTimerRef.current = null;
    }
    
    let penalty = 0;
    const newErrors = [];
    
    // Nếu chưa dừng xe
    if (!dangerErrors.stopped) {
      penalty += 5;
      newErrors.push({
        id: 'qua_5s_chua_dung_xe',
        name: 'Quá 5s chưa dừng được xe',
        points: -5,
        examId: 'danger',
        timestamp: Date.now(),
      });
    }
    
    // Nếu không tuân thủ tín hiệu
    if (!dangerErrors.signal) {
      penalty += 5;
      newErrors.push({
        id: 'khong_tuan_thu_tin_hieu',
        name: 'Không tuân thủ tín hiệu khẩn cấp',
        points: -5,
        examId: 'danger',
        timestamp: Date.now(),
      });
      if (DANGER_SITUATION?.rules?.[1]?.sound) {
        playSound(DANGER_SITUATION.rules[1].sound);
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
          onPress: () => handleDisqualify('Giám khảo truất quyền', 'ban_bi_truat_quyen_thi.wav'),
        },
      ]
    );
  }, [handleDisqualify]);

  const handleDisqualify = useCallback((reason, failSound) => {
    if (isDisqualified) return;
    
    setIsDisqualified(true);
    setDisqualifyReason(reason);
    setTotalScore(0); // Reset điểm về 0 khi bị truất quyền
    
    clearQueue();
    stopSound();
    
    // Phát âm thanh lỗi nếu có, sau đó show màn hình kết quả
    if (failSound) {
      playSound(failSound, () => {
        setShowResultScreen(true);
      });
    } else {
      setShowResultScreen(true);
    }
  }, [isDisqualified]);

  const handleSuccessAction = useCallback(() => {
    if (successActionPressed || isDisqualified) return;
    
    setSuccessActionPressed(true);
    if (currentExam?.successAction?.sound) {
      playSound(currentExam.successAction.sound);
    }
  }, [successActionPressed, isDisqualified, currentExam]);

  const handleError = useCallback((error, isExamError = false) => {
    if (isDisqualified || !isStarted) return;
    
    // Nếu đã ấn successAction thì disable tất cả lỗi bài tập (trừ lỗi có ignoreSuccessAction)
    if (isExamError && successActionPressed && !error.ignoreSuccessAction) return;

    // Nếu là lỗi bài tập và đã được ấn rồi thì không cho ấn nữa (trừ lỗi repeatable)
    if (isExamError && !error.repeatable) {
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
    const newScore = totalScore + error.points;
    const shouldDisqualify = newScore < disqualifyScore;
    
    // Set điểm mới (giữ nguyên điểm, không về 0 - chỉ truất quyền mới về 0)
    setTotalScore(newScore);
    
    if (error.sound) {
      // Phát sound lỗi, sau đó check truất quyền
      playSound(error.sound, () => {
        if (shouldDisqualify && !isDisqualified) {
          handleDisqualify(`Điểm dưới ${disqualifyScore} (${newScore} điểm)`, 'ban_bi_truat_quyen_thi.wav');
        }
      });
    } else if (shouldDisqualify && !isDisqualified) {
      // Không có sound lỗi, truất quyền ngay
      handleDisqualify(`Điểm dưới ${disqualifyScore} (${newScore} điểm)`, 'ban_bi_truat_quyen_thi.wav');
    }
  }, [isDisqualified, isStarted, currentExam, disqualifyScore, handleDisqualify, totalScore, pressedExamErrors]);

  const endExam = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    
    const passed = totalScore >= passScore && !isDisqualified;
    
    if (passed) {
      playSound('chuc_mung_ban_da_hoan_thanh_bai_thi.wav');
    }
    
    // Chuyển đến màn hình kết quả
    setShowResultScreen(true);
  }, [totalScore, isDisqualified, passScore]);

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
              <Text style={styles.infoLabel}>Hạng GPLX:</Text>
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
            style={styles.startButton} 
            onPress={startExam}
          >
            <Text style={styles.startButtonText}>VÀO THI</Text>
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
    const passed = totalScore >= passScore && !isDisqualified;
    
    return (
      <View style={styles.container}>
        <View style={styles.headerContainer}>
          <View style={[styles.headerContent, {marginTop: insets.top}]}>
            <LogoText height={24} />
          </View>
        </View>

        <ScrollView style={styles.scrollContainer} bounces={false}>
          <View style={styles.resultContent}>
            <View style={[styles.resultHeaderCard, passed && styles.resultHeaderCardPass]}>
              <Text style={[styles.resultTitle, passed && styles.resultTitlePass]}>{passed ? '🎉 ĐẠT' : '❌ TRƯỢT'}</Text>
              {!passed && disqualifyReason ? (
                <Text style={styles.resultReason}>{disqualifyReason}</Text>
              ) : null}
            </View>

            <View style={styles.resultStatsRow}>
              <View style={styles.resultStatBox}>
                <Text style={styles.resultStatLabel}>Tổng điểm</Text>
                <Text style={passed ? styles.resultStatValuePass : styles.resultStatValueFail}>{totalScore}/100</Text>
              </View>
              <View style={styles.resultStatBox}>
                <Text style={styles.resultStatLabel}>Thời gian</Text>
                <Text style={styles.resultStatValue}>{formatTime(totalTimeElapsed)}</Text>
              </View>
            </View>

            <View style={styles.resultErrorsCard}>
              <Text style={styles.resultErrorsTitle}>Các lỗi mắc phải ({errorHistory.length})</Text>
              
              {errorHistory.map((err, idx) => {
                const exam = exams.find(e => e.id === err.examId) || { name: err.examId === 'danger' ? 'Tình huống nguy hiểm' : `Bài ${err.examId}` };
                
                return (
                  <View key={`${err.id}-${idx}`} style={styles.resultErrorItem}>
                    <View style={styles.resultErrorInfo}>
                      <Text style={styles.resultErrorExam}>{exam.name}</Text>
                      <Text style={styles.resultErrorName}>{err.name}</Text>
                    </View>
                    <Text style={styles.resultErrorPoints}>{err.points}</Text>
                  </View>
                );
              })}
              
              {errorHistory.length === 0 && (
                <Text style={styles.resultNoErrors}>Không có lỗi ghi nhận</Text>
              )}
            </View>
          </View>
        </ScrollView>

        <View style={[styles.resultButtonsContainer, {paddingBottom: insets.bottom + 10}]}>
          <TouchableOpacity style={styles.resultRetryButton} onPress={startExam}>
            <Text style={styles.resultRetryButtonText}>Thi lại</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.resultExitButton} onPress={() => navigation?.goBack?.()}>
            <Text style={styles.resultExitButtonText}>Thoát</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (showNextExamPreview) {
    // isFirstExamPreview là state, xác định đây là preview bài 1 lần đầu hay không
    const previewExam = isFirstExamPreview ? exams[0] : exams[currentExamIndex + 1];
    const previewIndex = isFirstExamPreview ? 0 : currentExamIndex + 1;
    const previewHasTimer = previewExam?.timerType !== TIMER_TYPE.NO_TIMER;
    
    // Nếu không có bài tiếp theo, kết thúc bài thi
    if (!previewExam && !isFirstExamPreview) {
      endExam();
      return null;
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
            <View style={(isFirstExamPreview && previewHasTimer) ? styles.statBoxTopSmall : styles.statBoxTop}>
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
                {formatTime(totalTimeElapsed)}
              </Text>
            </View>
            {isFirstExamPreview && previewHasTimer && (
              <View style={styles.statBoxTop}>
                <Text style={styles.statLabel}>Thời gian bài</Text>
                <Text style={[
                  styles.statValueTime,
                  examElapsedTime >= (previewExam?.duration - 10) && examElapsedTime < previewExam?.duration && styles.statValueWarning,
                  examElapsedTime >= previewExam?.duration && styles.statValueFail,
                ]}>
                  {formatTime(examElapsedTime)}
                </Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.examNavWrapper}>
          <View style={styles.examNavContainer}>
            {examNavItems.map((navItem, navIdx) => {
              const isCurrent = navItem.indices.includes(previewIndex);
              const isKC = navItem.isKhanCap;
              const isKCBlinking = isKC && (isDangerPending || showDangerScreen);
              return (
                <View key={navIdx} style={styles.examNavItem}>
                  <Animated.Text style={[
                    styles.examNavText,
                    isCurrent && styles.examNavTextCurrent,
                    isKC && styles.examNavTextKC,
                    isKCBlinking && {opacity: blinkKCAnim},
                  ]}>
                    {navItem.abbr}
                  </Animated.Text>
                  <Animated.View style={[
                    styles.radioOuter, 
                    isKC && styles.radioOuterKC,
                    isKCBlinking && {opacity: blinkKCAnim},
                  ]}>
                    {isCurrent ? (
                      <Animated.View style={[styles.radioInnerCurrent, {opacity: blinkAnim}]} />
                    ) : isKCBlinking ? (
                      <View style={styles.radioInnerKC} />
                    ) : (
                      <View style={styles.radioInnerEmpty} />
                    )}
                  </Animated.View>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.previewContent}>
          <View style={styles.previewCard}>
            <Text style={styles.previewLabel}>{isFirstExamPreview ? 'Bài thi:' : 'Bài thi tiếp theo:'}</Text>
            <Text style={styles.previewExamName}>{previewExam?.name}</Text>
            <Text style={styles.previewProgress}>{previewIndex + 1}/{exams.length}</Text>
          </View>

          {/* Tạm thời ẩn nút tình huống nguy hiểm
          {!isDangerPlayed && !isFirstExamPreview && (
            <TouchableOpacity 
              style={styles.dangerButton} 
              onPress={handleDangerSituation}
            >
              <Text style={styles.dangerButtonText}>🚨 Vào bài tình huống nguy hiểm</Text>
            </TouchableOpacity>
          )}
          */}

          <TouchableOpacity 
            style={styles.continueButton} 
            onPress={isFirstExamPreview ? goToFirstExam : goToNextExam}
          >
            <Text style={styles.continueButtonText}>Vào bài</Text>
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
                {formatTime(totalTimeElapsed)}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.dangerContent}>
          <View style={styles.dangerCard}>
            <Text style={styles.dangerTitle}>🚨 Tình huống khẩn cấp</Text>
            <Text style={styles.dangerSubtitle}>Thí sinh cần thực hiện các thao tác sau:</Text>
          </View>

          <View style={styles.dangerActionsContainer}>
            <TouchableOpacity
              style={[
                styles.dangerActionItem,
                dangerErrors.stopped && styles.dangerActionDone,
                !dangerErrors.stopped && dangerTimer <= 0 && styles.dangerActionFail,
              ]}
              onPress={handleDangerStopped}
              disabled={dangerErrors.stopped}
            >
              <View style={styles.dangerActionContent}>
                <Text style={styles.dangerActionTitle}>
                  {dangerErrors.stopped ? '✓' : '1.'} Dừng xe
                </Text>
                <Text style={styles.dangerActionDesc}>Trong vòng 5 giây</Text>
              </View>
              <View style={styles.dangerTimerBox}>
                <Text style={[
                  styles.dangerTimerText,
                  dangerTimer <= 0 && !dangerErrors.stopped && styles.dangerTimerFail,
                ]}>
                  {dangerErrors.stopped ? 'OK' : `${dangerTimer}s`}
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.dangerActionItem,
                dangerErrors.signal && styles.dangerActionDone,
              ]}
              onPress={handleDangerSignal}
              disabled={dangerErrors.signal}
            >
              <View style={styles.dangerActionContent}>
                <Text style={styles.dangerActionTitle}>
                  {dangerErrors.signal ? '✓' : '2.'} Tuân thủ tín hiệu khẩn cấp
                </Text>
                <Text style={styles.dangerActionDesc}>Bật đèn cảnh báo, quan sát</Text>
              </View>
              <View style={styles.dangerTimerBox}>
                <Text style={styles.dangerTimerText}>
                  {dangerErrors.signal ? 'OK' : '-5đ'}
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
          <View style={hasTimer ? styles.statBoxTopSmall : styles.statBoxTop}>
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
              {formatTime(totalTimeElapsed)}
            </Text>
          </View>
          {hasTimer && (
            <View style={styles.statBoxTop}>
              <Text style={styles.statLabel}>Thời gian bài</Text>
              <Text style={[
                styles.statValueTime,
                examElapsedTime >= (currentExam?.duration - 10) && examElapsedTime < currentExam?.duration && styles.statValueWarning,
                examElapsedTime >= currentExam?.duration && styles.statValueFail,
              ]}>
                {formatTime(examElapsedTime)}
              </Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.examNavWrapper}>
        <View style={styles.examNavContainer}>
          {examNavItems.map((navItem, navIdx) => {
            const isCurrent = navItem.indices.includes(currentExamIndex);
            const isKC = navItem.isKhanCap;
            const isKCBlinking = isKC && (isDangerPending || showDangerScreen);
            return (
              <View key={navIdx} style={styles.examNavItem}>
                <Animated.Text style={[
                  styles.examNavText,
                  isCurrent && styles.examNavTextCurrent,
                  isKC && styles.examNavTextKC,
                  isKCBlinking && {opacity: blinkKCAnim},
                ]}>
                  {navItem.abbr}
                </Animated.Text>
                <Animated.View style={[
                  styles.radioOuter, 
                  isKC && styles.radioOuterKC,
                  isKCBlinking && {opacity: blinkKCAnim},
                ]}>
                  {isCurrent ? (
                    <Animated.View style={[styles.radioInnerCurrent, {opacity: blinkAnim}]} />
                  ) : isKCBlinking ? (
                    <View style={styles.radioInnerKC} />
                  ) : (
                    <View style={styles.radioInnerEmpty} />
                  )}
                </Animated.View>
              </View>
            );
          })}
        </View>
      </View>

      <ScrollView style={styles.scrollContainer} bounces={false}>
        <SafeAreaView>
          <View style={styles.content}>

            <View style={styles.examHeaderRow}>
              <Text style={styles.examName}>{currentExam?.name}</Text>
              <Text style={styles.examProgress}>{currentExamIndex + 1}/{exams.length}</Text>
            </View>

            {currentExam?.successAction && (
              <TouchableOpacity
                style={[
                  styles.successActionButton,
                  (isDisqualified || successActionPressed) && styles.successActionButtonPressed,
                ]}
                onPress={handleSuccessAction}
                disabled={isDisqualified || successActionPressed}
              >
                <Text style={[
                  styles.successActionText,
                  successActionPressed && styles.successActionTextPressed,
                ]}>
                  {successActionPressed ? '✓ ' : ''}{currentExam.successAction.name}
                </Text>
              </TouchableOpacity>
            )}

            {currentExam?.errors?.length > 0 && (
              <View style={styles.errorCard}>
                <View style={styles.errorHeader}>
                  <Text style={styles.errorTitle}>Lỗi bài thi</Text>
                </View>
                <View style={styles.errorItemsContainer}>
                  {currentExam.errors.map((error) => {
                    const errorKey = `${currentExam.id}_${error.id}`;
                    const isPressed = pressedExamErrors[errorKey];
                    // Disable nếu đã truất quyền
                    // Nếu repeatable thì không disable khi đã ấn
                    // Nếu ignoreSuccessAction thì không disable khi đã ấn successAction
                    const disabledByPressed = isPressed && !error.repeatable;
                    const disabledBySuccess = successActionPressed && !error.ignoreSuccessAction;
                    const isButtonDisabled = isDisqualified || disabledByPressed || disabledBySuccess;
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
          </View>
        </SafeAreaView>
      </ScrollView>

      <View style={[styles.bottomButtonsContainer, {paddingBottom: insets.bottom + 10}]}>
        <View style={styles.commonErrorsRow}>
          {COMMON_ERRORS.map((error) => {
            const isButtonDisabled = isDisqualified;
            return (
              <TouchableOpacity
                key={error.id}
                style={[
                  styles.commonErrorButton,
                  isButtonDisabled && styles.commonErrorButtonDisabled,
                ]}
                onPress={() => handleError(error, false)}
                disabled={isButtonDisabled}
              >
                <Text style={[
                  styles.commonErrorButtonText,
                  isButtonDisabled && styles.buttonTextDisabled,
                ]}>{error.name}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
        
        <View style={styles.bottomMainButtons}>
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
              <Text style={[styles.buttonPassText, isDisqualified && styles.buttonTextDisabled]}>Kết thúc bài thi</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity 
              style={styles.buttonPass} 
              onPress={endExam}
            >
              <Text style={styles.buttonPassText}>Kết thúc bài thi</Text>
            </TouchableOpacity>
          )}
        </View>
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
    paddingHorizontal: 15,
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
  },
  examNavItem: {
    alignItems: 'center',
    width: 27,
  },
  examNavText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#9ca3af',
    marginBottom: 5,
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
  radioOuterKC: {
    borderColor: '#f59e0b',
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
  radioInnerKC: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#f59e0b',
  },
  examNavTextKC: {
    color: '#f59e0b',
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
  successActionButtonPressed: {
    backgroundColor: '#bbf7d0',
    borderColor: '#16a34a',
  },
  successActionText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#16a34a',
  },
  successActionTextPressed: {
    color: '#15803d',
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
    paddingHorizontal: 15,
    paddingTop: 10,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  commonErrorsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  commonErrorButton: {
    flex: 1,
    backgroundColor: '#fef3c7',
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#f59e0b',
  },
  commonErrorButtonText: {
    color: '#92400e',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  commonErrorButtonDisabled: {
    backgroundColor: '#e5e7eb',
    borderColor: '#d1d5db',
    opacity: 0.6,
  },
  bottomMainButtons: {
    flexDirection: 'row',
    gap: 10,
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
  // Result screen styles
  resultContent: {
    padding: 20,
  },
  resultHeaderCard: {
    backgroundColor: '#fef2f2',
    borderRadius: 15,
    padding: 25,
    marginBottom: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  resultHeaderCardPass: {
    backgroundColor: '#ecfdf5',
    borderColor: '#a7f3d0',
  },
  resultTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.mainTabExamRed,
    marginBottom: 10,
  },
  resultTitlePass: {
    color: '#10b981',
  },
  resultReason: {
    fontSize: 16,
    color: '#991b1b',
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
  resultExamErrorGroup: {
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: 10,
  },
  resultExamName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3b82f6',
    marginBottom: 8,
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

export default AdminSaHinhExam;
