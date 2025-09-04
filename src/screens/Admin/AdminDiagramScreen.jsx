import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import {COLORS, SOUND_FILES, getAllSounds} from '@utils/constants';
import Sound from 'react-native-sound';

const AdminDiagramScreen = () => {
  const [currentSound, setCurrentSound] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [soundInfo, setSoundInfo] = useState(null);

  // Get all sound files as array
  const allSounds = getAllSounds();

  // Initialize Sound library
  React.useEffect(() => {
    // Enable playback in silence mode
    Sound.setCategory('Playback');
    
    return () => {
      // Clean up any playing sound when component unmounts
      if (currentSound) {
        currentSound.stop();
        currentSound.release();
      }
    };
  }, [currentSound]);

  const testSounds = [
    SOUND_FILES.XUAT_PHAT_1,
    SOUND_FILES.NGUOI_DI_BO,
    SOUND_FILES.KHONG_XI_NHAN,
  ];

  const playSound = (soundFile, soundName) => {
    try {
      // Stop current sound if playing
      if (currentSound) {
        currentSound.stop();
        currentSound.release();
        setCurrentSound(null);
        setIsPlaying(false);
        setSoundInfo(null);
      }

      // Create new sound instance
      const sound = new Sound(soundFile, Sound.MAIN_BUNDLE, (error) => {
        if (error) {
          console.log('Failed to load the sound', error);
          Alert.alert('Lỗi', `Không thể tải file âm thanh: ${soundName}\nLỗi: ${error.message}`);
          return;
        }

        // Success loading sound
        console.log('Sound loaded successfully');
        const duration = sound.getDuration();
        setSoundInfo({
          name: soundName,
          file: soundFile,
          duration: duration,
          volume: sound.getVolume()
        });
        
        setCurrentSound(sound);
        setIsPlaying(true);

        // Play the sound
        sound.play((success) => {
          if (success) {
            console.log('Sound played successfully');
          } else {
            console.log('Playback failed due to audio decoding errors');
            Alert.alert('Lỗi', 'Phát âm thanh thất bại');
          }
          
          // Clean up
          setIsPlaying(false);
          sound.release();
          setCurrentSound(null);
          setSoundInfo(null);
        });
      });
    } catch (error) {
      console.error('Error playing sound:', error);
      Alert.alert('Lỗi', `Lỗi khi phát âm thanh: ${error.message}`);
    }
  };

  const stopSound = () => {
    if (currentSound && isPlaying) {
      currentSound.stop();
      currentSound.release();
      setCurrentSound(null);
      setIsPlaying(false);
      setSoundInfo(null);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Quản Lý Sa Hình</Text>
          <Text style={styles.subtitle}>Test React Native Sound với Sound Map</Text>
        </View>

        {/* Test Section với 3 sound đầu tiên */}
        <View style={styles.testSection}>
          <Text style={styles.sectionTitle}>Test 3 Sound Đầu Tiên</Text>
          
          {testSounds.map((sound, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.soundButton,
                isPlaying && styles.soundButtonDisabled
              ]}
              onPress={() => playSound(sound.file, sound.name)}
              disabled={isPlaying}>
              <Text style={styles.soundButtonText}>
                🔊 {sound.name}
              </Text>
              <Text style={styles.soundFileName}>
                📁 {sound.file}
              </Text>
              <Text style={styles.soundDescription}>
                {sound.description}
              </Text>
            </TouchableOpacity>
          ))}

          {isPlaying && (
            <TouchableOpacity
              style={styles.stopButton}
              onPress={stopSound}>
              <Text style={styles.stopButtonText}>
                ⏹️ Dừng phát
              </Text>
            </TouchableOpacity>
          )}

          <View style={styles.statusContainer}>
            <Text style={styles.statusText}>
              Trạng thái: {isPlaying ? '🔊 Đang phát' : '⏸️ Dừng'}
            </Text>
            {soundInfo && (
              <View style={styles.soundInfoContainer}>
                <Text style={styles.soundInfoText}>
                  📄 File: {soundInfo.name}
                </Text>
                <Text style={styles.soundInfoText}>
                  ⏱️ Thời lượng: {soundInfo.duration ? `${soundInfo.duration.toFixed(1)}s` : 'N/A'}
                </Text>
                <Text style={styles.soundInfoText}>
                  🔊 Volume: {soundInfo.volume ? `${(soundInfo.volume * 100).toFixed(0)}%` : 'N/A'}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* All Sounds Section */}
        <View style={styles.allSoundsSection}>
          <Text style={styles.sectionTitle}>Tất Cả Sound Files ({allSounds.length})</Text>
          
          {allSounds.map((sound, index) => (
            <TouchableOpacity
              key={`all_${index}`}
              style={[
                styles.soundButton,
                styles.smallSoundButton,
                isPlaying && styles.soundButtonDisabled
              ]}
              onPress={() => playSound(sound.file, sound.name)}
              disabled={isPlaying}>
              <Text style={styles.soundButtonText}>
                🔊 {sound.name}
              </Text>
              <Text style={styles.soundFileName}>
                📁 {sound.file}
              </Text>
              <Text style={styles.soundDescription}>
                {sound.description}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.mainTabExamRed,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  testSection: {
    marginBottom: 30,
  },
  allSoundsSection: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  soundButton: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E9ECEF',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  soundButtonDisabled: {
    backgroundColor: '#F0F0F0',
    opacity: 0.6,
  },
  soundButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.mainTabExamRed,
    marginBottom: 4,
  },
  soundFileName: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
    marginBottom: 2,
  },
  soundDescription: {
    fontSize: 11,
    color: '#999',
    fontStyle: 'italic',
    marginBottom: 2,
  },
  soundFileName: {
    fontSize: 11,
    color: '#666',
    fontStyle: 'italic',
    marginTop: 2,
  },
  soundDescription: {
    fontSize: 10,
    color: '#888',
    marginTop: 2,
  },
  stopButton: {
    backgroundColor: COLORS.mainTabExamRed,
    borderRadius: 12,
    padding: 16,
    marginTop: 10,
    alignItems: 'center',
  },
  stopButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  statusContainer: {
    marginTop: 20,
    padding: 16,
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    alignItems: 'center',
  },
  statusText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
    marginBottom: 8,
  },
  soundInfoContainer: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E9ECEF',
  },
  soundInfoText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },

  smallSoundButton: {
    padding: 12,
    marginBottom: 8,
  },
});

export default AdminDiagramScreen;
