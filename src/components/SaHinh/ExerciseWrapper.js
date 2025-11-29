import React, {useCallback} from 'react';
import {View, Text, StyleSheet, ScrollView} from 'react-native';
import {
  ExerciseHeader,
  TimerDisplay,
  ScoreDisplay,
  ErrorPanel,
  ErrorHistory,
  ExerciseControls,
  ResultModal,
} from '@components/SaHinh';
import {useSaHinh} from '@context/SaHinhContext';
import {COMMON_ERRORS} from '@data/saHinhConfig';
import {COLORS} from '@utils/constants';

/**
 * Component wrapper cho từng bài tập
 * Dùng chung cho tất cả các bài vì logic xử lý lỗi giống nhau
 * Chỉ khác nhau ở danh sách lỗi riêng của mỗi bài
 */
const ExerciseWrapper = ({exercise, exercises}) => {
  const {
    state,
    addError,
    completeExercise,
    pauseTest,
    resumeTest,
  } = useSaHinh();

  const {
    score,
    errors,
    exerciseTimeRemaining,
    totalTimeRemaining,
    isDisqualified,
    isPaused,
  } = state;

  const currentIndex = exercises.findIndex(e => e.id === exercise.id);
  const isLastExercise = currentIndex === exercises.length - 1;

  const handleError = useCallback((error) => {
    addError(error, exercise.id);
  }, [addError, exercise.id]);

  const handleComplete = useCallback(() => {
    if (isLastExercise) {
      completeExercise(true);
    } else {
      completeExercise(false);
    }
  }, [completeExercise, isLastExercise]);

  const handlePause = useCallback(() => {
    if (isPaused) {
      resumeTest();
    } else {
      pauseTest();
    }
  }, [isPaused, pauseTest, resumeTest]);

  return (
    <View style={styles.container}>
      <ExerciseHeader
        exercise={exercise}
        currentIndex={currentIndex}
        totalExercises={exercises.length}
      />

      <TimerDisplay
        exerciseTime={exerciseTimeRemaining}
        totalTime={totalTimeRemaining}
        timerType={exercise.timerType}
        exercise={exercise}
      />

      <ScoreDisplay score={score} isDisqualified={isDisqualified} />

      <ErrorHistory errors={errors} />

      <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <ErrorPanel
          errors={exercise.errors || []}
          commonErrors={COMMON_ERRORS}
          onErrorPress={handleError}
          disabled={isPaused || isDisqualified}
        />
      </ScrollView>

      <ExerciseControls
        onComplete={handleComplete}
        onPause={handlePause}
        isPaused={isPaused}
        isLastExercise={isLastExercise}
        disabled={isDisqualified}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    flex: 1,
    paddingTop: 12,
  },
});

export default ExerciseWrapper;
