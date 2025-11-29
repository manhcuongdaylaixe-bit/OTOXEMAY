import React, {useState, useCallback, useEffect} from 'react';
import {View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Alert} from 'react-native';
import {SaHinhProvider, useSaHinh} from '@context/SaHinhContext';
import {ExerciseWrapper, ResultModal} from '@components/SaHinh';
import {
  SA_HINH_EXERCISES_B,
  LICENSE_CONFIG,
  PASS_SCORE,
} from '@data/saHinhConfig';
import {getLicense} from '@storage/index';
import {COLORS} from '@utils/constants';
import CommonHeader from '@components/CommonHeader';

const getExercisesForLicense = (license) => {
  switch (license) {
    case 'B':
    case 'B1':
    case 'B2':
      return SA_HINH_EXERCISES_B;
    default:
      return SA_HINH_EXERCISES_B;
  }
};

const SaHinhContent = ({navigation, exercises, licenseConfig}) => {
  const {state, startTest, startExercise, endTest, resetTest} = useSaHinh();
  const [showResult, setShowResult] = useState(false);

  const {
    isTestStarted,
    currentExercise,
    isDisqualified,
    testResult,
    completedExercises,
  } = state;

  useEffect(() => {
    if (testResult) {
      setShowResult(true);
    }
  }, [testResult]);

  useEffect(() => {
    if (!isTestStarted && !testResult) {
      return;
    }

    if (isTestStarted && !currentExercise && !isDisqualified && !testResult) {
      const nextExercise = exercises.find(
        e => !completedExercises.some(c => c.exerciseId === e.id)
      );
      if (nextExercise) {
        startExercise(nextExercise);
      }
    }
  }, [isTestStarted, currentExercise, completedExercises, exercises, isDisqualified, testResult]);

  const handleStartTest = useCallback(() => {
    startTest(exercises, licenseConfig.totalTime);
    startExercise(exercises[0]);
  }, [startTest, startExercise, exercises, licenseConfig]);

  const handleCloseResult = useCallback(() => {
    setShowResult(false);
    navigation.goBack();
  }, [navigation]);

  const handleRetry = useCallback(() => {
    setShowResult(false);
    resetTest();
    setTimeout(() => {
      handleStartTest();
    }, 100);
  }, [resetTest, handleStartTest]);

  const handleBack = useCallback(() => {
    if (isTestStarted && !testResult) {
      Alert.alert(
        'Xác nhận',
        'Bạn có chắc muốn thoát? Kết quả sẽ không được lưu.',
        [
          {text: 'Hủy', style: 'cancel'},
          {
            text: 'Thoát',
            style: 'destructive',
            onPress: () => {
              endTest();
              navigation.goBack();
            },
          },
        ]
      );
    } else {
      navigation.goBack();
    }
  }, [isTestStarted, testResult, endTest, navigation]);

  if (!isTestStarted) {
    return (
      <SafeAreaView style={styles.container}>
        <CommonHeader title="Chấm điểm Sa Hình" onBack={handleBack} />
        
        <View style={styles.startContainer}>
          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>Thông tin bài thi</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Số bài tập:</Text>
              <Text style={styles.infoValue}>{exercises.length}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Tổng thời gian:</Text>
              <Text style={styles.infoValue}>
                {Math.floor(licenseConfig.totalTime / 60)} phút
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Điểm đạt:</Text>
              <Text style={styles.infoValue}>{PASS_SCORE}/100</Text>
            </View>
          </View>

          <View style={styles.rulesCard}>
            <Text style={styles.rulesTitle}>Quy tắc</Text>
            <Text style={styles.ruleItem}>• Bấm vào lỗi khi thí sinh mắc lỗi</Text>
            <Text style={styles.ruleItem}>• Một số lỗi sẽ bị truất quyền thi ngay</Text>
            <Text style={styles.ruleItem}>• Hết giờ bài bắt buộc sẽ không đạt</Text>
            <Text style={styles.ruleItem}>• Điểm dưới {PASS_SCORE} là không đạt</Text>
          </View>

          <TouchableOpacity
            style={styles.startButton}
            onPress={handleStartTest}
            activeOpacity={0.7}
          >
            <Text style={styles.startButtonText}>Bắt đầu chấm điểm</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const currentExerciseData = exercises.find(e => e.id === currentExercise?.id);

  return (
    <SafeAreaView style={styles.container}>
      {currentExerciseData && (
        <ExerciseWrapper
          exercise={currentExerciseData}
          exercises={exercises}
        />
      )}

      <ResultModal
        visible={showResult}
        result={testResult}
        onClose={handleCloseResult}
        onRetry={handleRetry}
      />
    </SafeAreaView>
  );
};

const SaHinhScreen = ({navigation}) => {
  const license = getLicense() || 'B';
  const exercises = getExercisesForLicense(license);
  const licenseKey = license.charAt(0).toUpperCase();
  const licenseConfig = LICENSE_CONFIG[licenseKey] || LICENSE_CONFIG.B;

  return (
    <SaHinhProvider>
      <SaHinhContent
        navigation={navigation}
        exercises={exercises}
        licenseConfig={licenseConfig}
      />
    </SaHinhProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  startContainer: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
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
  rulesCard: {
    backgroundColor: '#fff7ed',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#fed7aa',
  },
  rulesTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#c2410c',
    marginBottom: 12,
  },
  ruleItem: {
    fontSize: 14,
    color: '#9a3412',
    marginBottom: 6,
    lineHeight: 20,
  },
  startButton: {
    backgroundColor: COLORS.mainGreen,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  startButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
});

export default SaHinhScreen;
