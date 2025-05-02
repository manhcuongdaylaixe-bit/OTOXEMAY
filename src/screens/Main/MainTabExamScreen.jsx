import {
  View,
  Text,
  StatusBar,
  StyleSheet,
  Button,
  TouchableOpacity,
} from 'react-native';
import React from 'react';
import {SafeAreaView} from 'react-native-safe-area-context';
import {COLORS} from '../../utils/constants';
import {useNavigation} from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';

const MainTab = [
  {id: 1, name: 'Lý thuyết', icon: '', type: 'study'},
  {id: 2, name: 'Biển báo', icon: '', type: 'sign'},
  {id: 3, name: 'Câu khó', icon: '', type: 'hard'},
  {id: 4, name: 'Thi thử', icon: '', type: 'exam'},
  {id: 5, name: 'Đang sai', icon: '', type: 'wrong'},
  {id: 6, name: 'Đánh dấu', icon: '', type: 'bookmark'},
];

const MainTabExamScreen = () => {
  const navigation = useNavigation();

  const handlePress = type => {
    switch (type) {
      case 'study':
        break;
      case 'sign':
        navigation.navigate('exam', {
          screen: 'SignTopTab',
        });
        break;
      case 'hard':
        break;
      case 'exam':
        navigation.navigate('ExamScreen');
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
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.lightGray} />
      <View style={styles.topContainer}></View>
      <View style={styles.bottomContainer}>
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
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
  },
  topContainer: {flex: 0.2},
  bottomContainer: {
    flex: 0.8,
    borderTopLeftRadius: 30,
    padding: 20,
    backgroundColor: COLORS.lightGray,
  },
  block: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  button: {
    gap: 10,
    width: '30%',
    aspectRatio: 1,
    backgroundColor: '#f2f2f2',
    borderRadius: 10,
    marginBottom: 12,
    justifyContent: 'center',
    alignItems: 'center',
    height: 100,
  },
});

export default MainTabExamScreen;
