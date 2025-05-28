import {StyleSheet, Platform} from 'react-native';
import {COLORS} from '../../../utils/constants';

export const commonStyles = StyleSheet.create({
  cardShadow: {
    // ...Platform.select({
    //   ios: {
    //     shadowColor: '#000',
    //     shadowOffset: {width: 0, height: 2},
    //     shadowOpacity: 0.1, // Giảm độ đậm bóng
    //     shadowRadius: 4, // Tăng độ mờ bóng
    //   },
    //   android: {
    //     elevation: 3, // Độ nâng bóng trên Android
    //   },
    // }),
  },
  optionRow: {
    backgroundColor: COLORS.white,
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 15,
    borderWidth: 1,
    borderColor: COLORS.mediumGray,
  },
  optionRowSelected: {
    borderColor: COLORS.mainTabExamRed,
    backgroundColor: '#EBF8FF',
  },
  optionText: {
    fontSize: 16,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  optionTextSelected: {
    color: COLORS.mainTabExamRed,
    fontWeight: '600',
  },
  radioCircle: {
    width: 26, // Kích thước radio
    height: 26,
    borderRadius: 13,
    borderWidth: 2, // Viền dày hơn chút
    borderColor: COLORS.mediumGray, // Màu viền không chọn
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white, // Nền trắng khi không chọn
  },
  radioSelected: {
    backgroundColor: COLORS.mainTabExamRed, // Nền màu chính khi chọn
    borderColor: COLORS.mainTabExamRedBorderColor, // Viền màu chính khi chọn
  },
  radioUnselected: {
    // Giữ lại để rõ ràng, dù style mặc định đã là unselected
    borderColor: COLORS.mediumGray,
    backgroundColor: COLORS.white,
  },
  startButton: {
    backgroundColor: COLORS.mainTabExamRed,
    paddingVertical: 16, // Padding nút
    borderRadius: 12, // Bo góc nút
    alignItems: 'center',
    marginTop: 10, // Giảm khoảng cách trên nút chút
  },
  startButtonDisabled: {
    backgroundColor: COLORS.mediumGray, // Màu xám nhạt khi vô hiệu hóa
    opacity: 0.8,
  },
  startButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.textOnPrimary, // Chữ trắng trên nút
    // textTransform: 'uppercase', // Bỏ uppercase nếu muốn
  },
});
