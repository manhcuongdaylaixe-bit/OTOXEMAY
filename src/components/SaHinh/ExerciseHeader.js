import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {COLORS} from '@utils/constants';

/**
 * Component header hiển thị thông tin bài tập hiện tại
 * @param {Object} exercise - Thông tin bài tập
 * @param {number} currentIndex - Index bài tập hiện tại (0-based)
 * @param {number} totalExercises - Tổng số bài tập
 */
const ExerciseHeader = ({exercise, currentIndex, totalExercises}) => {
  if (!exercise) return null;

  return (
    <View style={styles.container}>
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View 
            style={[
              styles.progressFill, 
              {width: `${((currentIndex + 1) / totalExercises) * 100}%`}
            ]} 
          />
        </View>
        <Text style={styles.progressText}>
          {currentIndex + 1}/{totalExercises}
        </Text>
      </View>
      
      <Text style={styles.exerciseName}>
        Bài {exercise.id}: {exercise.name}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.mainGreen,
    paddingTop: 12,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressBar: {
    flex: 1,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 2,
    marginRight: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#fff',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
  exerciseName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
});

export default ExerciseHeader;
