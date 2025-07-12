import {useNavigation} from '@react-navigation/native';
import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  SafeAreaView,
  StatusBar,
  PermissionsAndroid,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import {Linking} from 'react-native';
import ToastService from '@utils/toast';
import FeatureDevelopmentModal from '@components/FeatureDevelopmentModal';

const ScheduleScreen = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [showDevelopmentModal, setShowDevelopmentModal] = useState(false);
  
  const consultations = [
    {
      id: 1,
      type: 'Sa hình',
      date: 'Thứ bảy',
      time: '10:00 - 11:00',
    },
    {
      id: 2,
      type: 'Đường trường',
      date: 'Thứ bảy',
      time: '10:00 - 11:00',
    },
    {
      id: 3,
      type: 'Sa hình',
      date: 'Thứ ba',
      time: '10:00 - 11:00',
    },
  ];

  const handleBookingPress = () => {
    setShowDevelopmentModal(true);
  };

  const makePhoneCallWithPermission = async phoneNumber => {
    try {
      // Kiểm tra permission trên Android
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CALL_PHONE,
          {
            title: 'Quyền gọi điện thoại',
            message: 'Ứng dụng cần quyền để thực hiện cuộc gọi',
            buttonNeutral: 'Hỏi sau',
            buttonNegative: 'Từ chối',
            buttonPositive: 'Đồng ý',
          },
        );

        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          ToastService.showError('Không thể gọi điện mà không có quyền')
          return;
        }
      }

      // Thực hiện cuộc gọi
      const phoneUrl = `tel:${phoneNumber}`;
      const supported = await Linking.canOpenURL(phoneUrl);

      if (supported) {
        await Linking.openURL(phoneUrl);
      } else {
        ToastService.showError('Thiết bị không hỗ trợ gọi điện')
      }
    } catch (error) {
      console.error('Lỗi:', error);
    }
  };

  return (
    <View style={[styles.container, {paddingTop: insets.top}]}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />
      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom: Math.max(insets.bottom + 80, 100)}}>
        {/* Doctor Info Card */}
        <View style={styles.doctorCard}>
          <Image
            source={{
              uri: 'https://i.postimg.cc/kgwgDtws/Thay-Cuong.png',
            }}
            style={styles.doctorImage}
          />
          <Text style={styles.doctorName}>Mạnh Cường</Text>
          <Text style={styles.doctorSpecialty}>Giáo viên dạy lái xe</Text>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.actionButton} onPress={() => makePhoneCallWithPermission("0333986980")}>
              <View style={styles.actionButtonCircle}>
                <Icon name="call" size={20} color="#FF6B9D" />
              </View>
              <Text style={styles.actionButtonText}>Gọi điện</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} onPress={() => setShowDevelopmentModal(true)}>
              <View style={styles.actionButtonCircle}>
                <Icon name="videocam" size={20} color="#FF6B9D" />
              </View>
              <Text style={styles.actionButtonText}>Zalo</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={handleBookingPress}>
              <View style={styles.actionButtonCircle}>
                <Icon name="chatbubble" size={20} color="#FF6B9D" />
              </View>
              <Text style={styles.actionButtonText}>Đặt lịch</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* About Doctor */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Đôi nét về giáo viên</Text>
          <Text style={styles.aboutText}>
            Với hơn 7 năm kinh nghiệm trong lĩnh vực đào tạo lái xe, thầy Mạnh Cường đã đồng hành cùng hàng nghìn học viên trên con đường chinh phục bằng lái. Chuyên môn vững vàng, tận tâm và kiên nhẫn trong từng bài học, thầy luôn mang đến cho học viên những kiến thức thực tiễn và kỹ năng lái xe an toàn nhất.
          </Text>
        </View>

        {/* Upcoming Schedules */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Lịch trống sắp tới</Text>

          {consultations.map(consultation => (
            <View key={consultation.id} style={styles.consultationItem}>
              <View style={styles.consultationIcon}>
                <Icon name="calendar" size={16} color="#FF6B9D" />
              </View>
              <View style={styles.consultationDetails}>
                <Text style={styles.consultationType}>{consultation.type}</Text>
                <Text style={styles.consultationTime}>
                  {consultation.date} • {consultation.time}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Book Appointment Button */}
        {/* <TouchableOpacity style={styles.bookButton}>
          <Text style={styles.bookButtonText}>Book Appointment</Text>
        </TouchableOpacity> */}
      </ScrollView>
      
      <FeatureDevelopmentModal
        visible={showDevelopmentModal}
        onClose={() => setShowDevelopmentModal(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  doctorCard: {
    backgroundColor: '#FFE8F0',
    borderRadius: 20,
    paddingVertical: 20,
    paddingHorizontal: 20,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 30,
  },
  doctorImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 15,
  },
  doctorName: {
    fontSize: 22,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  doctorSpecialty: {
    fontSize: 14,
    color: '#666',
    marginBottom: 25,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  actionButton: {
    alignItems: 'center',
  },
  actionButtonCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionButtonText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  aboutText: {
    fontSize: 14,
    lineHeight: 22,
    color: '#666',
    textAlign: 'justify',
  },
  consultationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  consultationIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFE8F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  consultationDetails: {
    flex: 1,
  },
  consultationType: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 3,
  },
  consultationTime: {
    fontSize: 13,
    color: '#666',
  },
  bookButton: {
    backgroundColor: '#FF6B9D',
    borderRadius: 25,
    paddingVertical: 18,
    alignItems: 'center',
    marginBottom: 30,
    shadowColor: '#FF6B9D',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  bookButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ScheduleScreen;
