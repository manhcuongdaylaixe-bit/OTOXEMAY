import {useNavigation} from '@react-navigation/native';
import {BOTTOM_HEIGHT, BOTTOM_HEIGHT_PADDING, COLORS} from '@utils/constants';
import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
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
  const handlePress = () => {
    navigation.navigate('LessonScreen');
  };
  return (
    <SafeAreaView
      style={[styles.container, {paddingBottom: insets.bottom + 40}]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom: 30}}>
        <SectionHeader title="Tổng quan khoá học lái xe ô tô (xe máy)" />
        <CourseItem
          text="Luật trật tự an toàn giao thông đường bộ"
          onPress={handlePress}
          iconName="book-outline"
        />

        <SectionHeader title="Luật trật tự an toàn giao thông đường bộ" />
        <CourseItem
          text="Chương 1: Khái niệm quy tắc"
          onPress={handlePress}
          iconName="bookmark-outline"
        />
        <CourseItem
          text="Chương 2: Quy tắc giao thông đường bộ"
          onPress={handlePress}
          iconName="bookmark-outline"
        />
        <CourseItem
          text="Chương 2: Phương tiện tham gia giao thông đường bộ"
          onPress={handlePress}
          iconName="bookmark-outline"
        />

        <SectionHeader title="Kỹ thuật lái xe" />
        <CourseItem
          text="Học vỡ"
          onPress={handlePress}
          iconName="car-sport-outline"
        />
        <CourseItem
          text="Ghéo chuồng dọc, ghép chuồng ngang"
          onPress={handlePress}
          iconName="car-outline"
        />

        <SectionHeader title="Bài thi thực hành" />
        <CourseItem
          text="Bài thi sa hình"
          onPress={handlePress}
          iconName="clipboard-outline"
        />
        <CourseItem
          text="Bài thi đường trường"
          onPress={handlePress}
          iconName="road-outline"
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
