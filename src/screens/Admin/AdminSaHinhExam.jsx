import LogoText from '@assets/Logo_Text_White.svg';
import {COLORS, SA_HINH_EXAMS} from '@utils/constants';
import React, {useState} from 'react';
import {
  FlatList,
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

  const renderExamItem = ({item}) => (
    <TouchableOpacity
      style={[styles.examItem, item.isActive && styles.examItemActive]}>
      <Text
        style={[
          styles.examItemText,
          item.isActive && styles.examItemTextActive,
          item.shortName?.length > 3 && {fontSize: 10},
        ]}>
        {item.shortName}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <View style={[styles.headerContent, { marginTop: insets.top }]}>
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
            <View style={styles.examListContainer}>
              <FlatList
                data={SA_HINH_EXAMS}
                renderItem={renderExamItem}
                keyExtractor={item => item.id.toString()}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.examList}
              />
            </View>
          </View>
        </SafeAreaView>
      </ScrollView>

      {/* Fixed Bottom Buttons */}
      <View style={[styles.bottomButtonsContainer, { paddingBottom: insets.bottom + 10 }]}>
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
    marginBottom: 15,
  },
  statBox: {
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 15,
    alignItems: 'center',
    flex: 0.45,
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
    fontWeight: 'bold',
    color: '#28a745',
  },
  statValueTime: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    fontFamily: 'monospace',
  },
  examListContainer: {
    width: '100%',
  },
  examList: {
    padding: 2,
    // backgroundColor:'red'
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
  bottomButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    backgroundColor: '#fff',
  },
  buttonFail: {
    backgroundColor: COLORS.mainTabExamRed,
    paddingVertical: 17,
    borderRadius: 18,
    flex: 0.48,
  },
  buttonPass: {
    backgroundColor: '#28a745',
    paddingVertical: 17,
    borderRadius: 18,
    flex: 0.48,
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
