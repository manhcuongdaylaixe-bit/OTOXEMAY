import React from 'react';
import {
  View,
  Text,
  TouchableWithoutFeedback,
  StyleSheet,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {COLORS} from '@utils/constants'; // Đảm bảo đường dẫn này đúng

const ExamNavigationBar = ({
  currentPage,
  totalQuestions,
  onGoToPage,
  onShowQuestionPopup,
  hideQuestionPopUp,
}) => {
  const insets = useSafeAreaInsets();

  const disabledPrevPage = currentPage === 0;
  const disabledNextPage = currentPage === (totalQuestions || 1) - 1;

  return (
    <View style={styles.navButtons}>
      <View
        style={[
          styles.navMain,
          {marginBottom: insets.bottom, paddingVertical: 10},
        ]}>
        <TouchableWithoutFeedback
          disabled={disabledPrevPage}
          onPress={() => onGoToPage(currentPage - 1)}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
          <Ionicons
            name={
              disabledPrevPage
                ? 'arrow-back-circle-outline'
                : 'arrow-back-circle'
            }
            size={38}
            color="#fff"
          />
        </TouchableWithoutFeedback>

        {!hideQuestionPopUp && (
          <Pressable
            onPress={onShowQuestionPopup}
            hitSlop={{top: 20, bottom: 20, left: 20, right: 20}}
            style={{
              alignItems: 'center',
              height: '100%',
              paddingHorizontal: 20,
              justifyContent: 'center',
            }}>
            <Text style={styles.centerText}>Danh sách câu hỏi</Text>
          </Pressable>
        )}

        <TouchableWithoutFeedback
          disabled={disabledNextPage}
          onPress={() => onGoToPage(currentPage + 1)}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
          <Ionicons
            name={
              disabledNextPage
                ? 'arrow-forward-circle-outline'
                : 'arrow-forward-circle'
            }
            size={38}
            color="#fff"
          />
        </TouchableWithoutFeedback>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  navButtons: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.mainTabExamRed,
  },
  navMain: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 30,
    alignItems: 'center',
  },
  centerText: {
    fontSize: 16,
    textTransform: 'uppercase',
    fontWeight: 500,
    color: '#fff',
  },
});

export default ExamNavigationBar;
