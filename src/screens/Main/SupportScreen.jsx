import {COLORS} from '@utils/constants';
import React, {useState} from 'react';
import {
  Alert,
  Linking,
  PermissionsAndroid,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';

import MailIcon from '@assets/iconApp/Mail.svg';
import CallIcon from '@assets/iconApp/Call.svg';
import ToastService from '@utils/toast';

export default function SupportScreen() {
  const [feedback, setFeedback] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);

  const supportTags = [
    'Sai đáp án / nội dung',
    'Lỗi tính năng',
    'Lỗi giao diện',
    'Không nhận OTP / Kết nối',
    'Khác',
  ];

  const toggleTag = tag => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleSendFeedback = () => {
    if (!feedback.trim()) {
      Alert.alert('Thông báo', 'Vui lòng nhập nội dung phản hồi');
      return;
    }

    if (selectedTags.length === 0) {
      Alert.alert('Thông báo', 'Vui lòng chọn ít nhất một loại phản hồi');
      return;
    }

    // Tạo nội dung email
    const subject = 'Phản hồi từ ứng dụng OTOXEMAY';
    const selectedTagsText =
      selectedTags.length > 0 ? selectedTags.join(', ') : 'Không có';
    const body = `Loại phản hồi: ${selectedTagsText}\n\nMô tả chi tiết:\n${feedback}`;

    // Tạo mailto URL
    const mailtoUrl = `mailto:manhcuongdaylaixe@gmail.com?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;

    // Mở ứng dụng email
    Linking.openURL(mailtoUrl)
      .then(() => {
        // Reset form sau khi mở email thành công
        setFeedback('');
        setSelectedTags([]);
        Alert.alert(
          'Thành công',
          'Đã mở ứng dụng email. Vui lòng gửi email để hoàn tất phản hồi.',
        );
      })
      .catch(() => {
        Alert.alert(
          'Lỗi',
          'Không thể mở ứng dụng email. Vui lòng kiểm tra cài đặt.',
        );
      });
  };

  const handleEmail = () => {
    Linking.openURL('mailto:manhcuongdaylaixe@gmail.com');
  };

  const handleCall = async () => {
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
      const phoneUrl = `tel:0333986980`;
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
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Liên hệ ngay */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Liên hệ ngay</Text>

          <Pressable style={styles.contactItem} onPress={handleEmail}>
            <View style={styles.contactIcon}>
              <MailIcon />
            </View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactLabel}>Email hỗ trợ:</Text>
              <Text style={styles.contactSubtitle}>
                Phản hồi trong vòng 24h
              </Text>
              <Text style={styles.contactValue}>
                manhcuongdaylaixe@gmail.com
              </Text>
            </View>
          </Pressable>

          <Pressable style={styles.contactItem} onPress={handleCall}>
            <View style={styles.contactIcon}>
              <CallIcon />
            </View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactLabel}>Hotline:</Text>
              <Text style={styles.contactValue}>0333 986 980</Text>
            </View>
          </Pressable>
        </View>

        {/* Báo lỗi & Góp ý */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Báo lỗi & Góp ý</Text>
          <Text style={styles.sectionSubtitle}>
            Góp ý để đội ngũ chúng tôi biết để được hỗ trợ tốt nhất
          </Text>

          {/* Tags */}
          <View style={styles.tagsContainer}>
            {supportTags.map((tag, index) => (
              <Pressable
                key={index}
                style={[
                  styles.tag,
                  selectedTags.includes(tag) && styles.tagSelected,
                ]}
                onPress={() => toggleTag(tag)}>
                <Text
                  style={[
                    styles.tagText,
                    selectedTags.includes(tag) && styles.tagTextSelected,
                  ]}>
                  {tag}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Feedback Input */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Mô tả</Text>
            <TextInput
              style={styles.textInput}
              multiline
              numberOfLines={6}
              placeholder="Mô tả lỗi hoặc góp ý..."
              placeholderTextColor="#999"
              value={feedback}
              onChangeText={setFeedback}
              textAlignVertical="top"
              autoCorrect={true}
              spellCheck={true}
              keyboardType="default"
              returnKeyType="default"
            />
          </View>

          {/* Submit Button */}
          <Pressable
            style={[
              styles.submitButton,
              (selectedTags.length === 0 || !feedback.trim()) &&
                styles.submitButtonDisabled,
            ]}
            onPress={handleSendFeedback}
            disabled={selectedTags.length === 0 || !feedback.trim()}>
            <Text
              style={[
                styles.submitButtonText,
                (selectedTags.length === 0 || !feedback.trim()) &&
                  styles.submitButtonTextDisabled,
              ]}>
              Gửi phản hồi
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
  },
  section: {
    backgroundColor: '#fff',
    marginBottom: 4,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginVertical: 10,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    // Shadow cho iOS
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    // Shadow cho Android
    elevation: 3,
  },
  contactIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  contactInfo: {
    flex: 1,
  },
  contactLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  contactSubtitle: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  contactValue: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
    textDecorationLine: 'underline',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  tag: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  tagSelected: {
    backgroundColor: COLORS.mainTabExamRed,
    borderColor: COLORS.mainTabExamRed,
  },
  tagText: {
    fontSize: 14,
    color: '#666',
  },
  tagTextSelected: {
    color: '#fff',
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f8f9fa',
    minHeight: 120,
  },
  submitButton: {
    backgroundColor: COLORS.mainTabExamRed,
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc',
    opacity: 0.5,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  submitButtonTextDisabled: {
    color: '#999',
  },
});
