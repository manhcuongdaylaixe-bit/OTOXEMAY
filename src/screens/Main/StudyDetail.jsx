import CommonHeader from '@components/CommonHeader';
import {useRoute} from '@react-navigation/native';
import {useQuery} from '@realm/react';
import React, {useRef, useState} from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import PagerView from 'react-native-pager-view';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {Question} from '../../realm/schema';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {COLORS} from '@utils/constants';

const {width: screenWidth} = Dimensions.get('window');

const StudyDetail = () => {
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const params = route.params;
  const pagerRef = useRef(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [answers, setAnswers] = useState({});
  console.log('answers', answers);
  const questionType = params?.questionType || 1;
  const questions = useQuery(
    {
      type: Question,
      query: collection =>
        collection.filtered('questionType == $0', questionType),
    },
    [questionType],
  );

  const goToPage = page => {
    console.log('page', page);
    if (pagerRef.current && page >= 0 && page < questions.length) {
      pagerRef.current?.scrollToIndex({index: page, animated: true});
    }
  };

  const handleAnswer = (questionId, answerIndex) => {
    if (!questionId || answerIndex == null) return;
    setAnswers(prev => ({
      ...prev,
      [questionId]: answerIndex,
    }));
  };

  const disabledPrevPage = currentPage === 0;
  const disabledNextPage = currentPage === (questions?.length || 2) - 1;
  const renderItem = ({item, index}) => {
    const choices = [item.option1, item.option2, item.option3, item.option4];

    return (
      <View key={item._id} style={styles.page}>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            paddingVertical: 5,
          }}>
          <Text style={styles.questionText}>
            Câu {index + 1}/{questions.length}{' '}
            {item?.mustPass && (
              <Ionicons name="flash-outline" size={13} color="#d4a700" />
            )}
          </Text>
          <TouchableOpacity
            onPress={() => {}}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
            <Ionicons
              name={item.bookMark ? 'bookmark' : 'bookmark-outline'}
              size={18}
              color={item.bookMark ? 'red' : 'black'}
            />
          </TouchableOpacity>
        </View>

        <ScrollView
          bounces={false}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{paddingBottom: insets.bottom + 10}}>
          <View
            style={{backgroundColor: '#F5F5F5', borderRadius: 5, padding: 10, marginBottom: 20}}>
            <Text style={styles.questionContent}>{item.content}</Text>
          </View>
          {item.img && (
            <Image
              source={{uri: item.image}}
              style={{width: '100%', height: 200, marginVertical: 10}}
              resizeMode="contain"
            />
          )}
          {choices?.map((choice, cIdx) => {
            if (!choice) return;
            return (
              <View key={cIdx} style={{marginBottom: 8}}>
                {choice && (
                  <TouchableOpacity
                    style={[
                      styles.choice,
                      answers[item._id] === cIdx && styles.choiceSelected,
                    ]}
                    onPress={() => handleAnswer(item._id, cIdx)}>
                    <Text style={styles.textChoice}>{`${
                      cIdx + 1
                    }. ${choice}`}</Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          })}
        </ScrollView>
      </View>
    );
  };

  const onViewableItemsChanged = useRef(({viewableItems}) => {
    if (viewableItems.length > 0) {
      setCurrentPage(viewableItems[0].index);
    }
  }).current;

  const viewabilityConfig = {
    itemVisiblePercentThreshold: 50,
  };
  return (
    <View style={styles.container}>
      <CommonHeader centerContent={params?.header || 'Lý thuyết'} />
      <FlatList
        data={questions}
        ref={pagerRef}
        horizontal
        pagingEnabled
        keyExtractor={item => item._id.toString()}
        renderItem={renderItem}
        initialScrollIndex={0}
        windowSize={3}
        initialNumToRender={1}
        maxToRenderPerBatch={2}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        showsHorizontalScrollIndicator={false}
      />
      {/* Thanh điều hướng */}
      <View
        style={[
          styles.navButtons,
          {paddingBottom: insets.bottom, paddingTop: 10},
        ]}>
        <TouchableWithoutFeedback
          disabled={disabledPrevPage}
          onPress={() => goToPage(currentPage - 1)}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
          <Ionicons
            name={
              disabledPrevPage
                ? 'arrow-back-circle-outline'
                : 'arrow-back-circle'
            }
            size={38}
            // color="red"
          />
        </TouchableWithoutFeedback>
        <TouchableWithoutFeedback
          disabled={disabledNextPage}
          onPress={() => goToPage(currentPage + 1)}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
          <Ionicons
            name={
              disabledNextPage
                ? 'arrow-forward-circle-outline'
                : 'arrow-forward-circle'
            }
            size={38}
            // color="red"
          />
        </TouchableWithoutFeedback>
      </View>
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
    backgroundColor: COLORS.lightGray,
  },
  page: {paddingHorizontal: 10, paddingTop: 5, width: screenWidth},
  questionText: {fontSize: 14, color: 'grey'},
  questionContent: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
    color: COLORS.mainTabExamRed,
  },
  choice: {
    paddingVertical: 15,
    paddingHorizontal: 2,
    borderRadius: 12,
    // border: '1px solid #D0D0D0',
    borderWidth: 1,
    borderColor: '#D0D0D0',
  },
  choiceSelected: {
    backgroundColor: '#cce5ff',
    // borderWidth: 0.2,
    // borderColor: 'green',
    borderRadius: 5,
  },
  textChoice: {
    // marginLeft: 5,
    lineHeight: 22,
  },

  navButtons: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 40,
    backgroundColor: '#fff',
  },
});

export default StudyDetail;
