import React, {useEffect, useRef, useState} from 'react';
import {AppState, Text, View} from 'react-native';

const CountdownTimer = ({
  durationInMinutes = 5,
  initialRemainingSeconds = null,
  onTimeUp,
  onTimeUpdate,
}) => {
  const durationInSeconds = durationInMinutes * 60;

  // Sử dụng thời gian còn lại từ tham số hoặc thời gian mặc định
  const startingTime =
    initialRemainingSeconds !== null ? initialRemainingSeconds : durationInSeconds;

  const [remainingTime, setRemainingTime] = useState(startingTime);
  const deadlineRef = useRef(Date.now() + startingTime * 1000);
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    const tick = () => {
      const now = Date.now();
      const remaining = Math.max(
        0,
        Math.floor((deadlineRef.current - now) / 1000),
      );
      setRemainingTime(remaining);
    };

    tick(); // Cập nhật ngay khi mount

    const interval = setInterval(tick, 1000);

    const subscription = AppState.addEventListener('change', nextAppState => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        tick(); // update khi quay lại foreground
      }
      appState.current = nextAppState;
    });

    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, []);

  const minutes = String(Math.floor(remainingTime / 60)).padStart(2, '0');
  const seconds = String(remainingTime % 60).padStart(2, '0');

  useEffect(() => {
    if (remainingTime === 0) {
      onTimeUp?.();
    }
    onTimeUpdate?.(remainingTime);
  }, [remainingTime]);

  return (
    <View>
      <Text style={{fontSize: 26, color: minutes < 1 ? 'red' : '#626262'}}>
        {minutes}:{seconds}
      </Text>
    </View>
  );
};

export default CountdownTimer;
