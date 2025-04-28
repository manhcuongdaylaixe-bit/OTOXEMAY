import React from 'react';
import {
  Button,
  StatusBar,
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {COLORS} from '@utils/constants';
import {useObject, useQuery, useRealm} from '@realm/react';
import { Question } from '../../realm/schema';
import { useNavigation } from '@react-navigation/native';

export default function CoursesScreen() {
  const questions = useQuery(Question);
  const navigation = useNavigation();
  const handleGotoSign = () => {
    navigation.navigate('exam', {
      screen: 'SignTopTab'
    });
  };
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.lightGray} />

      <View>
        <Text>CoursesScreen</Text>
        <Button onPress={handleGotoSign} title="Biển báo" />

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
      </View>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.lightGray,
  },
});
