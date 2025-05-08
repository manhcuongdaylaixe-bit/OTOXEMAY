import React, {useRef, useState} from 'react';
import {View, Text, FlatList, TouchableOpacity, StyleSheet} from 'react-native';
import YoutubePlayer from 'react-native-youtube-iframe';
import Ionicons from 'react-native-vector-icons/Ionicons';

const videos = [
  {
    id: 'v1',
    title: 'What is C Programming',
    duration: '07:02',
    videoId: 'MKKmKfeR5-s',
  },
  {
    id: 'v2',
    title: 'Data Types in C',
    duration: '08:30',
    videoId: 'ANf6kQM9XqI',
  },
];

const LessonScreen = () => {
  const [currentVideoId, setCurrentVideoId] = useState(videos[0].videoId);
  const playerRef = useRef(null);

  return (
    <View style={styles.container}>
      {/* YouTube Player */}
      <View style={styles.playerBox}>
        <YoutubePlayer
          ref={playerRef}
          height={200}
          play={true}
          videoId={currentVideoId}
        />
        {/* Fake Controls */}
        <View style={styles.controls}>
          <Ionicons
            name="play"
            size={24}
            color="#000"
            style={styles.controlIcon}
          />
          <Ionicons
            name="pause"
            size={24}
            color="#000"
            style={styles.controlIcon}
          />
          <Ionicons
            name="play-forward"
            size={24}
            color="#000"
            style={styles.controlIcon}
          />
        </View>
      </View>

      {/* Video List */}
      <Text style={styles.heading}>All Videos</Text>
      <FlatList
        data={videos}
        keyExtractor={item => item.id}
        renderItem={({item}) => (
          <TouchableOpacity
            style={styles.videoItem}
            onPress={() => setCurrentVideoId(item.videoId)}>
            <View>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.desc}>Lorem Ipsum is simply dummy...</Text>
            </View>
            <Text style={styles.duration}>{item.duration}</Text>
          </TouchableOpacity>
        )}
      />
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
  heading: {
    fontSize: 18,
    fontWeight: '600',
    marginVertical: 8,
  },
  videoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    elevation: 1,
  },
  title: {
    fontWeight: '600',
    fontSize: 14,
  },
  desc: {
    color: '#666',
    fontSize: 12,
  },
  duration: {
    fontSize: 12,
    alignSelf: 'center',
    color: '#333',
  },
});
