import {useQuery} from '@realm/react';
import React, {useState} from 'react';
import {FlatList, Pressable, StyleSheet, Text, View} from 'react-native';
import {QuestionType} from '../../realm/schema';
import {useNavigation} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import ProgressBar from 'react-native-progress/Bar';
import {COLORS} from '@utils/constants';

const StudyScreen = () => {
  const navigation = useNavigation();
  const [containerWidth, setContainerWidth] = useState(0);
  const questionType = useQuery(QuestionType);
  console.log('questionType', questionType);
  const handlePress = item => {
    navigation.navigate('StudyDetail', {
      header: item.name,
      questionType: item.type
    });
  };
  const renderItem = ({item}) => {
    return (
      <Pressable style={styles.card} onPress={() => handlePress(item)}>
        <View style={styles.leftCard}>
          <Icon name="bookmark-outline" size={24} color="#556080" />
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
  container: {flex: 1},
  card: {
    width: '90%',
    height: 80,
    borderRadius: 10,
    backgroundColor: '#fff',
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
    color: COLORS.textSecondary
  },
});

export default StudyScreen;
