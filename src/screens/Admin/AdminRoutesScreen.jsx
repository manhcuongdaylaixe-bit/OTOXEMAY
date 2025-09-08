import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import {COLORS, SOUND_FILES} from '@utils/constants';
import Sound from 'react-native-sound';

const AdminRoutesScreen = () => {
  const [currentSound, setCurrentSound] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSoundName, setCurrentSoundName] = useState('');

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
    console.log('=== TRYING TO PLAY SOUND ===');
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
        console.log('File tried:', fileName);
        
        // Try without extension
        const fileNameWithoutExt = fileName.replace('.wav', '');
        console.log('Trying without extension:', fileNameWithoutExt);
        
        const sound2 = new Sound(fileNameWithoutExt, Sound.MAIN_BUNDLE, (error2) => {
          if (error2) {
            console.log('Still failed without extension:', error2);
            Alert.alert(
              'Lỗi', 
              `Không thể phát file: ${fileName}\n` +
              `Error 1: ${error.message}\n` +
              `Error 2: ${error2.message}`
            );
            setIsPlaying(false);
            setCurrentSoundName('');
            return;
          }
          
          console.log('=== SOUND LOADED (without ext) ===');
          console.log('Duration:', sound2.getDuration());
          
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
      console.log('Duration:', sound.getDuration());
      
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

  const getAllSounds = () => {
    return Object.values(SOUND_FILES);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Test Sound Files</Text>
        <Text style={styles.subtitle}>
          Test các file âm thanh trong iOS Resources ({Object.keys(SOUND_FILES).length} files)
        </Text>
        
        {/* Quick Test Button */}
        <TouchableOpacity 
          style={styles.quickTestButton}
          onPress={() => playSound('bai_thi_sat_hach_lai_xe_bat_dau.wav', 'Test File')}>
          <Text style={styles.quickTestText}>🎵 Quick Test</Text>
        </TouchableOpacity>
        
        {isPlaying && (
          <View style={styles.statusContainer}>
            <Text style={styles.statusText}>
              🔊 Đang phát: {currentSoundName}
            </Text>
            <TouchableOpacity 
              style={styles.stopButton}
              onPress={stopSound}>
              <Text style={styles.stopButtonText}>Dừng</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        
        {getAllSounds().map((sound, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.soundButton,
              isPlaying && styles.soundButtonDisabled
            ]}
            onPress={() => playSound(sound.file, sound.name)}
            disabled={isPlaying}>
            
            <View style={styles.soundInfo}>
              <Text style={styles.soundName}>
                🔊 {sound.name}
              </Text>
              <Text style={styles.soundFile}>
                📁 {sound.file}
              </Text>
              <Text style={styles.soundDescription}>
                {sound.description}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    padding: 20,
    backgroundColor: '#f8f9fa',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.mainTabExamRed,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 15,
  },
  quickTestButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginBottom: 15,
    alignSelf: 'center',
  },
  quickTestText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  statusContainer: {
    backgroundColor: '#fff3cd',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ffeaa7',
  },
  statusText: {
    fontSize: 14,
    color: '#856404',
    fontWeight: '600',
    marginBottom: 8,
  },
  stopButton: {
    backgroundColor: COLORS.mainTabExamRed,
    borderRadius: 6,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  stopButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  soundButton: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  soundButtonDisabled: {
    opacity: 0.6,
  },
  soundInfo: {
    flex: 1,
  },
  soundName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  soundFile: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
    marginBottom: 4,
  },
  soundDescription: {
    fontSize: 13,
    color: '#888',
    lineHeight: 18,
  },
});

export default AdminRoutesScreen;
