import {useQuery} from '@realm/react';
import React from 'react';
import {FlatList, Pressable, StyleSheet, Text, View} from 'react-native';
import {QuestionType} from '../../realm/schema';
import {useNavigation} from '@react-navigation/native';

const StudyScreen = () => {
  const navigation = useNavigation();
  const questionType = useQuery(QuestionType);
  console.log('questionType', questionType);
  const handlePress = () => {
    // navigation.navigate('')
  };
  const renderItem = ({item}) => {
    return (
      <Pressable style={styles.card} onPress={handlePress}>
        <Text style={styles.textCard}>{item.name}</Text>
      </Pressable>
    );
  };
  return (
    <View style={styles.container}>
      <FlatList
        data={questionType}
        renderItem={renderItem}
        keyExtractor={item => item._id}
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
  },
  textCard: {
    fontSize: 16,
    fontWeight: 500,

  },
});

export default StudyScreen;
