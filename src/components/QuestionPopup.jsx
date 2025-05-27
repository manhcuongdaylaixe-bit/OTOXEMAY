import {useQuery} from '@realm/react';
import {COLORS} from '@utils/constants';
import React from 'react';
import {FlatList, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import Modal from 'react-native-modal';
import Ionicons from 'react-native-vector-icons/Ionicons';

const QuestionPopup = ({questions, visible, onClose}) => {
  const COLORS_STATUS = {
    CORRECT: '#41964A',
    INCORRECT: '#D52420',
    UNANSWERED: '#E0E0E0',
  };

  const getColor = item => {
    console.log('item', item);
    if (item.isLearned) {
      return COLORS_STATUS.CORRECT;
    } else if (item.isWrong) {
      return COLORS_STATUS.INCORRECT;
    } else {
      return COLORS_STATUS.UNANSWERED;
    }
    // switch (item) {
    //   case 'correct':
    //     return COLORS_STATUS.CORRECT;
    //   case 'wrong':
    //     return COLORS_STATUS.INCORRECT;
    //   case 'unanswered':
    //     return COLORS_STATUS.UNANSWERED;
    //   default:
    //     return COLORS_STATUS.UNANSWERED;
    // }
  };

  const renderItem = ({item, index}) => {
    console.log('item', item)
    return (
      <View style={styles.questionBox}>
        <TouchableOpacity
          style={[styles.questionItem, {backgroundColor: getColor(item)}]}
          onPress={() => {
            // Handle chọn câu hỏi
          }}>
          <Text style={styles.questionText}>{index + 1}</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <Modal
      isVisible={visible}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      animationIn="zoomIn"
      animationOut="zoomOut"
      backdropOpacity={0.4}
      useNativeDriver>
      <View style={styles.container}>
        <Text style={styles.title}>DANH SÁCH CÂU HỎI</Text>

        <View style={styles.buttonGroup}>
          <TouchableOpacity style={styles.retryWrongButton}>
            <Ionicons name="sync-outline" size={20} color="red" />
            <Text style={styles.buttonText}>LÀM LẠI CÂU SAI</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.retryAllButton}>
            <Ionicons name="sync-outline" size={20} color="red" />
            <Text style={styles.buttonText}>LÀM LẠI TOÀN BỘ</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={questions}
          keyExtractor={item => item._id.toString()}
          renderItem={renderItem}
          numColumns={6}
          scrollEnabled={true}
          contentContainerStyle={styles.grid}
          style={{maxHeight: 300}}
        />

        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View
              style={[styles.dot, {backgroundColor: COLORS_STATUS.CORRECT}]}
            />
            <Text style={styles.legendText}>Câu đúng</Text>
          </View>
          <View style={styles.legendItem}>
            <View
              style={[styles.dot, {backgroundColor: COLORS_STATUS.INCORRECT}]}
            />
            <Text style={styles.legendText}>Câu sai</Text>
          </View>
          <View style={styles.legendItem}>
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
    marginBottom: 5,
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
});

export default QuestionPopup;
