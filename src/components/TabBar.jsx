import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Dimensions,
  StyleSheet,
} from 'react-native';
import {COLORS} from '../utils/constants';

const TabBar = ({selectedTab, onTabChange, TABS}) => {
  const flatListRef = useRef(null);

  const handlePress = index => {
    onTabChange(index);

    flatListRef.current.scrollToIndex({
      index: index,
      animated: true,
      viewPosition: 0.5,
    });
  };

  useEffect(() => {
    flatListRef.current.scrollToIndex({
      index: selectedTab,
      animated: true,
      viewPosition: 0.5,
    });
  }, [selectedTab]);

  const renderItem = ({item, index}) => {
    const isSelected = selectedTab === index;
    return (
      <TouchableOpacity
        onPress={() => handlePress(index)}
        >
        <View style={[styles.tabItem, isSelected && styles.tabItemSelected]}>
          <Text style={[styles.tabText, isSelected && styles.tabTextSelected]}>
            {item.title}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <FlatList
      ref={flatListRef}
      data={TABS}
      renderItem={renderItem}
      keyExtractor={item => item.key}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{
        borderBottomWidth: 0.5,
        borderBottomColor: COLORS.primary,
      }}
      style={{paddingHorizontal: 5}}
    />
  );
};

const styles = StyleSheet.create({
  tabItem: {
    paddingVertical: 10,
    marginHorizontal: 5,
    borderBottomWidth: 2.5,
    borderBottomColor: 'transparent',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  tabItemSelected: {
    borderBottomColor: COLORS.primary,
  },
  tabText: {
    color: '#555',
    fontSize: 14,
  },
  tabTextSelected: {
    color: COLORS.primary,
    fontWeight: 'bold',
  },
});

export default TabBar;
