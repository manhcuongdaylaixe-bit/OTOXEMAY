// components/QuestionBottomSheet.tsx
import React, {forwardRef, useCallback, useMemo, useState} from 'react';
import {View, Text, StyleSheet, Pressable, FlatList, Image} from 'react-native';
import {
  BottomSheetFlatList,
  BottomSheetModal,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {COLORS} from '@utils/constants';
import {getImageMap} from '@utils/helper';
import {useTypeHe} from '@hooks/useTypeHe';
const TAB = [
  {id: 0, name: 'Tất cả', value: 'all'},
  {id: 1, name: 'Câu đúng', value: 'right'},
  {id: 2, name: 'Câu sai', value: 'wrong'},
  {id: 3, name: 'Chưa làm', value: 'unanwserd'},
];
const QuestionItem = ({
  item,
  index,
  heValue,
  goToPage,
  handleClosePress,
  currentPage,
  setCurrentQuestionIndex,
}) => {
  let iconName = 'help-circle-outline';
  let iconColor = '#FFA500';

  if (!item.isWrong) {
    iconName = 'checkmark-circle';
    iconColor = '#4CAF50';
  }
  if (item.isWrong && item.lastAnsweredIndex) {
    iconName = 'close-circle';
    iconColor = '#F44336';
  }
  if (!item.lastAnsweredIndex) {
    iconName = 'alert-circle';
    iconColor = '#FFC107';
  }

  const isCurrentIndex = currentPage === item.position;

  return (
    <Pressable
      style={[
        styles.questionItemContainer,
        isCurrentIndex && {
          backgroundColor: 'rgba(232, 232, 232, 1)',
          //   borderBottomWidth: 0,
        },
      ]}
      onPress={() => {
        setCurrentQuestionIndex(item?.position || 0);
        goToPage(item?.position || 0);
        handleClosePress();
      }}>
      <Ionicons
        name={iconName}
        size={35}
        color={iconColor}
        style={styles.questionIcon}
      />
      <View style={styles.questionTextContainer}>
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          <Text style={styles.questionTitle}>
            Câu số {(item?.position || 0) + 1}
          </Text>
          {item?.isImportant && (
            <Text style={{marginLeft: 5, fontSize: 14}}>(Câu điểm liệt)</Text>
          )}
        </View>
        <Text style={styles.questionContent}>{item.content}</Text>
      </View>

      {item.img && (
        <Image
          source={getImageMap(item.img, heValue, item.typeLicense)}
          style={{width: 60, height: '100%'}}
          resizeMode="contain"
        />
      )}
      <Ionicons
        name="chevron-forward-outline"
        size={24}
        color={COLORS.mainTabExamRed}
      />
    </Pressable>
  );
};

const QuestionBottomSheet = forwardRef(
  (
    {
      onDismiss,
      handleSheetChanges,
      questions,
      parentTab,
      goToPage,
      handleClosePress,
      currentPage,
    },
    ref,
  ) => {
    const [tab, setTab] = useState(0);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const heValue = useTypeHe();
    const snapPoints = useMemo(() => ['80%'], []);
    const dataTab = useMemo(() => {
      return TAB;
    }, []);

    const questionFilter = useMemo(() => {
      //TAB loc ben ngoai la Câu sai hoặc Chưa làm
      if (parentTab === 1 || parentTab === 2) return questions;
      if (tab === 1) {
        // Cau dung
        return questions.filter(
          item => !item.isWrong && item.lastAnsweredIndex != null,
        );
      } else if (tab === 2) {
        // Câu sai
        return questions.filter(
          item => item.lastAnsweredIndex != null && item.isWrong === true,
        );
      } else if (tab === 3) {
        return questions.filter(item => item.lastAnsweredIndex == null);
      } else {
        return questions;
      }
    }, [parentTab, tab, questions]);

    const renderItem = useCallback(
      ({item, index}) => (
        <QuestionItem
          item={item}
          index={index}
          heValue={heValue}
          goToPage={goToPage}
          handleClosePress={handleClosePress}
          currentPage={currentPage}
          setCurrentQuestionIndex={setCurrentQuestionIndex}
        />
      ),
      [questionFilter, currentPage],
    );

    return (
      <BottomSheetModal
        ref={ref}
        index={0}
        snapPoints={snapPoints}
        enablePanDownToClose={true}
        enableDynamicSizing={false}
        // onDismiss={onDismiss}
        onChange={handleSheetChanges}
        containerStyle={{}}
        handleIndicatorStyle={{backgroundColor: '#fff'}}
        handleStyle={{
          backgroundColor: COLORS.mainTabExamRed,
          borderTopLeftRadius: 15,
          borderTopRightRadius: 15,
        }}>
        <View style={styles.header}>
          <Text style={styles.title}>Danh sách câu hỏi</Text>
          {parentTab === 0 && (
            <View
              style={{
                flexDirection: 'row',
                gap: 15,
                justifyContent: 'center',
                flexWrap: 'wrap',
                marginTop: 5,
                marginBottom: 10,
              }}>
              {dataTab?.map(item => (
                <Pressable
                  onPress={() => setTab(item.id)}
                  key={item.id}
                  style={[
                    {padding: 2},
                    item.id === tab && {
                      borderBottomWidth: 2,
                      borderBottomColor: '#fff',
                    },
                  ]}>
                  <Text
                    style={{
                      color: '#fff',
                      textTransform: 'uppercase',
                      textAlign: 'center',
                      fontSize: 16,
                      fontWeight: 600,
                    }}>
                    {item.name}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        {questionFilter?.length > 0 ? (
          <BottomSheetFlatList
            data={questionFilter}
            keyExtractor={i => i._id}
            renderItem={renderItem}
            contentContainerStyle={styles.contentContainer}
            windowSize={20}
            maxToRenderPerBatch={10}
            initialNumToRender={10}
          />
        ) : (
          <View
            style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
            <Text style={{fontStyle: 'italic', lineHeight: 20}}>
              Bạn chưa có câu nào ở đây.
            </Text>
            <Text style={{fontStyle: 'italic'}}>
              Hãy làm bài để cập nhật danh sách nhé.
            </Text>
          </View>
        )}
      </BottomSheetModal>
    );
  },
);
const styles = StyleSheet.create({
  header: {
    backgroundColor: COLORS.mainTabExamRed,
  },
  title: {
    fontSize: 18,
    textAlign: 'center',
    fontWeight: 600,
    color: '#fff',
    textTransform: 'uppercase',
    marginVertical: 10,
  },
  body: {
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  contentContainer: {
    paddingHorizontal: 10,
    paddingTop: 10,
    paddingBottom: 50,
  },
  questionItemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingVertical: 10,
  },
  questionIcon: {
    marginRight: 10,
  },
  questionTextContainer: {
    flex: 1,
  },
  questionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#333',
  },
  questionContent: {
    fontWeight: 400,
    color: '#7D7B7B',
    marginRight: 5,
  },

  questionDetail: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});

export default QuestionBottomSheet;
