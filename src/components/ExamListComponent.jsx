import React from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { COLORS } from '@utils/constants';

const ExamListComponent = ({ 
  examData, 
  onExamPress,
  currentExamId,
  style 
}) => {
  const renderExamItem = ({ item }) => {
    const isActive = item.id === currentExamId;
    
    return (
      <TouchableOpacity
        style={[
          styles.examItem,
          isActive && styles.examItemActive
        ]}
        onPress={() => onExamPress && onExamPress(item)}
      >
        <Text
          style={[
            styles.examItemText,
            isActive && styles.examItemTextActive,
            item.shortName?.length > 3 && { fontSize: 10 },
          ]}
        >
          {item.shortName}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, style]}>
      <FlatList
        data={examData}
        renderItem={renderExamItem}
        keyExtractor={(item) => item.id.toString()}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.examList}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  examList: {
    padding: 2,
  },
  examItem: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#e9ecef',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 3,
  },
  examItemActive: {
    backgroundColor: COLORS.bluePrimary,
  },
  examItemText: {
    fontSize: 12,
    color: '#495057',
    textAlign: 'center',
  },
  examItemTextActive: {
    color: '#ffffff',
  },
});

export default ExamListComponent;
