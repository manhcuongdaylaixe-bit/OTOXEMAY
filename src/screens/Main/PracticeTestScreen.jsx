import {licenseMapName} from '@data/Onboading';
import {useLicense} from '@hooks/useLicense';
import {LicenseType} from '@myrealm/schema';
import {useNavigation, useRoute} from '@react-navigation/native';
import {useQuery} from '@realm/react';
import {COLORS} from '@utils/constants';
import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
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
  const licenseData = useQuery(
    {
      type: LicenseType,
      query: collection =>
        collection.filtered('licenseCode == $0', licenseValue),
    },
    [licenseValue],
  );

  const totalQuestions = useMemo(() => {
    return licenseData?.[0]?.totalQuestions || 0;
  }, [licenseValue]);
  const passingScore = useMemo(() => {
    return licenseData?.[0]?.passingScore || 0;
  }, [licenseValue]);
  const timeLimit = useMemo(() => {
    return licenseData?.[0]?.timeLimit || 0;
  }, [licenseValue]);
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{getNameExam(examId)}</Text>
      <Text style={styles.titleLicense}>
        Hạng {licenseMapName[licenseValue]}
      </Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>THÔNG TIN BÀI THI</Text>
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>Tổng số câu: {totalQuestions} Câu</Text>
          <Text style={styles.infoText}>
            Số câu đúng tối thiểu: {passingScore} Câu
          </Text>
          <Text style={styles.infoText}>
            Thời gian làm bài: {timeLimit} Phút
          </Text>
        </View>

        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          <Ionicons name="information-circle-outline" color="red" size="13" />
          <Text style={[styles.infoText, {color: 'red'}]}>
            Lưu ý: Trong {totalQuestions} câu hỏi sẽ có 1 câu điểm liệt, nếu trả
            lời sai câu này bạn sẽ bị đánh trượt.
          </Text>
        </View>
      </View>

      <TouchableOpacity
        disabled={totalQuestions <= 0}
        style={styles.button}
        onPress={handleTest}>
        <Text style={styles.buttonText}>BẮT ĐẦU LÀM BÀI</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: 15,
    paddingHorizontal: 20,
    backgroundColor: '#F5F5F5',
    flex: 1,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginVertical: 16,
    textAlign: 'center',
    color: COLORS.mainTabExamRed,
    textTransform: 'uppercase',
  },
  titleLicense: {
    fontSize: 22,
    fontWeight: 'bold',
    marginVertical: 16,
    textAlign: 'center',
    color: COLORS.mainTabExamRed,
    textTransform: 'uppercase',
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
    backgroundColor: '#fff',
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
    backgroundColor: COLORS.mainTabExamRed,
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
