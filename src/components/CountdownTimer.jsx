import React, {
  useEffect,
  useState,
  useRef,
  forwardRef,
  useImperativeHandle,
} from 'react';
import {View, Text, AppState} from 'react-native';

const CountdownTimer = forwardRef(({durationInMinutes = 5, onTimeUp}, timerRef) => {
  const durationInSeconds = durationInMinutes * 60;

  const [remainingTime, setRemainingTime] = useState(durationInSeconds);
  const deadlineRef = useRef(Date.now() + durationInSeconds * 1000);
  const appState = useRef(AppState.currentState);

  useImperativeHandle(timerRef, () => ({
    getRemainingTime: () => remainingTime,
    // isTimeUp: () => remainingTime === 0,
  }));

  useEffect(() => {
    const tick = () => {
      const now = Date.now();
      const remaining = Math.max(
        0,
        Math.floor((deadlineRef.current - now) / 1000),
      );
      setRemainingTime(remaining);
      console.log('remainingTime', remainingTime)
      if (remainingTime === 0){
        clearInterval(interval);
        onTimeUp?.();
      }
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

  return (
    <View>
      <Text style={{fontSize: 26}}>
        {minutes}:{seconds}
      </Text>
    </View>
  );
});

export default CountdownTimer;
