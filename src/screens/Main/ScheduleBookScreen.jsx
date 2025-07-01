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
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

const ScheduleBookScreen = () => {
  const navigation = useNavigation();
  const [selectedLocation, setSelectedLocation] = useState('Cao tốc');
  const [selectedDate, setSelectedDate] = useState(14);
  const [selectedTime, setSelectedTime] = useState('2:30 PM');

  const locations = [
    {id: 1, name: 'Cao tốc'},
    {id: 2, name: 'Nội thành'},
  ];

  const dates = [
    {date: 12, day: 'TUE'},
    {date: 13, day: 'WED'},
    {date: 14, day: 'THU'},
    {date: 15, day: 'FRI'},
    {date: 16, day: 'SAT'},
    {date: 17, day: 'SUN'},
  ];

  const timeSlots = [
    {time: '9:30 AM', available: true},
    {time: '11:30 AM', available: true},
    {time: '12:30 AM', available: true},
    {time: '1:30 PM', available: true},
    {time: '2:30 PM', available: true},
    {time: '3:30 PM', available: true},
    {time: '4:30 PM', available: true},
    {time: '5:30 PM', available: true},
    {time: '6:30 PM', available: true},
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Doctor Info */}
        <View style={styles.doctorInfo}>
          <Image
            source={{
              uri: 'https://i.postimg.cc/kgwgDtws/Thay-Cuong.png',
            }}
            style={styles.doctorImage}
          />
          <View style={styles.doctorDetails}>
            <Text style={styles.doctorName}>Mạnh Cường</Text>
            <Text style={styles.doctorSpecialty}>Chuyên viên dạy lái xe</Text>
          </View>
        </View>

        {/* Pick Location */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Chọn địa điểm</Text>
          <View style={styles.locationContainer}>
            {locations.map(location => (
              <TouchableOpacity
                key={location.id}
                style={[
                  styles.locationButton,
                  selectedLocation === location.name &&
                    styles.selectedLocationButton,
                ]}
                onPress={() => setSelectedLocation(location.name)}>
                <Text
                  style={[
                    styles.locationButtonText,
                    selectedLocation === location.name &&
                      styles.selectedLocationButtonText,
                  ]}>
                  {location.name}
                </Text>
                {selectedLocation === location.name && (
                  <Icon name="checkmark" size={16} color="#FFFFFF" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Select Date */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Chọn ngày</Text>
            <Text style={styles.monthYear}>January, 2025</Text>
          </View>
          <View style={styles.dateContainer}>
            {dates.map(dateItem => (
              <TouchableOpacity
                key={dateItem.date}
                style={[
                  styles.dateButton,
                  selectedDate === dateItem.date && styles.selectedDateButton,
                ]}
                onPress={() => setSelectedDate(dateItem.date)}>
                <Text
                  style={[
                    styles.dateButtonDay,
                    selectedDate === dateItem.date &&
                      styles.selectedDateButtonDay,
                  ]}>
                  {dateItem.day}
                </Text>
                <Text
                  style={[
                    styles.dateButtonDate,
                    selectedDate === dateItem.date &&
                      styles.selectedDateButtonDate,
                  ]}>
                  {dateItem.date}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Select Schedule Time */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Chọn thời gian</Text>
          <View style={styles.timeContainer}>
            {timeSlots.map((slot, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.timeButton,
                  selectedTime === slot.time && styles.selectedTimeButton,
                  !slot.available && styles.disabledTimeButton,
                ]}
                onPress={() => slot.available && setSelectedTime(slot.time)}
                disabled={!slot.available}>
                <Text
                  style={[
                    styles.timeButtonText,
                    selectedTime === slot.time && styles.selectedTimeButtonText,
                    !slot.available && styles.disabledTimeButtonText,
                  ]}>
                  {slot.time}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Confirm Appointment Button */}
        <TouchableOpacity style={styles.confirmButton}>
          <Text style={styles.confirmButtonText}>XÁC NHẬN ĐẶT LỊCH</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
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
  doctorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFE8F0',
    borderRadius: 15,
    padding: 15,
    marginTop: 20,
    marginBottom: 30,
  },
  doctorImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 15,
  },
  doctorDetails: {
    flex: 1,
  },
  doctorName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 3,
  },
  doctorSpecialty: {
    fontSize: 13,
    color: '#666',
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  monthYear: {
    fontSize: 14,
    color: '#666',
  },
  locationContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    gap: 8,
  },
  selectedLocationButton: {
    backgroundColor: '#6C5CE7',
    borderColor: '#6C5CE7',
  },
  locationButtonText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  selectedLocationButtonText: {
    color: '#FFFFFF',
  },
  dateContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dateButton: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 8,
    minWidth: 45,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  selectedDateButton: {
    backgroundColor: '#6C5CE7',
    borderColor: '#6C5CE7',
  },
  dateButtonDay: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  selectedDateButtonDay: {
    color: '#FFFFFF',
  },
  dateButtonDate: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  selectedDateButtonDate: {
    color: '#FFFFFF',
  },
  timeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  timeButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    minWidth: 90,
    alignItems: 'center',
  },
  selectedTimeButton: {
    backgroundColor: '#6C5CE7',
    borderColor: '#6C5CE7',
  },
  disabledTimeButton: {
    backgroundColor: '#F5F5F5',
    borderColor: '#E5E5E5',
  },
  timeButtonText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  selectedTimeButtonText: {
    color: '#FFFFFF',
  },
  disabledTimeButtonText: {
    color: '#CCC',
  },
  confirmButton: {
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
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 1,
  },
});

export default ScheduleBookScreen;
