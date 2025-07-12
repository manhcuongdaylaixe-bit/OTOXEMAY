import {useNavigation} from '@react-navigation/native';
import {BOTTOM_HEIGHT, BOTTOM_HEIGHT_PADDING, COLORS} from '@utils/constants';
import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';
// Assuming you might use a library for icons, e.g., react-native-vector-icons
import Icon from 'react-native-vector-icons/Ionicons';

const SectionHeader = ({title}) => (
  <View style={styles.sectionHeader}>
    <Text style={styles.sectionHeaderText}>{title}</Text>
  </View>
);

const CourseItem = ({text, onPress, iconName}) => (
  <TouchableOpacity style={styles.courseItem} onPress={onPress}>
    <Icon name={iconName} size={24} color="#556080" />
    <Text style={styles.courseItemText}>{text}</Text>
  </TouchableOpacity>
);

const CoursesScreen = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const handlePress = id => {
    navigation.navigate('LessonScreen', {id});
  };
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom: insets.bottom + 70}}>
        <SectionHeader title="Khoá học lái xe máy" />
        <CourseItem
          text="Bài thi bằng lái xe hạng A1"
          onPress={() => handlePress('a1')}
          iconName="book-outline"
        />
        <CourseItem
          text="Bài thi bằng lái xe hạng A2"
          onPress={() => handlePress('a2')}
          iconName="book-outline"
        />

        <SectionHeader title="Khoá học lái ô tô hạng B" />
        <CourseItem
          text="Bài thi đường trường"
          onPress={() => handlePress('b_duong_truong')}
          iconName="car-sport-outline"
        />
        <CourseItem
          text="Bài thi sa hình"
          onPress={() => handlePress('b_sa_hinh')}
          iconName="car-outline"
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f2f5', // Soft background color
    // paddingTop: 20,
  },
  sectionHeader: {
    backgroundColor: COLORS.mainTabExamRed, // Softer header background
    paddingVertical: 12,
    paddingHorizontal: 15,
    marginVertical: 10,
    borderRadius: 8, // Rounded corners
    alignSelf: 'stretch', // Make header fill the width
    marginHorizontal: 15, // Add horizontal margin
  },
  sectionHeaderText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.lightGray, // Darker text for contrast
    textAlign: 'center', // Center text
  },
  courseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff', // White background for items
    borderRadius: 8, // Rounded corners
    paddingVertical: 15,
    paddingHorizontal: 15,
    marginHorizontal: 15, // Add horizontal margin
    marginVertical: 5, // Space between items
    shadowColor: '#000', // Subtle shadow
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2, // For Android shadow
  },
  courseItemText: {
    flex: 1, // Allow text to take up remaining space
    fontSize: 16,
    color: '#333', // Dark grey text
    marginLeft: 10,
  },
});

export default CoursesScreen;
