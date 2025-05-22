import React, {useState} from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
} from 'react-native';

const QuestionPopup = ({visible, onClose}) => {
  // Dữ liệu ví dụ: trạng thái mỗi câu hỏi: 'correct', 'wrong', 'unanswered'
  const questions = Array.from({length: 36}, (_, i) => ({
    id: i + 1,
    status: i % 6 === 0 ? 'correct' : i % 6 === 1 ? 'wrong' : 'unanswered', // bạn thay theo trạng thái thực tế
  }));

  const getColor = status => {
    switch (status) {
      case 'correct':
        return '#3CB371'; // xanh lá
      case 'wrong':
        return '#DC3545'; // đỏ
      case 'unanswered':
        return '#E0E0E0'; // xám nhạt
      default:
        return '#E0E0E0';
    }
  };

  const renderItem = ({item}) => (
    <View style={styles.questionBox}>
      <TouchableOpacity
        style={[styles.questionItem, {backgroundColor: getColor(item.status)}]}
        onPress={() => {
          // Handle chọn câu hỏi
        }}>
        <Text style={styles.questionText}>{item.id}</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <Modal animationType="slide" transparent={true} visible={visible}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>DANH SÁCH CÂU HỎI</Text>

          <View style={styles.buttonGroup}>
            <TouchableOpacity style={styles.retryWrongButton}>
              <Text style={styles.buttonText}>🔄 LÀM LẠI CÂU SAI</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.retryAllButton}>
              <Text style={styles.buttonText}>📄 LÀM LẠI TOÀN BỘ</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={questions}
            keyExtractor={item => item.id.toString()}
            renderItem={renderItem}
            numColumns={6}
            scrollEnabled={false}
            contentContainerStyle={styles.grid}
          />

          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.dot, {backgroundColor: '#3CB371'}]} />
              <Text style={styles.legendText}>Câu đúng</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.dot, {backgroundColor: '#DC3545'}]} />
              <Text style={styles.legendText}>Câu sai</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.dot, {backgroundColor: '#E0E0E0'}]} />
              <Text style={styles.legendText}>Câu chưa làm</Text>
            </View>
          </View>

          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={{color: '#007BFF'}}>Đóng</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: '90%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#C62828',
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
  },
  retryAllButton: {
    borderColor: '#DC3545',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  grid: {
    marginTop: 10,
    alignItems: 'center',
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
    width: 16,
    height: 16,
    borderRadius: 4,
    marginRight: 5,
  },
  legendText: {
    fontSize: 12,
  },
  closeBtn: {
    marginTop: 10,
    alignSelf: 'center',
  },
});

export default QuestionPopup;
