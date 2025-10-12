import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import {COLORS, SA_HINH_EXAMS} from '@utils/constants';
import Sound from 'react-native-sound';

const {width: screenWidth} = Dimensions.get('window');
const CARD_HORIZONTAL_GAP = 20;

const ExamFullListComponent = ({currentExamId, onExamPress, style}) => {
  const [currentSound, setCurrentSound] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSoundName, setCurrentSoundName] = useState('');

  // Use SA_HINH_EXAMS as the data source
  const examData = SA_HINH_EXAMS;

  useEffect(() => {
    // Enable playback in silent mode
    Sound.setCategory('Playback');

    return () => {
      // Cleanup on unmount
      if (currentSound) {
        currentSound.stop();
        currentSound.release();
      }
    };
  }, [currentSound]);

  const playSound = (fileName, soundName) => {
    console.log('=== PLAYING SOUND IN EXAM ===');
    console.log('File name:', fileName);
    console.log('Sound name:', soundName);
    
    
    // Stop current sound if playing
    if (currentSound) {
      console.log('Stopping current sound');
      currentSound.stop();
      currentSound.release();
    }

    setIsPlaying(true);
    setCurrentSoundName(soundName);

    // Try different paths
    const sound = new Sound(fileName, Sound.MAIN_BUNDLE, (error) => {
      if (error) {
        console.log('=== SOUND LOAD ERROR ===');
        console.log('Error details:', error);
        
        // Try without extension
        const fileNameWithoutExt = fileName.replace('.wav', '');
        console.log('Trying without extension:', fileNameWithoutExt);
        
        const sound2 = new Sound(fileNameWithoutExt, Sound.MAIN_BUNDLE, (error2) => {
          if (error2) {
            console.log('Still failed without extension:', error2);
            Alert.alert('Lỗi', `Không thể phát âm thanh: ${soundName}`);
            setIsPlaying(false);
            setCurrentSoundName('');
            return;
          }
          
          console.log('=== SOUND LOADED (without ext) ===');
          
          sound2.play((success) => {
            console.log('Play result:', success);
            if (!success) {
              Alert.alert('Cảnh báo', 'Phát âm thanh thất bại');
            }
            setIsPlaying(false);
            setCurrentSoundName('');
            sound2.release();
            setCurrentSound(null);
          });
          
          setCurrentSound(sound2);
        });
        
        return;
      }
      
      console.log('=== SOUND LOADED SUCCESSFULLY ===');
      
      sound.play((success) => {
        console.log('=== PLAY CALLBACK ===');
        console.log('Success:', success);
        
        if (!success) {
          console.log('Play failed');
          Alert.alert('Cảnh báo', 'Phát âm thanh thất bại');
        }
        
        setIsPlaying(false);
        setCurrentSoundName('');
        sound.release();
        setCurrentSound(null);
      });
    });

    setCurrentSound(sound);
  };

  const stopSound = () => {
    if (currentSound) {
      currentSound.stop();
      currentSound.release();
      setCurrentSound(null);
      setIsPlaying(false);
      setCurrentSoundName('');
    }
  };

  const renderSound = ({item: sound}) => (
    <TouchableOpacity
      style={[
        styles.soundItem,
        isPlaying && styles.soundItemDisabled
      ]}
      onPress={() => playSound(sound.file, sound.name)}
      disabled={isPlaying}>
      
      <View style={styles.soundInfo}>
        <Text style={styles.soundName}>
          {sound.name}
        </Text>
        <Text style={styles.soundFile}>
          {sound.file}
        </Text>
      </View>
      
      {isPlaying && currentSoundName === sound.name && (
        <View style={styles.playingIndicator}>
          <Text style={styles.playingText}>Đang phát...</Text>
          <TouchableOpacity 
            style={styles.stopButton}
            onPress={stopSound}>
            <Text style={styles.stopButtonText}>Dừng</Text>
          </TouchableOpacity>
        </View>
      )}
    </TouchableOpacity>
  );

  const renderExamItem = ({ item, index }) => {
    const isActive = item.id === currentExamId;
    return (
      <View
        style={[
          styles.examItem,
          {width: screenWidth - 40},
          isActive && styles.examItemActive,
          index === examData.length - 1 && styles.examItemLast,
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => onExamPress?.(item.id)}
          style={styles.examHeader}
        >
          <Text style={styles.examName}>{item.name}</Text>
          <Text style={styles.examIndex}>{`${item.id}/${examData.length}`}</Text>
        </TouchableOpacity>
        <View style={styles.soundsContainer}>
          <FlatList
            data={item.sounds}
            renderItem={renderSound}
            keyExtractor={(sound, index) => `sound-${item.id}-${index}`}
            scrollEnabled
            nestedScrollEnabled
            showsVerticalScrollIndicator={false}
          />
        </View>
      </View>
    );
  };

  return (
    <FlatList
      data={examData}
      renderItem={renderExamItem}
      keyExtractor={item => item.id.toString()}
      horizontal
      pagingEnabled
      showsHorizontalScrollIndicator={false}
      style={style}
      contentContainerStyle={styles.listContent}
      decelerationRate="fast"
      snapToAlignment="start"
      snapToInterval={screenWidth - 40 + CARD_HORIZONTAL_GAP}
    />
  );
};

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: 20,
    paddingVertical: 4,
  },
  examItem: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 18,
    marginRight: CARD_HORIZONTAL_GAP,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
    minHeight: 220,
  },
  examItemActive: {
    borderWidth: 1,
    borderColor: COLORS.mainTabExamRed,
    shadowOpacity: 0.15,
  },
  examItemLast: {
    marginRight: 0,
  },
  examHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  examName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#222',
    flex: 1,
  },
  examIndex: {
    fontSize: 15,
    color: '#888',
    marginLeft: 10,
    fontWeight: '500',
  },
  soundsContainer: {
    marginTop: 12,
  },
  soundItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  soundItemDisabled: {
    opacity: 0.6,
  },
  soundInfo: {
    flex: 1,
  },
  soundName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  soundFile: {
    fontSize: 11,
    color: '#666',
    fontStyle: 'italic',
  },
  playingIndicator: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  playingText: {
    fontSize: 12,
    color: '#856404',
    fontWeight: '600',
  },
  stopButton: {
    backgroundColor: COLORS.mainTabExamRed,
    borderRadius: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  stopButtonText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
});

export default ExamFullListComponent;
