import React, {forwardRef} from 'react';
import {FlatList, Dimensions, StyleSheet} from 'react-native';

const {width: screenWidth} = Dimensions.get('window');

const ExamPager = forwardRef(
  (
    {questions, renderItem, onViewableItemsChanged, initialScrollIndex = 0},
    ref,
  ) => {
    const viewabilityConfig = {
      itemVisiblePercentThreshold: 50,
    };
    if (!questions.length || !renderItem) return <></>;
    console.log('questions.length', questions.length)
    return (
      <FlatList
        data={questions}
        ref={ref}
        horizontal
        pagingEnabled
        keyExtractor={item => item._id.toString()}
        renderItem={renderItem}
        getItemLayout={(data, index) => ({
          length: screenWidth,
          offset: screenWidth * index,
          index,
        })}
        initialScrollIndex={initialScrollIndex}
        windowSize={10}
        initialNumToRender={1}
        maxToRenderPerBatch={3}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        showsHorizontalScrollIndicator={false}
        // contentContainerStyle={styles.pagerStyle}
      />
    );
  },
);

const styles = StyleSheet.create({
  pagerStyle: {
    flex: 1,
  },
});

export default ExamPager;
