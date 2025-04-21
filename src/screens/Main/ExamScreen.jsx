import React from 'react';
import {
  Alert,
  Button,
  FlatList,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {COLORS} from '../../utils/constants';
import {useObject, useQuery, useRealm} from '@realm/react';
import {Question} from '../../realm/schema';

const ExamScreen = ({navigation}) => {
  const user = null;
  const questions = useQuery(Question);
  console.log('questions', questions.length);
  const handleExam = () => {
    // if (!user) {
    //   navigation.navigate('Auth', {
    //     screen: 'Login',
    //     params: {
    //       redirectTo: 'exam',
    //     },
    //   });
    //   return;
    // }
    // //TODO: chuyển tới làm bài thi
    // Alert.alert('Login rồi');
    navigation.navigate('bienBaoTopTab');
  };
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.lightGray} />
      <View>
        <Text>ExamScreen</Text>
        <FlatList
          data={questions}
          scrollEnabled={false}
          renderItem={({item}) => (
            <TouchableOpacity onPress={() => {}}>
              <Text>{item.content}</Text>
              <Text>{item.explanation}</Text>
            </TouchableOpacity>
          )}
          keyExtractor={item => item._id}
        />
        <Button onPress={handleExam} title="Biển báo" />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.lightGray,
  },
});

export default ExamScreen;
