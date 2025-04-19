import React from 'react';
import {FlatList, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {motoRanks} from '../../../data/Onboading';
import {commonStyles} from '../style/commonStyles'; // Import style chung

const renderItem =
  (selectedHang, handleSelected) =>
  ({item}) => {
    const isSelected = selectedHang === item.value;
    return (
      <TouchableOpacity onPress={() => handleSelected(item.value)}>
        <View style={{flexDirection: 'row'}}>
          <View style={styles.leftItem}>
            <Text style={styles.label}>{item.label}</Text>
            <Text>{item.description}</Text>
          </View>
          <View style={styles.rightItem}>
            <View
              style={[
                commonStyles.radioCircle,
                isSelected
                  ? commonStyles.radioSelected
                  : commonStyles.radioUnselected,
              ]}>
              {isSelected && (
                <Ionicons name="checkmark" size={18} color="#fff" />
              )}
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

const MotoTab = ({selectedHang, handleSelected}) => {
  return (
    <View style={styles.tabContainer}>
      <FlatList
        data={motoRanks}
        key={item => item.id}
        renderItem={renderItem(selectedHang, handleSelected)}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  tabContainer: {
    flex: 1,
    paddingHorizontal: 10,
  },
  leftItem: {
    flex: 0.8,
    paddingVertical: 5,
  },
  rightItem: {
    flex: 0.2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    fontSize: 16,
    fontWeight: 500,
  },
});

export default MotoTab;
