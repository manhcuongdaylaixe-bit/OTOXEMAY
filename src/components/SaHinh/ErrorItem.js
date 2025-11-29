import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import {COLORS} from '@utils/constants';

/**
 * Component hiển thị một item lỗi có thể bấm
 * @param {Object} error - Thông tin lỗi {id, name, points, disqualify}
 * @param {Function} onPress - Callback khi bấm
 * @param {boolean} disabled - Disable button
 */
const ErrorItem = ({error, onPress, disabled = false}) => {
  const isDisqualify = error.disqualify || error.points === 0;
  
  return (
    <TouchableOpacity
      style={[
        styles.container,
        isDisqualify && styles.disqualifyContainer,
        disabled && styles.disabled,
      ]}
      onPress={() => onPress(error)}
      disabled={disabled}
      activeOpacity={0.7}
    >
      <Text style={styles.name} numberOfLines={2}>
        {error.name}
      </Text>
      <Text style={[styles.points, isDisqualify && styles.disqualifyPoints]}>
        {isDisqualify ? 'Truất' : error.points}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    minHeight: 60,
    justifyContent: 'center',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 1.5,
    elevation: 2,
    marginBottom: 8,
    width: '48%',
  },
  disqualifyContainer: {
    backgroundColor: '#fff0f0',
    borderColor: COLORS.mainTabExamRed,
    borderWidth: 1,
  },
  disabled: {
    opacity: 0.5,
  },
  name: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    paddingRight: 30,
  },
  points: {
    position: 'absolute',
    top: 8,
    right: 8,
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.mainTabExamRed,
  },
  disqualifyPoints: {
    fontSize: 11,
    color: COLORS.mainTabExamRed,
  },
});

export default ErrorItem;
