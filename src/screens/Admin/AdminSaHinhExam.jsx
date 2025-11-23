import LogoText from '@assets/Logo_Text_White.svg';
import ExamListComponent from '@components/ExamListComponent';
import ExamFullListComponent from '@components/ExamFullListComponent';
import {COLORS, SA_HINH_EXAMS} from '@utils/constants';
import React, {useState} from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

const AdminSaHinhExam = () => {
  const insets = useSafeAreaInsets();
  const [currentTime, setCurrentTime] = useState('00:00');
  const [totalScore, setTotalScore] = useState(100);
  const [currentExamId, setCurrentExamId] = useState(1);

  const handleExamPress = (exam) => {
    setCurrentExamId(exam.id);
    console.log('Selected exam:', exam.name);
    console.log('Exam sounds:', exam.sounds);
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <View style={[styles.headerContent, {marginTop: insets.top}]}>
          <LogoText height={24} />
        </View>
      </View>

      <ScrollView style={styles.scrollContainer} bounces={false}>
        <SafeAreaView>
          <View style={styles.content}>
            {/* Score and Time Display */}
            <View style={styles.statsContainer}>
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>Tổng điểm:</Text>
                <Text style={styles.statValue}>{totalScore}</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>Thời gian:</Text>
                <Text style={styles.statValueTime}>{currentTime}</Text>
              </View>
            </View>

            {/* Exam Items List */}
            {/* <ExamListComponent
              examData={SA_HINH_EXAMS}
              onExamPress={handleExamPress}
              currentExamId={currentExamId}
              style={styles.examListContainer}
            /> */}

            {/* Full Exam Display with Sounds */}
            {/* <ExamFullListComponent
              currentExamId={currentExamId}
              onExamPress={handleExamPress}
              style={styles.examFullListContainer}
            /> */}

            {/* Error Card */}
            <View style={styles.errorCard}>
              <View style={styles.errorHeader}>
                <Text style={styles.errorTitle}>Lỗi chung</Text>
                <Text style={styles.errorSubtitle}>Áp dụng cho mọi bài</Text>
              </View>

              <View style={styles.errorItemsContainer}>
                <View style={styles.errorItem}>
                  <Text style={styles.errorItemTitle}>Chết máy</Text>
                  <Text style={styles.errorScore}>-5</Text>
                </View>

                <View style={styles.errorItem}>
                  <Text style={styles.errorItemTitle}>
                    Động cơ quá{'\n'}4000 vòng/phút
                  </Text>
                  <Text style={styles.errorScore}>-5</Text>
                </View>

                <View style={[styles.errorItem, styles.errorItemSingle]}>
                  <Text style={styles.errorItemTitle}>Quá tốc độ</Text>
                  <Text style={styles.errorItemSubtitle}>Mỗi 3 giây trừ 1</Text>
                  <Text style={styles.errorScore}>-1</Text>
                </View>
              </View>
            </View>
          </View>
        </SafeAreaView>
      </ScrollView>

      {/* Fixed Bottom Buttons */}
      <View
        style={[
          styles.bottomButtonsContainer,
          {paddingBottom: insets.bottom + 10},
        ]}>
        <TouchableOpacity style={styles.buttonFail}>
          <Text style={styles.buttonFailText}>Truất quyền</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.buttonPass}>
          <Text style={styles.buttonPassText}>Kết thúc bài thi</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  headerContainer: {
    backgroundColor: COLORS.mainTabExamRed,
    borderBottomLeftRadius: 40,
    paddingVertical: 10,
    paddingBottom: 15,
  },
  headerContent: {
    paddingHorizontal: 25,
  },
  scrollContainer: {
    flex: 1,
  },
  content: {
    padding: 20,
    alignItems: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 10,
    gap: 15,
  },
  statBox: {
    backgroundColor: '#f8f9fa',
    padding: 10,
    borderRadius: 15,
    alignItems: 'center',
    flex: 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },
  statLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 36,
    fontWeight: 700,
    color: '#28a745',
  },
  statValueTime: {
    fontSize: 36,
    fontWeight: 700,
    color: '#333',
    fontFamily: 'monospace',
  },
  examListContainer: {
    width: '100%',
  },
  examFullListContainer: {
    // width: '100%',
    marginTop: 20,
    height: 300, // Fixed height for horizontal scrolling
  },
  errorCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 15,
    padding: 15,
    width: '100%',
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },
  errorHeader: {
    marginBottom: 15,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  errorSubtitle: {
    fontSize: 12,
    color: '#666',
  },
  errorItemsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  errorItem: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 12,
    width: '48%',
    marginBottom: 10,
    position: 'relative',
    minHeight: 60,
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 1.5,
    elevation: 2,
  },
  errorItemSingle: {
    width: '48%',
  },
  errorItemTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  errorItemSubtitle: {
    fontSize: 11,
    color: '#666',
    marginBottom: 4,
  },
  errorScore: {
    position: 'absolute',
    top: 8,
    right: 8,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#dc3545',
  },
  bottomButtonsContainer: {
    flexDirection: 'row',
    // justifyContent: 'space-between',
    paddingHorizontal: 20,
    gap: 10,
    paddingTop: 10,
    backgroundColor: '#fff',
  },
  buttonFail: {
    backgroundColor: COLORS.mainTabExamRed,
    paddingVertical: 17,
    borderRadius: 18,
    flex: 1,
  },
  buttonPass: {
    backgroundColor: '#28a745',
    paddingVertical: 17,
    borderRadius: 18,
    flex: 1,
  },
  buttonFailText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  buttonPassText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default AdminSaHinhExam;
