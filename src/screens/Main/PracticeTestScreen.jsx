import { licenseMapName } from '@data/Onboading';
import { useLicense } from '@hooks/useLicense';
import { useNavigation, useRoute } from '@react-navigation/native';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const PracticeTestScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {examId} = route.params;
  const handleTest = () => {
    navigation.navigate('ExamScreen', {
      examId,
    });
  };
  const licenseValue = useLicense();
  const getNameExam = examId => {
    return examId === 100 ? 'Đề ngẫu nhiên' : `Đề ${examId + 1}`;
  };
  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {getNameExam(examId)} - Hạng {licenseMapName[licenseValue]}
      </Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>THÔNG TIN BÀI THI</Text>
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>Tổng số câu: 25</Text>
          <Text style={styles.infoText}>Số câu đúng tối thiểu: 21</Text>
          <Text style={styles.infoText}>Thời gian làm bài: 19 phút</Text>
          <Text style={[styles.infoText, {color: 'red'}]}>
            Câu hỏi điểm liệt: Sai một câu bất kỳ trong nhóm câu điểm liệt, học
            viên sẽ trượt bài thi.
          </Text>
        </View>
      </View>

      <TouchableOpacity style={styles.button} onPress={handleTest}>
        <Text style={styles.buttonText}>BẮT ĐẦU LÀM BÀI</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: 15,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
    flex: 1,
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
    marginTop: 45,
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
