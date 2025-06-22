import {useTypeHe} from '@hooks/useTypeHe';
import {useNavigation, useRoute} from '@react-navigation/native';
import {COLORS} from '@utils/constants';
import React, {useMemo, useState} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import ProgressBar from 'react-native-progress/Bar';
import Icon from 'react-native-vector-icons/Ionicons';

const COLOR_TEXT = '#0E2837';

const StudyScreenOnboard = () => {
  const navigation = useNavigation();
  const heValue = useTypeHe();
  const route = useRoute();
  const params = route.params;
  const [containerWidth, setContainerWidth] = useState(0);
  const [tab, setTab] = useState(0);

  const tabsData = useMemo(() => {
    return [
      {id: 0, label: 'Tất cả (300)'},
      {id: 1, label: 'Chưa học (100)'},
      {id: 2, label: 'Câu sai (100)'},
    ];
  }, []);

  const nameQuestionType = params?.header || 'Chủ đề';
  const questionType = params?.questionType || 1;
  const questionsTypeData = params?.questionsTypeData || {};
  const isImportantQuestions = params?.isImportantQuestions || false;

  //FUNC

  //Tien do hoc
  const progressLearn = useMemo(() => {
    const learned = questionsTypeData?.learned || 0;
    const total = questionsTypeData?.total || 0;

    if (total === 0) {
      return 0;
    }
    return learned / total;
  }, [questionType]);

  const caculatePercentLearn = () => {
    const percent = progressLearn * 100;
    return percent % 1 === 0 ? percent : percent.toFixed(1);
  };

  //Do chinh xac
  const progressRight = useMemo(() => {
    const correct = questionsTypeData?.correct || 0;
    const learned = questionsTypeData?.learned || 0;

    if (learned === 0) {
      return 0;
    }
    return correct / learned;
  }, [questionType]);
  const caculatePercentRight = () => {
    const percent = progressRight * 100;
    return percent % 1 === 0 ? percent : percent.toFixed(1);
  };

  const handlePress = () => {
    navigation.navigate('StudyDetail', {
      header: nameQuestionType,
      questionType: questionType,
      isImportantQuestions,
    });
  };
  const handleChangeTab = currentTab => {
    setTab(currentTab);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.headerText}>{nameQuestionType}</Text>
      <View style={styles.progress}>
        <View>
          <View style={styles.topProgress}>
            <Text style={styles.textProgress}>Tiến độ học</Text>
            <Text
              style={styles.textProgress}>{`${caculatePercentLearn()}%`}</Text>
          </View>

          <View
            style={{marginVertical: 5}}
            onLayout={event => {
              const {width} = event.nativeEvent.layout;
              setContainerWidth(width);
            }}>
            <ProgressBar
              progress={progressLearn}
              width={containerWidth}
              height={15}
              borderRadius={10}
              color={COLORS.mainTabExamRed}
              unfilledColor={'#D9D9D9'}
              borderWidth={0}
            />
          </View>

          <Text style={styles.textBottom}>
            Đã học {questionsTypeData?.learned || 0}/
            {questionsTypeData?.total || 0} câu
          </Text>
        </View>

        <View style={{marginTop: 10}}>
          <View style={styles.topProgress}>
            <Text style={styles.textProgress}>Độ chính xác</Text>
            <Text
              style={styles.textProgress}>{`${caculatePercentRight()}%`}</Text>
          </View>

          <View
            style={{marginVertical: 5}}
            onLayout={event => {
              const {width} = event.nativeEvent.layout;
              setContainerWidth(width);
            }}>
            <ProgressBar
              progress={progressRight}
              width={containerWidth}
              height={15}
              borderRadius={10}
              color={COLORS.mainTabExamRed}
              unfilledColor={'#D9D9D9'}
              borderWidth={0}
            />
          </View>

          <Text style={styles.textBottom}>
            Đúng {questionsTypeData?.correct || 0} câu, Sai {questionsTypeData?.incorrect || 0} câu
          </Text>
        </View>
      </View>

      <View style={styles.tabContainer}>
        <Text style={styles.textTabContainer}>Chọn loại câu hỏi</Text>
        <View style={styles.tabRow}>
          {tabsData.map(tabItem => (
            <Pressable
              key={tabItem.id}
              style={[
                styles.tab,
                tab !== tabItem.id && styles.inactiveTabBackground,
              ]}
              onPress={() => handleChangeTab(tabItem.id)}>
              <Text
                style={[
                  styles.textTab,
                  tab !== tabItem.id && styles.inactiveTabText,
                ]}>
                {tabItem.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={{marginTop: 50}}>
        <Pressable style={styles.startBtn} onPress={handlePress}>
          <Text
            style={{
              color: '#fff',
              fontSize: 23,
              textTransform: 'uppercase',
              fontWeight: 700,
            }}>
            Bắt đầu học
          </Text>
        </Pressable>
        <Pressable style={styles.deleteBtn}>
          <View style={{flexDirection: 'row', alignItems: 'center'}}>
            <Icon
              name={'sync-outline'}
              size={30}
              color={COLOR_TEXT}
              style={{marginRight: 5}}
            />
            <Text
              style={{
                color: COLOR_TEXT,
                fontSize: 23,
                textTransform: 'uppercase',
                fontWeight: 700,
              }}>
              Xoá dữ liệu học
            </Text>
          </View>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},
  headerText: {
    textAlign: 'center',
    marginVertical: 20,
    fontSize: 22,
    color: COLORS.mainTabExamRed,
    fontWeight: 600,
  },
  progress: {
    width: '90%',
    backgroundColor: '#fff',
    alignSelf: 'center',
    borderRadius: 12,
    padding: 15,

    elevation: 3,
    shadowColor: '#000', // Thêm bóng nhẹ (iOS)
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  topProgress: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textProgress: {
    fontSize: 18,
    fontWeight: 600,
    color: COLORS.mainTabExamRed,
  },
  textBottom: {
    fontSize: 12,
    color: '#3F3F3F',
    fontWeight: 600,
  },
  tabContainer: {
    marginTop: 30,
    paddingHorizontal: 20,
  },
  tabRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  tab: {
    flex: 1,
    backgroundColor: COLORS.mainTabExamRed,
    paddingVertical: 15,
    borderRadius: 6,
  },
  textTab: {
    textAlign: 'center',
    color: '#fff',
    fontWeight: 500,
  },
  textTabContainer: {
    color: COLORS.mainTabExamRed,
    fontWeight: 600,
    fontSize: 16,
    marginBottom: 5,
  },
  inactiveTabBackground: {
    backgroundColor: '#D9D9D9',
  },
  inactiveTabText: {
    color: COLOR_TEXT,
  },
  startBtn: {
    width: '80%',
    alignSelf: 'center',
    paddingVertical: 20,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: COLORS.mainTabExamRed,
  },
  deleteBtn: {
    width: '80%',
    alignSelf: 'center',
    paddingVertical: 20,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: '#D9D9D9',
    marginTop: 10,
  },
});

export default StudyScreenOnboard;
