import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  SafeAreaView,
  Alert,
} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

const TeacherProfileScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {teacher} = route.params || {};

  // Mock detailed teacher data
  const teacherDetails = {
    id: teacher?.id || 1,
    name: 'Thầy Minh Tuấn',
    rating: 4.9,
    lessons: 8,
    location: 'Hà Nội',
    category: 'Dạy hạng B, C1',
    school: 'Trường Học Lái Xe Hoa Viên Cảnh Sát',
    avatar: 'https://i.postimg.cc/kgwgDtws/Thay-Cuong.png',
    address: '1 đgở 5 Milo Hải, Tp ẩM, Nam Từ Liêm, Hà Nội',
    reviews: [
      {
        id: 1,
        name: 'Thành Nguyên',
        rating: 5,
        comment: 'Hài lòng với thầy',
      },
      {
        id: 2,
        name: 'Thành Nguyên',
        rating: 5,
        comment: 'Hài lòng với thầy',
      },
    ],
    info: {
      fullName: 'Bùi Mạnh Cường',
      phone: '0388096589',
      note: '',
    },
  };

  const handleBookAppointment = () => {
    Alert.alert('Gọi yêu cầu đặt lịch', `Đặt lịch với ${teacherDetails.name}?`, [
      {text: 'Hủy', style: 'cancel'},
      {text: 'Đồng ý', onPress: () => console.log('Appointment booked')},
    ]);
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Icon
          key={i}
          name="star"
          size={14}
          color={i <= rating ? '#FFD700' : '#E0E0E0'}
        />,
      );
    }
    return stars;
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}>
          <Icon name="chevron-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Hồ sơ giáo viên</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Teacher Profile Card */}
        <View style={styles.profileCard}>
          <Image source={{uri: teacherDetails.avatar}} style={styles.avatar} />
          <View style={styles.profileInfo}>
            <Text style={styles.teacherName}>{teacherDetails.name}</Text>
            <View style={styles.ratingContainer}>
              <Icon name="star" size={16} color="#FFD700" />
              <Text style={styles.rating}>{teacherDetails.rating}</Text>
              <Text style={styles.lessons}>{teacherDetails.lessons} bài học</Text>
              <Text style={styles.location}>{teacherDetails.location}</Text>
              <Text style={styles.category}>{teacherDetails.category}</Text>
            </View>
            <Text style={styles.school}>{teacherDetails.school}</Text>
          </View>
        </View>

        {/* About Section */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Thông tin liên hệ</Text>
          <Text style={styles.aboutText}>
            Họ và tên *{'\n'}
            {teacherDetails.info.fullName}
          </Text>
          <View style={styles.infoItem}>
            <Icon name="location-outline" size={18} color="#666" />
            <Text style={styles.infoText}>{teacherDetails.address}</Text>
          </View>
        </View>

        {/* Pricing Section */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Định giá</Text>
          <View style={styles.pricingContainer}>
            <View style={styles.pricingIcon}>
              <MaterialIcons name="stars" size={60} color="#E0E0E0" />
            </View>
            <Text style={styles.pricingText}>
              Tùa ngượi vào và tái cầu cho đâm tiền
            </Text>
          </View>
        </View>

        {/* Contact Info Section */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Thông tin liện tiết</Text>
          <View style={styles.contactItem}>
            <Text style={styles.contactLabel}>Họ và tên *</Text>
            <Text style={styles.contactValue}>{teacherDetails.info.fullName}</Text>
            <TouchableOpacity style={styles.editButton}>
              <MaterialIcons name="edit" size={16} color="#666" />
            </TouchableOpacity>
          </View>
          <View style={styles.contactItem}>
            <Text style={styles.contactLabel}>Số điện thoại *</Text>
            <Text style={styles.contactValue}>{teacherDetails.info.phone}</Text>
            <TouchableOpacity style={styles.editButton}>
              <MaterialIcons name="edit" size={16} color="#666" />
            </TouchableOpacity>
          </View>
          <View style={styles.contactItem}>
            <Text style={styles.contactLabel}>Ghi chú</Text>
            <Text style={styles.contactValue}>
              {teacherDetails.info.note || 'Không có ghi chú'}
            </Text>
            <TouchableOpacity style={styles.editButton}>
              <MaterialIcons name="edit" size={16} color="#666" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Reviews Section */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Đánh giá</Text>
          {teacherDetails.reviews.map(review => (
            <View key={review.id} style={styles.reviewItem}>
              <View style={styles.reviewHeader}>
                <Text style={styles.reviewerName}>{review.name}</Text>
                <View style={styles.reviewStars}>
                  {renderStars(review.rating)}
                </View>
              </View>
              <Text style={styles.reviewComment}>{review.comment}</Text>
            </View>
          ))}
        </View>

        {/* Bottom Spacing */}
        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Book Button */}
      <View style={styles.bookButtonContainer}>
        <TouchableOpacity
          style={styles.bookButton}
          onPress={handleBookAppointment}>
          <Text style={styles.bookButtonText}>Gọi yêu cầu đặt lịch</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  backButton: {
    marginRight: 15,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  profileCard: {
    backgroundColor: '#E8F5FF',
    borderRadius: 12,
    padding: 20,
    marginTop: 20,
    alignItems: 'center',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 15,
    backgroundColor: '#f0f0f0',
  },
  profileInfo: {
    alignItems: 'center',
  },
  teacherName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  rating: {
    fontSize: 14,
    color: '#333',
    marginLeft: 5,
    marginRight: 15,
  },
  lessons: {
    fontSize: 12,
    color: '#666',
    marginRight: 15,
  },
  location: {
    fontSize: 12,
    color: '#666',
    marginRight: 15,
  },
  category: {
    fontSize: 12,
    color: '#666',
  },
  school: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 18,
  },
  sectionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginTop: 15,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  aboutText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 15,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 10,
    flex: 1,
    lineHeight: 18,
  },
  pricingContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  pricingIcon: {
    marginBottom: 15,
  },
  pricingText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  contactLabel: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  contactValue: {
    fontSize: 14,
    color: '#666',
    flex: 2,
  },
  editButton: {
    padding: 5,
  },
  reviewItem: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  reviewerName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  reviewStars: {
    flexDirection: 'row',
  },
  reviewComment: {
    fontSize: 14,
    color: '#666',
    lineHeight: 18,
  },
  bottomSpacing: {
    height: 100,
  },
  bookButtonContainer: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  bookButton: {
    backgroundColor: '#E53E3E',
    borderRadius: 8,
    paddingVertical: 15,
    alignItems: 'center',
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default TeacherProfileScreen;
