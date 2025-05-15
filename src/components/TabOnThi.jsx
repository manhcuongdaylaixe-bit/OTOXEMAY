import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import React from 'react';
import {useNavigation} from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';

const MainTab = [
  {id: 1, name: 'Lý thuyết', icon: '', type: 'study'},
  {id: 2, name: 'Biển báo', icon: '', type: 'sign'},
  {id: 3, name: 'Câu khó', icon: '', type: 'hard'},
  {id: 4, name: 'Câu điểm liệt', icon: '', type: 'exam'},
  {id: 5, name: 'Đang sai', icon: '', type: 'wrong'},
  {id: 6, name: 'Đánh dấu', icon: '', type: 'bookmark'},
];

const TabOnThi = () => {
  const navigation = useNavigation();

  const handlePress = type => {
    switch (type) {
      case 'study':
        navigation.navigate('StudyScreen');
        break;
      case 'sign':
        navigation.navigate('exam', {
          screen: 'SignTopTab',
        });
        break;
      case 'hard':
        break;
      case 'exam':
        break;
      case 'wrong':
        break;
      case 'bookmark':
        break;
      default:
        break;
    }
  };
  return (
    <View>
      <View style={styles.block}>
        {MainTab.map(item => (
          <TouchableOpacity
            onPress={() => handlePress(item.type)}
            key={item.id}
            style={styles.button}>
            <Ionicons name="trail-sign-outline" size={55} color="#d4a700" />
            <Text style={styles.buttonText}>{item.name}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  block: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  button: {
    gap: 10,
    width: '30%',
    aspectRatio: 1,
    backgroundColor: 'rgb(250, 250, 250)',
    borderRadius: 10,
    marginVertical: 12,
    justifyContent: 'center',
    alignItems: 'center',
    height: 100,

    // Thêm viền
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.06)',

    // Thêm bóng (iOS & Android)
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2, // Android
  },
});

export default TabOnThi;
