import {useQuery} from '@realm/react';
import React, {useState} from 'react';
import {FlatList, Pressable, StyleSheet, Text, View} from 'react-native';
import {QuestionType} from '../../realm/schema';
import {useNavigation} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import ProgressBar from 'react-native-progress/Bar';
import {COLORS} from '@utils/constants';
import StudyIcon1 from '@assets/iconApp/Study1.svg';
import StudyIcon2 from '@assets/iconApp/Study2.svg';
import StudyIcon3 from '@assets/iconApp/Study3.svg';
import StudyIcon4 from '@assets/iconApp/Study4.svg';
import StudyIcon5 from '@assets/iconApp/Study5.svg';
import StudyIcon6 from '@assets/iconApp/Study6.svg';
import StudyIcon7 from '@assets/iconApp/Study7.svg';

const StudyScreen = () => {
  const navigation = useNavigation();
  const [containerWidth, setContainerWidth] = useState(0);
  const questionType = useQuery(QuestionType);
  console.log('questionType', questionType);
  const handlePress = item => {
    navigation.navigate('StudyDetail', {
      header: item.name,
      questionType: item.type,
    });
  };
  const iconMap = idx => {
    let icon = '';
    switch (idx) {
      case 1:
        icon = <StudyIcon1 />;
        break;
      case 2:
        icon = <StudyIcon2 />;
        break;
      case 3:
        icon = <StudyIcon3 />;
        break;
      case 4:
        icon = <StudyIcon4 />;
        break;
      case 5:
        icon = <StudyIcon5 />;
        break;
      case 6:
        icon = <StudyIcon6 />;
        break;
      case 7:
        icon = <StudyIcon7 />;
        break;
      default:
        icon = <StudyIcon1 />;
        break;
    }
    return icon;
  };
  const renderItem = ({item, index}) => {
    return (
      <Pressable style={styles.card} onPress={() => handlePress(item)}>
        <View style={styles.leftCard}>
          {/* <Icon name="bookmark-outline" size={24} color="#556080" /> */}
          {iconMap(index + 1)}
        </View>
        <View
          style={styles.rightCard}
          onLayout={event => {
            const {width} = event.nativeEvent.layout;
            setContainerWidth(width);
          }}>
          <Text style={styles.textCard}>{item.name}</Text>
          <ProgressBar
            progress={0.5}
            width={containerWidth}
            height={5}
            borderRadius={10}
            color={COLORS.primary}
          />
          <View style={styles.bottomRightCard}>
            <Text style={styles.textBottom}>Đã học 05/05</Text>
            <Text style={styles.textBottom}>6 đúng, 5 sai</Text>
          </View>
        </View>
      </Pressable>
    );
  };
  return (
    <View style={styles.container}>
      <FlatList
        data={questionType}
        renderItem={renderItem}
        keyExtractor={item => item._id}
        contentContainerStyle={{
          marginTop: 10,
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},
  card: {
    width: '90%',
    height: 80,
    borderRadius: 6,
    backgroundColor: 'rgba(245, 245, 245, 1)',
    boxShadow: '2px 2px 4px 0px rgba(0, 0, 0, 0.25)',

    marginVertical: 10,
    alignSelf: 'center',
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  textCard: {
    fontSize: 16,
    fontWeight: 500,
    marginBottom: 5,
  },
  leftCard: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingRight: 15,
  },
  rightCard: {flex: 1},
  bottomRightCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 5,
  },
  textBottom: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
});

export default StudyScreen;
