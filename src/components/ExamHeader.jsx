import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {COLORS} from '@utils/constants';

const ExamHeader = ({
  leftText = '',
  onLeftPress,
  centerContent = null, // có thể là chuỗi hoặc component
  rightText = '',
  onRightPress,
}) => {
  return (
    <View style={styles.header}>
      {onLeftPress ? (
        <TouchableOpacity
          onPress={onLeftPress}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
          <Ionicons
            name="chevron-back-outline"
            size={20}
            color={COLORS.mainTabExamRed}
          />
        </TouchableOpacity>
      ) : (
        <Text style={styles.sideText}>{leftText}</Text>
      )}

      <View style={styles.centerContainer}>
        {typeof centerContent === 'string' ? (
          <Text style={styles.centerText}>{centerContent}</Text>
        ) : (
          centerContent
        )}
      </View>

      {onRightPress ? (
        <TouchableOpacity
          onPress={onRightPress}
          hitSlop={{top: 15, bottom: 15, left: 15, right: 15}}>
          <Text style={styles.sideText}>{rightText}</Text>
        </TouchableOpacity>
      ) : (
        <Text style={styles.sideText}>{rightText}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomColor: COLORS.primaryLight,
    borderBottomWidth: 0.2,
    position: 'relative',
  },
  sideText: {
    fontSize: 16,
    color: COLORS.mainTabExamRed,
  },

  centerContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  centerText: {
    fontSize: 18,
    fontWeight: '500',
    color: '#333',
  },
});

export default ExamHeader;
