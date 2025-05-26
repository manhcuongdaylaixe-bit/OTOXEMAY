import {useRoute} from '@react-navigation/native';
import React, {useMemo, useState} from 'react';
import {FlatList, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
const questionData = [ 
  {
    id: '1',
    text: 'Phần của đường bộ được sử dụng cho các phương tiện giao thông qua lại là gì?',
    isFatal: false,
  },
  {
    id: '2',
    text: '“Phương tiện tham gia giao thông đường bộ” gồm những loại nào?',
    isFatal: false,
  },
  {
    id: '3',
    text: 'Sử dụng rượu, bia khi lái xe, nếu bị phát hiện thì bị xử lý như thế nào?',
    isFatal: true,
  },
  {
    id: '4',
    text: 'Bạn đang lái xe, phía trước có một xe cứu thương đang phát tín hiệu ưu tiên bạn có được phép vượt không?',
    isFatal: false,
  },
  {
    id: '5',
    text: 'Hành vi sử dụng xe mô tô để kéo, đẩy xe mô tô khác bị hết xăng đến trạm mua xăng có được phép không?',
    isFatal: true,
  },
  {
    id: '6',
    text: 'Biển báo hiệu hình tròn có nền xanh lam có hình vẽ màu trắng là loại biển gì?',
    isFatal: false,
  },
];

const getIcon = (name, color) => {
  return (
    <Ionicons
      name={name || 'checkmark-outline'}
      size={18}
      color={color || 'black'}
    />
  );
};

const RESULT = {
  PASS: 'ĐỖ',
  FAIL: 'TRƯỢT',
};

const ResultScreen = () => {
  const route = useRoute();
  const [activetab, setActiveTab] = useState('all');
  const {
    pass = false, //đỗ, trượt
    missPoint = false, //điểm liệt
    correct = 0, //số cấu đúng
    incorrect = 0, //số cấu sai
    unanswered = 0, //số cấu chưa làm
  } = route?.params ?? {};

  const statsTabs = useMemo(() => {
    return [
      {
        key: 'all',
        label: 'Tất cả',
        icon: null,
        count: null,
      },
      {
        key: 'correct',
        icon: getIcon('checkmark-outline', 'green'),
        count: 0,
        textStyle: styles.correct,
      },
      {
        key: 'incorrect',
        icon: getIcon('close-outline', 'red'),
        count: 0,
        textStyle: styles.incorrect,
      },
      {
        key: 'unanswered',
        icon: getIcon('alert-outline', 'yellow'),
        count: 25,
        textStyle: styles.unanswered,
      },
    ];
  }, [correct, incorrect, unanswered]);

  const handlePress = item => {
    setActiveTab(item);
  };

  const renderQuestion = ({item}) => (
    <View style={styles.questionRow}>
      <Text style={styles.warningIcon}>{'!'}</Text>
      <View style={styles.questionTextContainer}>
        <Text
          style={[styles.questionTitle, item.isFatal && styles.fatalQuestion]}>
          {item.isFatal ? (
            <Ionicons name="flash-outline" size={15} color="#d4a700" />
          ) : (
            ''
          )}
          Câu số {item.id}
        </Text>
        <Text style={styles.questionDescription} numberOfLines={2}>
          {item.text}
        </Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.resultText}>{pass ? RESULT.PASS : RESULT.FAIL}</Text>
      {missPoint && <Text style={styles.subText}>Sai câu điểm liệt 🔥</Text>}

      <View style={styles.statsContainer}>
        {statsTabs.map(tab => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.statsBox, tab.key === activetab && styles.activeTab]}
            onPress={() => handlePress(tab.key)}>
            {tab.icon}
            <Text style={tab.textStyle || styles.statsTabText}>
              {tab.label || tab.count}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={questionData}
        renderItem={renderQuestion}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={true}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 15,
    backgroundColor: '#fff',
    flex: 1,
  },
  resultText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: 'red',
    textAlign: 'center',
    marginBottom: 4,
  },
  subText: {
    textAlign: 'center',
    fontSize: 16,
    marginBottom: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderRadius: 30,
    overflow: 'hidden',
    backgroundColor: '#eee',
    marginBottom: 20,
  },
  statsBox: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
    flexDirection: 'row',
  },
  activeTab: {
    backgroundColor: '#007bff',
  },
  statsTabText: {
    color: 'white',
    fontWeight: 'bold',
  },
  correct: {color: 'green', fontWeight: 'bold'},
  incorrect: {color: 'red', fontWeight: 'bold'},
  unanswered: {color: '#ffcc00', fontWeight: 'bold'},

  questionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  warningIcon: {
    fontSize: 20,
    color: '#ffcc00',
    marginRight: 10,
  },
  questionTextContainer: {
    flex: 1,
  },
  questionTitle: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  fatalQuestion: {
    color: '#ff5500',
  },
  questionDescription: {
    color: '#666',
  },
});

export default ResultScreen;
