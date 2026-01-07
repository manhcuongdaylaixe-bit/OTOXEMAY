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
import {trackTeacherGradingCompletion} from '@services/reviewService';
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
  AppState,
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
  const [dangerSoundPlaying, setDangerSoundPlaying] = useState(false); // Sound đang phát
  const [dangerBrakeTimer, setDangerBrakeTimer] = useState(3); // Timer 3s cho phanh
  const [dangerSignalTimer, setDangerSignalTimer] = useState(5); // Timer 5s cho bật tín hiệu
  const [dangerBrakePressed, setDangerBrakePressed] = useState(false); // Đã ấn phanh
  const [dangerSignalOnPressed, setDangerSignalOnPressed] = useState(false); // Đã ấn bật tín hiệu
  const [dangerSignalOffPressed, setDangerSignalOffPressed] = useState(false); // Đã ấn lỗi tắt tín hiệu
  const [dangerBrakeFailed, setDangerBrakeFailed] = useState(false); // Đã bị trừ điểm phanh
  const [dangerSignalOnFailed, setDangerSignalOnFailed] = useState(false); // Đã bị trừ điểm tín hiệu
  const [successActionPressed, setSuccessActionPressed] = useState(false);
  const [showResultScreen, setShowResultScreen] = useState(false);
  const [examElapsedTime, setExamElapsedTime] = useState(0);
  const [startSoundPlaying, setStartSoundPlaying] = useState(false); // Sound "VÀO THI" đang phát
  const [introSoundPlaying, setIntroSoundPlaying] = useState(true); // Sound intro đang phát
  const [completedExamIndices, setCompletedExamIndices] = useState([]); // Danh sách index các bài đã hoàn thành
  const [dangerCompleted, setDangerCompleted] = useState(false); // Bài khẩn cấp đã hoàn thành

  const timerRef = useRef(null);
  const dangerBrakeTimerRef = useRef(null);
  const dangerSignalTimerRef = useRef(null);
  const dangerCountdownRef = useRef(null);
  const backgroundTimeRef = useRef(null); // Thời điểm vào background
  const appStateRef = useRef(AppState.currentState);
  const blinkAnim = useRef(new Animated.Value(1)).current;
  const blinkKCAnim = useRef(new Animated.Value(1)).current; // Animation riêng cho KC
  const examNavScrollRef = useRef(null);
  const ITEM_WIDTH = 28; // width của mỗi examNavItem
  const screenWidth = Dimensions.get('window').width;
  const currentExam = exams[currentExamIndex];
  const hasTimer = currentExam?.timerType !== TIMER_TYPE.NO_TIMER;
  
  // Tìm index của bài mà sau đó sẽ có khẩn cấp
  const dangerAfterExamIndex = exams.findIndex(e => e.id === dangerAfterExamId);

  // Tạo danh sách examNav theo thứ tự cố định: ST, CW, SL, D, T, P, Z, S, RA, GE, CR, FI
  const NGA_TU_IDS = [5, 7, 9, 13]; // ID của 4 bài qua ngã tư
  
  // Thứ tự cố định của examNav theo ảnh
  const EXAM_NAV_ORDER = [
    { abbr: 'ST', examId: 1 },      // 1. Xuất phát
    { abbr: 'CW', examId: 2 },      // 2. Dừng xe nhường đường
    { abbr: 'SL', examId: 3 },      // 3. Dừng khởi hành ngang dốc
    { abbr: 'D', isKhanCap: true }, // 4. Nguy hiểm (Danger)
    { abbr: 'T', examId: 8 },       // 5. Ghép dọc
    { abbr: 'P', examId: 12 },      // 6. Ghép ngang
    { abbr: 'Z', examId: 4 },       // 7. Qua vệt bánh xe
    { abbr: 'S', examId: 6 },       // 8. Đường vòng quanh co
    { abbr: 'RA', examId: 10 },     // 9. Đường sắt
    { abbr: 'GE', examId: 11 },     // 10. Thay đổi số
    { abbr: 'CR', isNgaTu: true },  // 11. Qua ngã tư (gộp 4 lần)
    { abbr: 'FI', examId: 14 },     // 12. Kết thúc
  ];
  
  const examNavItems = React.useMemo(() => {
    return EXAM_NAV_ORDER.map(navItem => {
      if (navItem.isKhanCap) {
        return { abbr: navItem.abbr, indices: [], isKhanCap: true };
      }
      if (navItem.isNgaTu) {
        // Gộp các bài ngã tư
        const indices = exams
          .map((exam, idx) => NGA_TU_IDS.includes(exam.id) ? idx : -1)
          .filter(idx => idx !== -1);
        return { abbr: navItem.abbr, indices, isNgaTu: true };
      }
      // Bài thường
      const examIdx = exams.findIndex(e => e.id === navItem.examId);
      return { abbr: navItem.abbr, indices: examIdx >= 0 ? [examIdx] : [], isNgaTu: false };
    });
  }, [exams]);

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
  }, [blinkAnim, currentExamIndex, showNextExamPreview, showDangerScreen]);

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
      if (dangerBrakeTimerRef.current) clearInterval(dangerBrakeTimerRef.current);
      if (dangerSignalTimerRef.current) clearInterval(dangerSignalTimerRef.current);
      if (dangerCountdownRef.current) clearInterval(dangerCountdownRef.current);
      stopSound();
    };
  }, []);

  // Xử lý khi app vào background/foreground - cộng thêm thời gian đã trôi qua
  useEffect(() => {
    const handleAppStateChange = (nextAppState) => {
      if (appStateRef.current.match(/active/) && nextAppState.match(/inactive|background/)) {
        // App vào background - lưu thời điểm
        backgroundTimeRef.current = Date.now();
      } else if (appStateRef.current.match(/inactive|background/) && nextAppState === 'active') {
        // App quay lại foreground - tính thời gian đã trôi qua
        if (backgroundTimeRef.current && isStarted && !showResultScreen) {
          const elapsedSeconds = Math.floor((Date.now() - backgroundTimeRef.current) / 1000);
          if (elapsedSeconds > 0) {
            setTotalTimeElapsed(prev => prev + elapsedSeconds);
            // Cũng cộng thêm cho thời gian bài thi nếu đang có timer
            if (hasTimer && !showDangerScreen && !isDisqualified && (!showNextExamPreview || isFirstExamPreview)) {
              setExamElapsedTime(prev => prev + elapsedSeconds);
            }
          }
          backgroundTimeRef.current = null;
        }
      }
      appStateRef.current = nextAppState;
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription?.remove();
  }, [isStarted, showResultScreen, hasTimer, showDangerScreen, isDisqualified, showNextExamPreview, isFirstExamPreview]);

  useEffect(() => {
    setIntroSoundPlaying(true);
    playSound('Intro_Otoxemay.mp3', () => {
      setIntroSoundPlaying(false);
    });
  }, []);

  // Phát âm thanh kết quả khi show màn hình kết quả
  useEffect(() => {
    if (showResultScreen) {
      const passed = totalScore >= passScore && !isDisqualified;
      if (passed) {
        playSound('ban_da_thi_dat_phan_thi_sat_hach_lai_xe_trong_hinh.wav');
      } else {
        playSound('ban_da_thi_truot_ban_can_luyen_tap_them.wav');
      }
      // Track teacher grading completion for in-app review
      trackTeacherGradingCompletion();
    }
  }, [showResultScreen, totalScore, passScore, isDisqualified]);

  // Tự động trừ điểm khi timer phanh về 0 mà chưa ấn
  useEffect(() => {
    if (showDangerScreen && dangerBrakeTimer === 0 && !dangerBrakePressed && !dangerBrakeFailed && dangerSoundPlaying) {
      setTotalScore(prev => prev - 10);
      setErrorHistory(prev => [...prev, {
        id: 'khong_phanh_3s',
        name: 'Không phanh dừng xe trong 3 giây',
        points: -10,
        examId: 'danger',
        timestamp: Date.now(),
      }]);
      // Đánh dấu đã bị trừ điểm
      setDangerBrakeFailed(true);
    }
  }, [dangerBrakeTimer, dangerBrakePressed, dangerBrakeFailed, showDangerScreen, dangerSoundPlaying]);

  // Tự động trừ điểm khi timer tín hiệu về 0 mà chưa ấn
  useEffect(() => {
    if (showDangerScreen && dangerSignalTimer === 0 && !dangerSignalOnPressed && !dangerSignalOnFailed && dangerSoundPlaying) {
      setTotalScore(prev => prev - 10);
      setErrorHistory(prev => [...prev, {
        id: 'khong_bat_tin_hieu_5s',
        name: 'Không bật tín hiệu nguy hiểm trong 5 giây',
        points: -10,
        examId: 'danger',
        timestamp: Date.now(),
      }]);
      // Đánh dấu đã bị trừ điểm
      setDangerSignalOnFailed(true);
    }
  }, [dangerSignalTimer, dangerSignalOnPressed, dangerSignalOnFailed, showDangerScreen, dangerSoundPlaying]);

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
        
        // Quá tổng thời gian quy định: cứ 3 giây trừ 1 điểm
        if (newTotal > totalTimeLimit && !isDisqualified) {
          const overTime = newTotal - totalTimeLimit;
          if (overTime > 0 && overTime % 3 === 0) {
            setTotalScore(prevScore => {
              const newScore = Math.max(0, prevScore - 1);
              // Check nếu điểm dưới ngưỡng đình chỉ (chế độ thi)
              if (newScore < disqualifyScore && disqualifyScore > 0) {
                // Đánh trượt - chuyển sang màn kết quả
                setTimeout(() => {
                  setShowResultScreen(true);
                }, 0);
              }
              return newScore;
            });
            setErrorHistory(prevErrors => [...prevErrors, {
              id: 'qua_tong_thoi_gian',
              name: 'Quá tổng thời gian (3s = -1đ)',
              points: -1,
              examId: 'total',
              timestamp: Date.now(),
            }]);
          }
        }
        
        return newTotal;
      });

      // Đếm xuôi thời gian bài thi - chạy cả khi showNextExamPreview với bài 1
      // KHÔNG chạy khi đang chờ bài nguy hiểm (isDangerPending)
      const shouldCountExamTime = hasTimer && !showDangerScreen && !isDisqualified && !isDangerPending && (!showNextExamPreview || isFirstExamPreview);
      
      if (shouldCountExamTime) {
        setExamElapsedTime((prev) => {
          const newTime = prev + 1;
          const duration = currentExam?.duration || 30;
          const warningTime = currentExam?.warningAt || 10; // Mặc định 10s = còn 10s = đã 20s
          
          // Bài 30s (xuất phát, ngã tư): Cảnh báo khi quá 20s - trừ 5đ
          if (currentExam?.timerType === TIMER_TYPE.COUNTDOWN_30S || currentExam?.timerType === TIMER_TYPE.COUNTDOWN_30S_FAIL) {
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
            
            // Hết giờ 30s - đình chỉ
            if (newTime >= duration) {
              handleDisqualify(`Hết thời gian ${currentExam.name}`, currentExam.sound?.fail);
            }
          }
          
          // Bài 2 phút: Trừ 5đ khi quá 2 phút lần đầu, sau đó cứ mỗi 2 phút tiếp theo trừ thêm 5đ
          if (currentExam?.timerType === TIMER_TYPE.COUNTDOWN_2MIN) {
            // Trừ điểm khi vừa vượt quá duration (lần đầu) hoặc cứ mỗi 120s sau đó
            if (newTime > duration && (newTime - duration) % 120 === 1) {
              if (currentExam.sound?.overtime) {
                playSound(currentExam.sound.overtime);
              }
              setTotalScore(prevScore => Math.max(0, prevScore - 5));
              setErrorHistory(prevErrors => [...prevErrors, {
                id: 'qua_2_phut',
                name: 'Quá 2 phút',
                points: -5,
                examId: currentExam?.id,
                timestamp: Date.now(),
              }]);
            }
          }

          return newTime;
        });
      }
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isStarted, isDisqualified, currentExamIndex, isWarningPlayed, showNextExamPreview, showDangerScreen, isDangerPending, hasTimer, showResultScreen, currentExam]);

  const startExam = useCallback(() => {
    // Phát âm thanh bắt đầu bài thi
    playSound('bai_thi_sat_hach_lai_xe_bat_dau.wav');
    
    // Bắt đầu thi ngay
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
    setDangerSoundPlaying(false);
    setDangerBrakeTimer(3);
    setDangerSignalTimer(5);
    setDangerBrakePressed(false);
    setDangerSignalOnPressed(false);
    setDangerSignalOffPressed(false);
    setDangerBrakeFailed(false);
    setDangerSignalOnFailed(false);
    setShowDangerScreen(false); // Reset màn danger
    setCompletedExamIndices([]);
    setDangerCompleted(false);
    setIsWarningPlayed(false);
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

  // Trigger màn hình khẩn cấp - show ngay và phát sound
  const triggerDangerScreen = useCallback(() => {
    setIsDangerPending(false);
    setIsDangerPlayed(true);
    setShowDangerScreen(true);
    setShowNextExamPreview(false); // Ẩn màn preview nếu đang hiện
    setDangerSoundPlaying(true);
    setDangerSignalOffPressed(false);
    
    // Phát sound khẩn cấp với callback khi kết thúc
    if (DANGER_SITUATION?.sound) {
      playSound(DANGER_SITUATION.sound, () => {
        setDangerSoundPlaying(false);
      });
    }
  }, []);

  const showNextExamInfo = useCallback(() => {
    // Đánh dấu bài hiện tại đã hoàn thành
    setCompletedExamIndices(prev => {
      if (!prev.includes(currentExamIndex)) {
        return [...prev, currentExamIndex];
      }
      return prev;
    });
    
    // Kiểm tra nếu bài hiện tại là bài cấu hình cho khẩn cấp và chưa chơi khẩn cấp
    if (currentExam?.id === dangerAfterExamId && !isDangerPlayed && !isDangerPending) {
      // Bắt đầu countdown 5s cho khẩn cấp - KHÔNG show preview
      startDangerCountdown();
      return; // Không show preview, sẽ show màn countdown riêng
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

  // Xử lý ấn nút Phanh dừng xe
  const handleDangerBrake = useCallback(() => {
    if (dangerBrakePressed || !dangerSoundPlaying || isDisqualified) return;
    
    setDangerBrakePressed(true);
    // Clear timer phanh
    if (dangerBrakeTimerRef.current) {
      clearInterval(dangerBrakeTimerRef.current);
      dangerBrakeTimerRef.current = null;
    }
  }, [dangerBrakePressed, dangerSoundPlaying, isDisqualified]);

  // Xử lý ấn nút Bật tín hiệu nguy hiểm
  const handleDangerSignalOn = useCallback(() => {
    if (dangerSignalOnPressed || !dangerSoundPlaying || isDisqualified) return;
    
    setDangerSignalOnPressed(true);
    // Clear timer tín hiệu
    if (dangerSignalTimerRef.current) {
      clearInterval(dangerSignalTimerRef.current);
      dangerSignalTimerRef.current = null;
    }
  }, [dangerSignalOnPressed, dangerSoundPlaying, isDisqualified]);

  // Xử lý ấn nút lỗi "Không tuân thủ tín hiệu khẩn cấp"
  const handleDangerSignalOffError = useCallback(() => {
    if (dangerSignalOffPressed || isDisqualified) return;
    
    setDangerSignalOffPressed(true);
    
    // Phát âm thanh lỗi
    playSound('khong_tuan_thu_dung_tin_hieu_khan_cap.wav');
    
    setTotalScore(prev => prev - 10);
    setErrorHistory(prev => [...prev, {
      id: 'khong_tuan_thu_tin_hieu_khan_cap',
      name: 'Không tuân thủ tín hiệu khẩn cấp',
      points: -10,
      examId: 'danger',
      timestamp: Date.now(),
    }]);
  }, [dangerSignalOffPressed, isDisqualified]);

  // Hoàn thành bài nguy hiểm
  const handleDangerComplete = useCallback(() => {
    if (isDisqualified) return;
    
    // Clear all timers
    if (dangerBrakeTimerRef.current) {
      clearInterval(dangerBrakeTimerRef.current);
      dangerBrakeTimerRef.current = null;
    }
    if (dangerSignalTimerRef.current) {
      clearInterval(dangerSignalTimerRef.current);
      dangerSignalTimerRef.current = null;
    }
    
    setShowDangerScreen(false);
    setDangerCompleted(true); // Đánh dấu bài khẩn cấp đã hoàn thành
    
    // Chuyển sang màn preview bài tiếp theo (không vào thẳng bài)
    const nextIndex = currentExamIndex + 1;
    if (nextIndex >= exams.length) {
      endExam();
    } else {
      // Show preview bài tiếp theo
      setShowNextExamPreview(true);
      const nextExam = exams[nextIndex];
      if (nextExam?.sound?.start) {
        playSound(nextExam.sound.start);
      }
    }
  }, [isDisqualified, currentExamIndex, exams, endExam]);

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
      setPressedExamErrors(prev => {
        const updated = {...prev, [errorKey]: true};
        
        // Nếu lỗi này có exclusiveGroup, đánh dấu tất cả lỗi cùng group và successAction bị disabled
        if (error.exclusiveGroup) {
          const groupKey = `${currentExam?.id}_exclusiveGroup_${error.exclusiveGroup}`;
          updated[groupKey] = true;
        }
        
        return updated;
      });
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
    const shouldFail = newScore < disqualifyScore;
    
    // Set điểm mới (giữ nguyên điểm, không về 0 - chỉ truất quyền mới về 0)
    setTotalScore(newScore);
    
    if (error.sound) {
      // Phát sound lỗi, sau đó check điểm dưới ngưỡng
      playSound(error.sound, () => {
        if (shouldFail && !isDisqualified) {
          // Điểm dưới ngưỡng - chuyển sang màn kết quả (không truất quyền, giữ nguyên điểm)
          setShowResultScreen(true);
        }
      });
    } else if (shouldFail && !isDisqualified) {
      // Không có sound lỗi, chuyển màn kết quả ngay
      setShowResultScreen(true);
    }
  }, [isDisqualified, isStarted, currentExam, disqualifyScore, handleDisqualify, totalScore, pressedExamErrors]);

  const endExam = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    
    // Chuyển đến màn hình kết quả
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
            style={[styles.startButton, introSoundPlaying && styles.startButtonDisabled]} 
            onPress={startExam}
            disabled={introSoundPlaying}
          >
            <Text style={[styles.startButtonText, introSoundPlaying && styles.startButtonTextDisabled]}>VÀO THI</Text>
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

  // Màn hình chờ đếm ngược trước bài nguy hiểm
  if (isDangerPending) {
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

        <View style={styles.examNavWrapper}>
          <View style={styles.examNavContainer}>
            {examNavItems.map((navItem, navIdx) => {
              const isKC = navItem.isKhanCap;
              
              // Kiểm tra bài đã hoàn thành
              const isCompleted = navItem.isKhanCap 
                ? false 
                : navItem.indices.some(idx => completedExamIndices.includes(idx));
              
              return (
                <View key={navIdx} style={styles.examNavItem}>
                  <Text style={[
                    styles.examNavText,
                    isKC && styles.examNavTextKC,
                  ]}>
                    {navItem.abbr}
                  </Text>
                  <Animated.View style={[
                    styles.radioOuter, 
                    isKC && styles.radioOuterKC,
                    isKC && {opacity: blinkKCAnim},
                  ]}>
                    {isKC ? (
                      <View style={styles.radioInnerKC} />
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

        <View style={styles.previewContent}>
          <View style={styles.dangerCountdownCard}>
            <Text style={styles.dangerCountdownIcon}>🚨</Text>
            <Text style={styles.dangerCountdownTitle}>Tình huống nguy hiểm</Text>
            <Text style={styles.dangerCountdownNumber}>{dangerCountdown}</Text>
            <Text style={styles.dangerCountdownText}>Chuẩn bị...</Text>
          </View>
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
              
              // Kiểm tra bài đã hoàn thành
              const isCompleted = navItem.isKhanCap 
                ? dangerCompleted 
                : navItem.indices.some(idx => completedExamIndices.includes(idx));
              
              return (
                <View key={navIdx} style={styles.examNavItem}>
                  <Text style={[
                    styles.examNavText,
                    isKC && styles.examNavTextKC,
                  ]}>
                    {navItem.abbr}
                  </Text>
                  <View style={[
                    styles.radioOuter, 
                    isKC && styles.radioOuterKC,
                  ]}>
                    {isCompleted ? (
                      <View style={styles.radioInnerCompleted} />
                    ) : (
                      <View style={styles.radioInnerEmpty} />
                    )}
                  </View>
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
        </View>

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
            
            <TouchableOpacity 
              style={styles.buttonPass} 
              onPress={isFirstExamPreview ? goToFirstExam : goToNextExam}
            >
              <Text style={styles.buttonPassText}>
                Vào bài
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  // Màn hình tình huống nguy hiểm - tương tự các bài khác
  if (showDangerScreen) {
    // Xác định trạng thái các action button
    const brakeDisabled = dangerBrakePressed || !dangerSoundPlaying || isDisqualified;
    const signalOnDisabled = dangerSignalOnPressed || !dangerSoundPlaying || isDisqualified;
    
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

        <View style={styles.examNavWrapper}>
          <View style={styles.examNavContainer}>
            {examNavItems.map((navItem, navIdx) => {
              const isKC = navItem.isKhanCap;
              
              // Kiểm tra bài đã hoàn thành
              const isCompleted = navItem.isKhanCap 
                ? false // Danger đang thi nên chưa hoàn thành
                : navItem.indices.some(idx => completedExamIndices.includes(idx));
              
              return (
                <View key={navIdx} style={styles.examNavItem}>
                  <Text style={[
                    styles.examNavText,
                    isKC && styles.examNavTextCurrent,
                  ]}>
                    {navItem.abbr}
                  </Text>
                  <Animated.View style={[
                    styles.radioOuter,
                    isKC && {opacity: blinkAnim},
                  ]}>
                    {isKC ? (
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

        <ScrollView style={styles.scrollContainer} bounces={false}>
          <SafeAreaView>
            <View style={styles.content}>
              <View style={styles.examHeaderRow}>
                <Text style={styles.examName}>{DANGER_SITUATION.name}</Text>
              </View>

              {/* 1 Error Button - Không tuân thủ tín hiệu khẩn cấp */}
              <View style={styles.errorCard}>
                <View style={styles.errorHeader}>
                  <Text style={styles.errorTitle}>Lỗi bài thi</Text>
                </View>
                <View style={styles.errorItemsContainer}>
                  <TouchableOpacity
                    style={[
                      styles.errorItem,
                      (dangerSignalOffPressed || isDisqualified) && styles.errorItemDisabled,
                    ]}
                    onPress={handleDangerSignalOffError}
                    disabled={dangerSignalOffPressed || isDisqualified}
                  >
                    <Text style={[
                      styles.errorItemTitle,
                      dangerSignalOffPressed && styles.errorTextDisabled,
                    ]}>Không tuân thủ tín hiệu khẩn cấp</Text>
                    <View style={styles.errorScoreContainer}>
                      <Text style={[
                        styles.errorScoreText,
                        dangerSignalOffPressed && styles.errorTextDisabled,
                      ]}>
                        -10
                      </Text>
                    </View>
                  </TouchableOpacity>
                </View>
              </View>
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
            
            <TouchableOpacity 
              style={[styles.buttonPass, isDisqualified && styles.buttonDisabled]} 
              onPress={handleDangerComplete}
              disabled={isDisqualified}
            >
              <Text style={[styles.buttonPassText, isDisqualified && styles.buttonTextDisabled]}>Kết thúc bài thi</Text>
            </TouchableOpacity>
          </View>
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
            
            // Kiểm tra bài đã hoàn thành
            const isCompleted = navItem.isKhanCap 
              ? dangerCompleted 
              : navItem.indices.some(idx => completedExamIndices.includes(idx));
            
            // Với CR (ngã tư): nếu đã có bài hoàn thành và đang thi bài ngã tư khác thì nhấp nháy
            const shouldBlink = isCurrent || (navItem.isNgaTu && isCompleted && isCurrent);
            
            return (
              <View key={navIdx} style={styles.examNavItem}>
                <Text style={[
                  styles.examNavText,
                  isKC && styles.examNavTextKC,
                  isKCBlinking && {opacity: 0.5},
                ]}>
                  {navItem.abbr}
                </Text>
                <Animated.View style={[
                  styles.radioOuter, 
                  isKC && styles.radioOuterKC,
                  isKCBlinking && {opacity: blinkKCAnim},
                ]}>
                  {isCompleted && !isCurrent ? (
                    <View style={styles.radioInnerCompleted} />
                  ) : shouldBlink ? (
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

            {currentExam?.errors?.length > 0 && (
              <View style={styles.errorCard}>
                <View style={styles.errorHeader}>
                  <Text style={styles.errorTitle}>Lỗi bài thi</Text>
                </View>
                <View style={styles.errorItemsContainer}>
                  {currentExam.errors.map((error) => {
                    const errorKey = `${currentExam.id}_${error.id}`;
                    const isPressed = pressedExamErrors[errorKey];
                    // Kiểm tra nếu có lỗi cùng exclusiveGroup đã được ấn
                    const exclusiveGroupKey = error.exclusiveGroup ? `${currentExam.id}_exclusiveGroup_${error.exclusiveGroup}` : null;
                    const disabledByExclusiveGroup = exclusiveGroupKey && pressedExamErrors[exclusiveGroupKey] && !isPressed;
                    // Disable nếu đã truất quyền
                    // Nếu repeatable thì không disable khi đã ấn
                    // Nếu ignoreSuccessAction thì không disable khi đã ấn successAction
                    const disabledByPressed = isPressed && !error.repeatable;
                    const disabledBySuccess = successActionPressed && !error.ignoreSuccessAction;
                    const isButtonDisabled = isDisqualified || disabledByPressed || disabledBySuccess || disabledByExclusiveGroup;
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
                          error.disqualify && {paddingRight: 45},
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
        {currentExam?.successAction && (() => {
          // Kiểm tra nếu có lỗi thuộc exclusiveGroup 'position' đã được ấn thì disable successAction
          const positionGroupKey = `${currentExam.id}_exclusiveGroup_position`;
          const disabledByExclusiveGroup = pressedExamErrors[positionGroupKey];
          const isSuccessDisabled = isDisqualified || successActionPressed || disabledByExclusiveGroup;
          
          return (
            <TouchableOpacity
              style={[
                styles.successActionButton,
                (successActionPressed) && styles.successActionButtonPressed,
                (disabledByExclusiveGroup && !successActionPressed) && styles.successActionButtonDisabled,
              ]}
              onPress={handleSuccessAction}
              disabled={isSuccessDisabled}
            >
              <Text style={[
                styles.successActionText,
                successActionPressed && styles.successActionTextPressed,
                (disabledByExclusiveGroup && !successActionPressed) && styles.successActionTextDisabled,
              ]}>
                {successActionPressed ? '✓ ' : ''}{currentExam.successAction.name}
              </Text>
            </TouchableOpacity>
          );
        })()}
        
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
          
          {(() => {
            // 4 bài ngã tư (id: 5, 7, 9, 13) không cần disable button Kết thúc bài thi
            const isNgaTuExam = NGA_TU_IDS.includes(currentExam?.id);
            const shouldDisableBySuccessAction = !isNgaTuExam && currentExam?.successAction && !successActionPressed && !Object.keys(pressedExamErrors).some(k => k.startsWith(`${currentExam?.id}_`));
            
            return currentExamIndex < exams.length - 1 ? (
              <TouchableOpacity 
                style={[styles.buttonPass, (isDisqualified || shouldDisableBySuccessAction) && styles.buttonDisabled]} 
                onPress={showNextExamInfo}
                disabled={isDisqualified || shouldDisableBySuccessAction}
              >
                <Text style={[styles.buttonPassText, (isDisqualified || shouldDisableBySuccessAction) && styles.buttonTextDisabled]}>Kết thúc bài thi</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity 
                style={[styles.buttonPass, shouldDisableBySuccessAction && styles.buttonDisabled]} 
                onPress={endExam}
                disabled={shouldDisableBySuccessAction}
              >
                <Text style={[styles.buttonPassText, shouldDisableBySuccessAction && styles.buttonTextDisabled]}>Kết thúc bài thi</Text>
              </TouchableOpacity>
            );
          })()}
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
  dangerCountdownCard: {
    backgroundColor: '#fef2f2',
    borderRadius: 15,
    padding: 30,
    marginBottom: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ef4444',
  },
  dangerCountdownIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  dangerCountdownTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#dc2626',
    marginBottom: 16,
  },
  dangerCountdownNumber: {
    fontSize: 72,
    fontWeight: 'bold',
    color: '#dc2626',
    marginBottom: 8,
  },
  dangerCountdownText: {
    fontSize: 16,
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
  continueButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  continueButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  continueButtonTextDisabled: {
    color: '#e5e7eb',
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
    minWidth: 24,
    paddingHorizontal: 2,
  },
  examNavText: {
    fontSize: 11,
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
  radioInnerCompleted: {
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
  dangerTimerRow: {
    flexDirection: 'row',
    gap: 10,
  },
  dangerTimerLabel: {
    fontSize: 13,
    color: '#ff6b35',
    fontWeight: '600',
    backgroundColor: '#fff3e0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  examProgress: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    marginLeft: 15,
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
    padding: 14,
    marginBottom: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#22c55e',
  },
  successActionButtonPressed: {
    backgroundColor: '#bbf7d0',
    borderColor: '#16a34a',
  },
  successActionButtonDisabled: {
    backgroundColor: '#f3f4f6',
    borderColor: '#d1d5db',
  },
  successActionText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#16a34a',
  },
  successActionTextPressed: {
    color: '#15803d',
  },
  successActionTextDisabled: {
    color: '#9ca3af',
  },
  successActionButtonFailed: {
    backgroundColor: '#fee2e2',
    borderColor: '#ef4444',
  },
  successActionTextFailed: {
    color: '#dc2626',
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
    paddingVertical: 13,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#f59e0b',
  },
  commonErrorButtonText: {
    color: '#92400e',
    fontSize: 14,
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
  dangerActionDisabled: {
    backgroundColor: '#f3f4f6',
    borderColor: '#d1d5db',
    opacity: 0.6,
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
  dangerActionTitleDone: {
    color: '#22c55e',
  },
  dangerActionTitleDisabled: {
    color: '#9ca3af',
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
  dangerTimerBoxDone: {
    backgroundColor: '#22c55e',
  },
  dangerTimerBoxFail: {
    backgroundColor: COLORS.mainTabExamRed,
  },
  dangerTimerBoxDisabled: {
    backgroundColor: '#d1d5db',
  },
  dangerTimerText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  dangerTimerTextDone: {
    color: '#fff',
  },
  dangerTimerFail: {
    color: COLORS.mainTabExamRed,
  },
  dangerSectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 12,
    marginTop: 8,
  },
  dangerErrorButton: {
    backgroundColor: '#fef2f2',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.mainTabExamRed,
    marginBottom: 20,
  },
  dangerErrorButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.mainTabExamRed,
    textAlign: 'center',
  },
  dangerCompleteButton: {
    backgroundColor: COLORS.mainTabExamRed,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  dangerCompleteButtonDisabled: {
    backgroundColor: '#9ca3af',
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
