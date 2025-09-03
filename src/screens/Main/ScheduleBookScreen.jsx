import {useNavigation} from '@react-navigation/native';
import { BOTTOM_HEIGHT, BOTTOM_HEIGHT_PADDING, COLORS } from '@utils/constants';
import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  SafeAreaView,
  TextInput,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

const ScheduleBookScreen = () => {
  const navigation = useNavigation();
  const [searchText, setSearchText] = useState('');

  // Mock data for teachers
  const teachers = [
    {
      id: 1,
      name: 'Thầy Minh Tuấn',
      rating: 4.9,
      lessons: 8,
      location: 'Hà Nội',
      school: 'Trường Học Lái Xe Hoa Viên Cảnh Sát',
      avatar: 'https://i.postimg.cc/kgwgDtws/Thay-Cuong.png',
      isPopular: true,
    },
    {
      id: 2,
      name: 'Thầy Minh Tuấn',
      rating: 4.9,
      lessons: 8,
      location: 'Hà Nội',
      school: 'Trường Học Lái Xe Hoa Viên Cảnh Sát',
      avatar: 'https://i.postimg.cc/kgwgDtws/Thay-Cuong.png',
      isPopular: true,
    },
    {
      id: 3,
      name: 'Thầy Minh Tuấn',
      rating: 4.9,
      lessons: 8,
      location: 'Hà Nội',
      school: 'Trường Học Lái Xe Hoa Viên Cảnh Sát',
      avatar: 'https://i.postimg.cc/kgwgDtws/Thay-Cuong.png',
      isPopular: true,
    },
    {
      id: 4,
      name: 'Thầy Minh Tuấn',
      rating: 4.9,
      lessons: 8,
      location: 'Hà Nội',
      school: 'Trường Học Lái Xe Hoa Viên Cảnh Sát',
      avatar: 'https://i.postimg.cc/kgwgDtws/Thay-Cuong.png',
      isPopular: true,
    },
  ];

  const handleTeacherPress = teacher => {
    navigation.navigate('TeacherProfileScreen', {teacher});
  };

  const handleBookNow = teacher => {
    Alert.alert('Đặt lịch ngay', `Đặt lịch với ${teacher.name}?`, [
      {text: 'Hủy', style: 'cancel'},
      {text: 'Đồng ý', onPress: () => console.log('Booking confirmed')},
    ]);
  };

  const renderTeacherCard = teacher => (
    <View key={teacher.id} style={styles.teacherCard}>
      <TouchableOpacity
        style={styles.teacherInfo}
        onPress={() => handleTeacherPress(teacher)}>
        <Image source={{uri: teacher.avatar}} style={styles.avatar} />
        <View style={styles.teacherDetails}>
          <Text style={styles.teacherName}>{teacher.name}</Text>
          <View style={styles.ratingContainer}>
            <Icon name="star" size={12} color="#FFD700" />
            <Text style={styles.rating}>{teacher.rating}</Text>
            <Text style={styles.lessons}>{teacher.lessons} bài học</Text>
            <Text style={styles.location}>{teacher.location}</Text>
          </View>
          <Text style={styles.school}>{teacher.school}</Text>
        </View>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.bookButton}
        onPress={() => handleBookNow(teacher)}>
        <Text style={styles.bookButtonText}>Đặt lịch ngay</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.wrapper}>
      {/* Header Banner */}
      {/* <View style={styles.banner}>
        <Text style={styles.bannerTitle}>Bạn là giáo viên dạy lái xe?</Text>
        <View style={styles.bannerContent}>
          <View style={styles.bannerLeft}>
            <View style={styles.checkItem}>
              <Icon name="checkmark" size={16} color="#fff" />
              <Text style={styles.checkText}>Cơ I còn mệt hơn trước - họp với tư dẫng kỹ</Text>
            </View>
            <View style={styles.checkItem}>
              <Icon name="checkmark" size={16} color="#fff" />
              <Text style={styles.checkText}>Tự động sắp xếp lịch dạy học</Text>
            </View>
            <View style={styles.checkItem}>
              <Icon name="checkmark" size={16} color="#fff" />
              <Text style={styles.checkText}>Tăng hiệu suất - tăng thu nhập</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.registerButton}>
            <Text style={styles.registerButtonText}>Đăng ký ngay</Text>
          </TouchableOpacity>
        </View>
      </View> */}

      {/* Search */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm thầy giáo theo tên hoặc nơi dạy"
            value={searchText}
            onChangeText={setSearchText}
            placeholderTextColor="#999"
          />
          <Icon
            name="search"
            size={20}
            color="#999"
            style={styles.searchIcon}
          />
        </View>
      </View>

      {/* Teachers List */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View
          style={{
            backgroundColor: '#FFEFEF',
            padding: 15,
            borderRadius: 10,
            marginBottom: 15,
          }}>
          <View style={styles.sectionHeader}>
            <Icon name="trending-up" size={20} color={COLORS.mainTabExamRed} />
            <Text style={styles.sectionTitle}>Hướng dẫn đặt lịch</Text>
          </View>

          <Text style={styles.instructionText}>
            <Text style={styles.stepText}>Bước 1:</Text> Chọn thầy giáo phù hợp từ danh sách bên dưới{'\n'}
            <Text style={styles.stepText}>Bước 2:</Text> Gửi yêu cầu. Thầy lịch sẽ xử phê duyệt trong 24h{'\n'}
            <Text style={styles.stepText}>Bước 3:</Text> Sau khi được duyệt đặt và theo dõi số giờ học
          </Text>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Danh sách thầy giáo</Text>
        </View>

        {teachers.map(teacher => renderTeacherCard(teacher))}
      </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  wrapper: {
    flex: 1,
    paddingBottom: BOTTOM_HEIGHT_PADDING,
  },
  banner: {
    backgroundColor: '#E53E3E',
    padding: 20,
    borderBottomLeftRadius: 15,
    borderBottomRightRadius: 15,
  },
  bannerTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  bannerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  bannerLeft: {
    flex: 1,
  },
  checkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  checkText: {
    color: '#fff',
    fontSize: 12,
    marginLeft: 8,
    flex: 1,
  },
  registerButton: {
    backgroundColor: '#fff',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  registerButtonText: {
    color: '#E53E3E',
    fontSize: 12,
    fontWeight: 'bold',
  },
  searchContainer: {
    padding: 20,
    // backgroundColor: '#f8f9fa',
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 25,
    paddingHorizontal: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    color: '#333',
  },
  searchIcon: {
    marginLeft: 10,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.mainTabExamRed,
    marginLeft: 8,
  },
  instructionText: {
    fontSize: 13,
    color: '#666',
    lineHeight: 20,
  },
  stepText: {
    fontSize: 13,
    color: COLORS.mainTabExamRed,
    fontWeight: 'bold',
    lineHeight: 20,
  },
  teacherCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 3,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  teacherInfo: {
    flexDirection: 'row',
    marginBottom: 15,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#f0f0f0',
  },
  teacherDetails: {
    flex: 1,
    marginLeft: 15,
  },
  teacherName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  rating: {
    fontSize: 12,
    color: '#333',
    marginLeft: 3,
    marginRight: 10,
  },
  lessons: {
    fontSize: 12,
    color: '#666',
    marginRight: 10,
  },
  location: {
    fontSize: 12,
    color: '#666',
  },
  school: {
    fontSize: 12,
    color: '#666',
    lineHeight: 16,
  },
  bookButton: {
    backgroundColor: '#E53E3E',
    borderRadius: 6,
    paddingVertical: 10,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default ScheduleBookScreen;
