import React, {useEffect, useRef, useState, useCallback} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import YoutubePlayer from 'react-native-youtube-iframe';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useRoute} from '@react-navigation/native';

const videos = [
  {
    id: 'v1',
    title: 'Kỹ thuật lái xe',
    duration: '07:02',
    videoId: 'abPmZCZZrFA',
  },
  {
    id: 'v2',
    title: 'Kỹ thuật lái xe 2',
    duration: '08:30',
    videoId: 'abPmZCZZrFA',
  },
];

const HEIGHT_FRAME = 210;

const LessonScreen = () => {
  const route = useRoute();
  const params = route.params;
  const id = params?.id || 'a1';

  const [currentVideoId, setCurrentVideoId] = useState('mXCPVp_t0FE');
  const [playing, setPlaying] = useState(true);
  const [isReady, setIsReady] = useState(false);
  const playerRef = useRef(null);

  useEffect(() => {
    switch (id) {
      case 'a1':
        setCurrentVideoId('mXCPVp_t0FE');
        break;
      case 'a2':
        setCurrentVideoId('5RNyFOv_rgM');
        break;
      case 'b_duong_truong':
        setCurrentVideoId('alt5BLoji4A');
        break;
      case 'b_sa_hinh':
        setCurrentVideoId('48-AHYCT7yg');
        break;
      default:
        break;
    }
  }, []);
  
  // Toggle play/pause
  const togglePlaying = useCallback(() => {
    setPlaying(prev => !prev);
  }, []);

  return (
    <View style={styles.container}>
      {/* YouTube Player */}
      <View style={styles.playerBox}>
        {!isReady && (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color="#999" />
          </View>
        )}
        <YoutubePlayer
          ref={playerRef}
          height={HEIGHT_FRAME}
          play={playing}
          videoId={currentVideoId}
          initialPlayerParams={{
            // controls: false, // 0 = ẩn hết nút điều khiển YouTube
            modestbranding: false, // Ẩn logo YouTube
            showinfo: 0, // Ẩn thông tin video
            rel: false, // Không hiện video liên quan
            loop: false, // Không lặp lại video
            // fs: 0, // Ẩn nút fullscreen
            showClosedCaptions: false,
            playerLang: 'vi',
          }}
          onReady={() => setIsReady(true)}
        />
        {/* Controls with dynamic icon */}
        <View style={styles.controls}>
          <TouchableOpacity
            onPress={() => {
              playerRef.current?.getCurrentTime().then(currentTime => {
                playerRef.current?.seekTo(currentTime - 10, true);
              });
            }}>
            <Ionicons
              name="play-back"
              size={28}
              color="#000"
              style={styles.controlIcon}
            />
          </TouchableOpacity>
          <TouchableOpacity onPress={togglePlaying}>
            <Ionicons
              name={playing ? 'pause' : 'play'}
              size={28}
              color="#000"
              style={styles.controlIcon}
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              playerRef.current?.getCurrentTime().then(currentTime => {
                playerRef.current?.seekTo(currentTime + 10, true);
              });
            }}>
            <Ionicons
              name="play-forward"
              size={28}
              color="#000"
              style={styles.controlIcon}
            />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default LessonScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  playerBox: {
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 16,
    elevation: 3,
    position: 'relative',
  },
  loadingBox: {
    position: 'absolute',
    zIndex: 2,
    height: HEIGHT_FRAME,
    width: '100%',
    backgroundColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    padding: 10,
    backgroundColor: '#fff',
  },
  controlIcon: {
    marginHorizontal: 10,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000', // nền tối khi loading
    zIndex: 2,
  },
});
