import StudyIcon1 from '@assets/iconApp/Study1.svg';
import StudyIcon2 from '@assets/iconApp/Study2.svg';
import StudyIcon3 from '@assets/iconApp/Study3.svg';
import StudyIcon4 from '@assets/iconApp/Study4.svg';
import StudyIcon5 from '@assets/iconApp/Study5.svg';
import StudyIcon6 from '@assets/iconApp/Study6.svg';
import StudyIcon7 from '@assets/iconApp/Study7.svg';
import {useNavigation} from '@react-navigation/native';
import {COLORS} from '@utils/constants';
import React, {useMemo, useState} from 'react';
import {FlatList, Pressable, StyleSheet, Text, View} from 'react-native';
import ProgressBar from 'react-native-progress/Bar';
import {useQuestionTypeStats} from '../../hooks/useQuestionTypeStats';
import FeatureModal from '@components/FeatureModal';

const StudyScreen = () => {
  const navigation = useNavigation();
  const [containerWidth, setContainerWidth] = useState(0);
  const [isFeature, setIsFeature] = useState(false);

  const questionType = useQuestionTypeStats();
  console.log('questionType', questionType);

  const handlePress = item => {
    if (!item?.total) {
      setIsFeature(!isFeature);
      return;
    }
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
    const caculatePercent = (correct, learned) => {
      if (!learned) return 0;
      const percent = (correct / learned) * 100;
      return percent % 1 === 0 ? percent : percent.toFixed(1);
    };
    const progress = item?.learned / item.total;
    return (
      <Pressable style={styles.card} onPress={() => handlePress(item)}>
        <View style={styles.leftCard}>{iconMap(index + 1)}</View>
        <View
          style={styles.rightCard}
          onLayout={event => {
            const {width} = event.nativeEvent.layout;
            setContainerWidth(width - 5);
          }}>
          <Text style={styles.textCard}>{item.name}</Text>
          <ProgressBar
            progress={progress || 0}
            width={containerWidth}
            height={4}
            borderRadius={5}
            color={'#0E2837'}
          />
          <View style={styles.bottomRightCard}>
            <Text style={styles.textBottom}>
              Đã học {item?.learned || 0}/{item.total}
            </Text>
            <Text style={styles.textBottom}>
              {item?.correct || 0} đúng, {item?.incorrect || 0} sai
            </Text>
            <Text style={styles.textBottom}>
              Tỉ lệ đúng: {caculatePercent(item.correct, item.learned)}%
            </Text>
          </View>
        </View>
      </Pressable>
    );
  };
  return (
    <>
      <FeatureModal
        isVisible={isFeature}
        onClose={() => setIsFeature(!isFeature)}
        body={'Tính năng đang được phát triển'}
      />
      <View style={styles.container}>
        <FlatList
          data={questionType}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={{
            marginTop: 10,
          }}
        />
      </View>
    </>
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
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  textCard: {
    fontSize: 16,
    fontWeight: 500,
    marginBottom: 5,
    color: COLORS.mainTabExamRed,
  },
  leftCard: {
    justifyContent: 'center',
    alignItems: 'center',
    flex: 0.2,
  },
  rightCard: {
    flex: 1,
    paddingLeft: 5,
  },
  bottomRightCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 5,
  },
  textBottom: {
    fontSize: 12,
    color: '#0E2837',
  },
});

export default StudyScreen;
