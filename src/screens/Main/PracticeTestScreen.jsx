import {licenseMapName} from '@data/Onboading';
import {useLicense} from '@hooks/useLicense';
import {LicenseType} from '@myrealm/schema';
import {useNavigation, useRoute} from '@react-navigation/native';
import {useQuery} from '@realm/react';
import {COLORS} from '@utils/constants'; // Assuming COLORS.mainTabExamRed and other necessary colors are here
import React, {useMemo} from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

const PracticeTestScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {examId, nameExam} = route.params;

  const handleTest = () => {
    navigation.navigate('ExamScreen', {
      examId,
      timeLimit,
    });
  };

  const licenseValue = useLicense();
  const licenseData = useQuery(
    {
      type: LicenseType,
      query: collection => collection.filtered('code == $0', licenseValue),
    },
    [licenseValue],
  );

  // Memoized values derived from licenseData
  const currentLicenseInfo = useMemo(() => {
    return licenseData?.[0];
  }, [licenseData]);

  const totalQuestions = useMemo(() => {
    return currentLicenseInfo?.totalQuestions || 0;
  }, [currentLicenseInfo]);

  const passingScore = useMemo(() => {
    return currentLicenseInfo?.passingScore || 0;
  }, [currentLicenseInfo]);

  const timeLimit = useMemo(() => {
    return currentLicenseInfo?.timeLimit || 0;
  }, [currentLicenseInfo]);

  // Array for rendering info items, makes it easier to add dividers
  const infoDetails = [
    {label: 'Số lượng câu hỏi', value: totalQuestions, unit: 'CÂU'},
    {label: 'Điểm đạt tối thiểu', value: passingScore, unit: 'ĐIỂM'},
    {label: 'Thời gian làm bài', value: timeLimit, unit: 'PHÚT'},
  ];

  return (
    <ScrollView style={styles.container}>
      {/* These titles are not in the provided image, styling retained from original code */}
      <Text style={styles.title}>{nameExam}</Text>
      <Text style={styles.titleLicense}>
        Hạng {licenseMapName[licenseValue]}
      </Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>THÔNG TIN BÀI THI</Text>
        <View style={styles.infoBox}>
          {infoDetails.map((item, index) => (
            <React.Fragment key={item.label}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>{item.label}</Text>
                <Text style={styles.infoValue}>
                  {item.value} {item.unit}
                </Text>
              </View>
              {index < infoDetails.length - 1 && (
                <View style={styles.divider} />
              )}
            </React.Fragment>
          ))}
        </View>

        {/* Note Section */}
        <View style={styles.noteContainer}>
          <Ionicons
            name="information-circle-outline"
            size={16} // Adjusted icon size
            color={COLORS.mainTabExamRed}
            style={styles.noteIcon}
          />
          <Text style={styles.noteText}>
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
    </ScrollView>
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
    fontSize: 40,
    fontWeight: 'bold',
    marginTop: 16,
    textAlign: 'center',
    color: COLORS.mainTabExamRed,
    textTransform: 'uppercase',
  },
  titleLicense: {
    fontSize: 25,
    fontWeight: 'bold',
    textAlign: 'center',
    color: COLORS.mainTabExamRed,
    textTransform: 'uppercase',
    marginBottom: 16, // Added some bottom margin
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    color: '#333333',
    fontSize: 16,
    fontWeight: 500,
    marginBottom: 12,
  },
  infoBox: {
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between', // Label on left, value on right
    alignItems: 'center',
    paddingVertical: 14, // Vertical padding for each row
  },
  infoLabel: {
    fontSize: 15, // Adjusted font size
    color: '#626262', // Grey color for label
  },
  infoValue: {
    fontSize: 15, // Adjusted font size
    color: COLORS.mainTabExamRed, // Red color for value
    fontWeight: 'bold', // Bolded value
  },
  divider: {
    height: 1,
    backgroundColor: '#EEEEEE', // Light grey color for divider
  },
  noteContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start', // Align icon with the start of the text (for multi-line)
    marginTop: 12, // Margin above the note section
  },
  noteIcon: {
    marginRight: 6,
    marginTop: 1, // Fine-tune vertical alignment with text
  },
  noteText: {
    flex: 1, // Allow text to take available space and wrap
    fontSize: 13,
    color: 'red',
    lineHeight: 18, // Adjusted line height for readability
  },
  button: {
    marginTop: 50,
    backgroundColor: COLORS.mainTabExamRed,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    width: '80%',
    alignSelf: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 23,
  },
  // Original styles.row and styles.infoText are no longer directly used for infoBox items
  // but kept here if used elsewhere or for reference.
  // row: {
  //   flexDirection: 'row',
  //   alignItems: 'center',
  // },
  // infoText: { // This style was too general, replaced by infoLabel and infoValue
  //   fontSize: 16,
  //   marginBottom: 8,
  //   lineHeight: 22,
  //   color: '#626262',
  // },
});

export default PracticeTestScreen;
