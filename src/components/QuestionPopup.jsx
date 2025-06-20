import {COLORS} from '@utils/constants';
import React, {useCallback, useMemo, useState} from 'react';
import {FlatList, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import Modal from 'react-native-modal';
import Ionicons from 'react-native-vector-icons/Ionicons';

const COLORS_STATUS = {
  CORRECT: '#41964A',
  INCORRECT: '#D52420',
  UNANSWERED: '#E0E0E0',
};

const NUM_COLUMNS = 6;
const ITEM_HEIGHT = 40;
const ITEM_MARGIN = 5;
const ROW_HEIGHT = ITEM_HEIGHT + ITEM_MARGIN * 2;

const QuestionItem = React.memo(({item, index, onPress}) => {
  const {isLearned, isWrong, isMarked} = item;

  const getColor = () => {
    if (!isLearned) return COLORS_STATUS.UNANSWERED;
    return isWrong ? COLORS_STATUS.INCORRECT : COLORS_STATUS.CORRECT;
  };

  return (
    <View style={styles.questionBox}>
      <TouchableOpacity
        style={[styles.questionItem, {backgroundColor: getColor()}]}
        onPress={() => onPress(index)}>
        <Text style={[styles.questionText, !isLearned && {color: '#626262'}]}>
          {index + 1}
        </Text>
        {isMarked && (
          <View style={styles.iconBookmark}>
            <Ionicons name="bookmark" color="yellow" />
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
});

const QuestionPopup = ({questions, visible, onClose, scrollToQuestion}) => {
  const renderItem = useCallback(
    ({item, index}) => (
      <QuestionItem item={item} index={index} onPress={scrollToQuestion} />
    ),
    [scrollToQuestion],
  );

  const getItemLayout = useCallback((data, index) => {
    return {
      length: ROW_HEIGHT,
      offset: ROW_HEIGHT * Math.floor(index / NUM_COLUMNS),
      index,
    };
  }, []);

  return (
    <Modal
      isVisible={visible}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      animationIn="zoomIn"
      animationOut="zoomOut"
      backdropOpacity={0.4}>
      <View style={styles.container}>
        <Text style={styles.title}>DANH SÁCH CÂU HỎI</Text>

        {/* <View style={styles.buttonGroup}>
          <TouchableOpacity style={styles.retryWrongButton}>
            <Ionicons name="sync-outline" size={20} color="red" />
            <Text style={styles.buttonText}>LÀM LẠI CÂU SAI</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.retryAllButton}>
            <Ionicons name="sync-outline" size={20} color="red" />
            <Text style={styles.buttonText}>LÀM LẠI TOÀN BỘ</Text>
          </TouchableOpacity>
        </View> */}

        <FlatList
          data={questions}
          keyExtractor={item => item._id.toString()}
          renderItem={renderItem}
          numColumns={6}
          scrollEnabled={true}
          contentContainerStyle={styles.grid}
          style={{maxHeight: 300}}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={5}
          getItemLayout={getItemLayout}
        />

        <View style={styles.legend}>
          <View
            style={styles.legendItem}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
            <View
              style={[styles.dot, {backgroundColor: COLORS_STATUS.CORRECT}]}
            />
            <Text style={styles.legendText}>Câu đúng</Text>
          </View>

          <View
            style={styles.legendItem}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
            <View
              style={[styles.dot, {backgroundColor: COLORS_STATUS.INCORRECT}]}
            />
            <Text style={styles.legendText}>Câu sai</Text>
          </View>

          <View
            style={styles.legendItem}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
            <View
              style={[styles.dot, {backgroundColor: COLORS_STATUS.UNANSWERED}]}
            />
            <Text style={styles.legendText}>Câu chưa làm</Text>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.mainTabExamRed,
    textAlign: 'center',
    marginBottom: 10,
  },
  buttonGroup: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 10,
  },
  retryWrongButton: {
    borderColor: '#007BFF',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  retryAllButton: {
    borderColor: '#DC3545',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    marginLeft: 3,
  },
  grid: {
    alignSelf: 'center',
  },
  questionBox: {
    margin: 5,
  },
  questionItem: {
    width: 40,
    height: 40,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  questionText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 15,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 20,
    height: 20,
    borderRadius: 5,
    marginRight: 5,
  },
  legendText: {
    fontSize: 12,
    fontWeight: 400,
  },
  iconBookmark: {
    position: 'absolute',
    top: 1,
    right: 1,
  },
});

export default QuestionPopup;
