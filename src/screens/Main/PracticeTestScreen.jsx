import {useNavigation} from '@react-navigation/native';
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';

const PracticeTestScreen = examId => {
  const navigation = useNavigation();
  console.log('examId', examId);
  const handleTest = () => {
    navigation.navigate('ExamScreen', {
      examId,
    });
  };
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Bài thi thử lý thuyết GPLX hạng A1</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>THÔNG TIN BÀI THI</Text>
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>Tổng số câu: 25</Text>
          <Text style={styles.infoText}>Thời gian làm bài: 19 phút</Text>
          <Text style={styles.infoText}>Số câu đúng tối thiểu: 21/25</Text>
          <Text style={styles.infoText}>
            Câu hỏi điểm liệt: Sai một câu bất kỳ trong nhóm câu điểm liệt, học
            viên sẽ trượt bài thi.
          </Text>
        </View>
      </View>

      <TouchableOpacity style={styles.button} onPress={handleTest}>
        <Text style={styles.buttonText}>BẮT ĐẦU LÀM BÀI</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginVertical: 16,
    textAlign: 'center',
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    color: 'gray',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  infoBox: {
    backgroundColor: '#f2f2f2',
    borderRadius: 10,
    padding: 16,
  },
  infoText: {
    fontSize: 16,
    marginBottom: 8,
    lineHeight: 22,
  },
  button: {
    marginTop: 32,
    backgroundColor: '#007bff',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default PracticeTestScreen;
