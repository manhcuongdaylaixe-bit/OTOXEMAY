import { COLORS } from '@utils/constants';
import React, { useCallback } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View, Modal, TouchableWithoutFeedback } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

const COLORS_STATUS = {
  ANSWERED: '#646464',
  ACTIVE: COLORS.mainTabExamRed,
  UNANSWERED: '#E0E0E0',
};

const QuestionItem = React.memo(
  ({item, index, onPress, answers, bookmark, currentPage}) => {
    const isAnswer = answers[item._id] != null;
    const isMarked = bookmark[item._id] === true;
    const isActive = currentPage === index;

    const getColor = () => {
      return isActive
        ? COLORS.mainTabExamRed
        : isAnswer
        ? COLORS_STATUS.ANSWERED
        : COLORS_STATUS.UNANSWERED;
    };

    return (
      <View style={styles.questionBox}>
        <Pressable
          style={[styles.questionItem, {backgroundColor: getColor()}]}
          onPress={() => onPress(index)}>
          <Text
            style={[
              styles.questionText,
              !isAnswer && !isActive && {color: '#626262'},
            ]}>
            {index + 1}
          </Text>
          {isMarked && (
            <View style={styles.iconBookmark}>
              <Ionicons name="bookmark" color="yellow" />
            </View>
          )}
        </Pressable>
      </View>
    );
  },
);

const QuestionExamPopup = ({
  questions,
  visible,
  onClose,
  scrollToQuestion,
  answers,
  bookmark,
  currentPage,
}) => {
  const renderItem = useCallback(
    ({item, index}) => {
      return (
        <QuestionItem
          item={item}
          index={index}
          onPress={scrollToQuestion}
          answers={answers}
          bookmark={bookmark}
          currentPage={currentPage}
        />
      );
    },
    [currentPage, answers, bookmark],
  );

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback onPress={() => {}}>
            <View style={styles.container}>
              <Text style={styles.title}>DANH SÁCH CÂU HỎI</Text>

              <FlatList
                data={questions}
                keyExtractor={item => item._id.toString()}
                renderItem={renderItem}
                numColumns={6}
                scrollEnabled={true}
                contentContainerStyle={styles.grid}
                style={{maxHeight: 300}}
                initialNumToRender={18}
                maxToRenderPerBatch={18}
                windowSize={21}
                removeClippedSubviews={true}
                updateCellsBatchingPeriod={50}
              />

              <View style={styles.legend}>
                <View
                  style={styles.legendItem}
                  hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                  <View
                    style={[styles.dot, {backgroundColor: COLORS_STATUS.ANSWERED}]}
                  />
                  <Text style={styles.legendText}>Đã làm</Text>
                </View>

                <View
                  style={styles.legendItem}
                  hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                  <View
                    style={[styles.dot, {backgroundColor: COLORS_STATUS.ACTIVE}]}
                  />
                  <Text style={styles.legendText}>Đang làm</Text>
                </View>

                <View
                  style={styles.legendItem}
                  hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                  <View
                    style={[styles.dot, {backgroundColor: COLORS_STATUS.UNANSWERED}]}
                  />
                  <Text style={styles.legendText}>Chưa làm</Text>
                </View>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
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
    justifyContent: 'space-between',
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

export default QuestionExamPopup;
