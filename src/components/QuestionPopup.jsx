import {useQuery} from '@realm/react';
import {COLORS, STATUS_FILTER} from '@utils/constants';
import React, {useCallback, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Modal from 'react-native-modal';
import Ionicons from 'react-native-vector-icons/Ionicons';

const COLORS_STATUS = {
  CORRECT: '#41964A',
  INCORRECT: '#D52420',
  UNANSWERED: '#E0E0E0',
};

const QuestionItem = React.memo(({item, index, onPress, getQuestionStates}) => {
  const questionStates = getQuestionStates(item._id);
  const isLearned = questionStates?.[0]?.isLearned || false;
  const isWrong = questionStates?.[0]?.isWrong || false;
  const isMarked = questionStates?.[0]?.isMarked || false;
  const getColor = () => {
    if (!isLearned) {
      return COLORS_STATUS.UNANSWERED;
    } else {
      return isWrong ? COLORS_STATUS.INCORRECT : COLORS_STATUS.CORRECT;
    }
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

const QuestionPopup = ({
  questions,
  visible,
  onClose,
  scrollToQuestion,
  getQuestionStates,
}) => {
  const [canRenderFlatList, setCanRenderFlatList] = useState(false);
  const [questionFilter, setQuestionFilter] = useState(questions || []);

  const handleModalShow = () => {
    setCanRenderFlatList(true); // chỉ render FlatList sau khi modal mở xong
  };

  const renderItem = useCallback(({item, index}) => {
    return (
      <QuestionItem
        item={item}
        index={index}
        onPress={scrollToQuestion}
        getQuestionStates={getQuestionStates}
      />
    );
  }, []);
  console.log('questions.length', questions.length);

  const handleFilter = status => {
    // let itemFilter = [];
    // if (status === STATUS_FILTER.CORRECT) {
    //   itemFilter = questions.filter(item => item.isLearned);
    // } else if (status === STATUS_FILTER.WRONG) {
    //   itemFilter = questions.filter(item => item.isWrong && item.selectedIndex);
    // } else {
    //   itemFilter = questions.filter(item => !item.selectedIndex);
    // }
    // setQuestionFilter(itemFilter);
  };

  return (
    <Modal
      isVisible={visible}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      animationIn="zoomInUp"
      animationOut="zoomOutDown"
      backdropOpacity={0.4}
      onModalShow={handleModalShow}
      onModalHide={() => setCanRenderFlatList(false)}>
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

        {canRenderFlatList ? (
          <FlatList
            data={questionFilter}
            keyExtractor={item => item._id.toString()}
            renderItem={renderItem}
            numColumns={6}
            scrollEnabled={true}
            contentContainerStyle={styles.grid}
            style={{maxHeight: 300}}
            initialNumToRender={18}
            maxToRenderPerBatch={18}
            windowSize={21}
            // ✅ Tránh giữ view không cần thiết
            removeClippedSubviews={true}
            updateCellsBatchingPeriod={50}
          />
        ) : (
          <ActivityIndicator
            size="small"
            style={{flex: 1, paddingVertical: 10}}
          />
        )}

        <View style={styles.legend}>
          <TouchableOpacity
            onPress={() => handleFilter(STATUS_FILTER.CORRECT)}
            style={styles.legendItem}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
            <View
              style={[styles.dot, {backgroundColor: COLORS_STATUS.CORRECT}]}
            />
            <Text style={styles.legendText}>Câu đúng</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => handleFilter(STATUS_FILTER.WRONG)}
            style={styles.legendItem}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
            <View
              style={[styles.dot, {backgroundColor: COLORS_STATUS.INCORRECT}]}
            />
            <Text style={styles.legendText}>Câu sai</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => handleFilter(STATUS_FILTER.UNANSWER)}
            style={styles.legendItem}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
            <View
              style={[styles.dot, {backgroundColor: COLORS_STATUS.UNANSWERED}]}
            />
            <Text style={styles.legendText}>Câu chưa làm</Text>
          </TouchableOpacity>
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
