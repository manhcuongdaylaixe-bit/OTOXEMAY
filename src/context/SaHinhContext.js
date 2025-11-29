import React, {createContext, useContext, useReducer, useCallback, useRef, useEffect} from 'react';
import {INITIAL_SCORE, PASS_SCORE, TIMER_TYPE} from '@data/saHinhConfig';

const initialState = {
  isTestStarted: false,
  isPaused: false,
  
  exercises: [],
  currentExercise: null,
  completedExercises: [],
  
  score: INITIAL_SCORE,
  errors: [],
  
  exerciseTimeRemaining: 0,
  totalTimeRemaining: 0,
  
  isDisqualified: false,
  disqualifyReason: null,
  
  testResult: null,
};

const ACTIONS = {
  START_TEST: 'START_TEST',
  START_EXERCISE: 'START_EXERCISE',
  ADD_ERROR: 'ADD_ERROR',
  COMPLETE_EXERCISE: 'COMPLETE_EXERCISE',
  UPDATE_TIMER: 'UPDATE_TIMER',
  PAUSE: 'PAUSE',
  RESUME: 'RESUME',
  DISQUALIFY: 'DISQUALIFY',
  END_TEST: 'END_TEST',
  RESET: 'RESET',
};

function saHinhReducer(state, action) {
  switch (action.type) {
    case ACTIONS.START_TEST:
      return {
        ...initialState,
        isTestStarted: true,
        exercises: action.payload.exercises,
        totalTimeRemaining: action.payload.totalTime,
      };

    case ACTIONS.START_EXERCISE: {
      const {exercise} = action.payload;
      return {
        ...state,
        currentExercise: exercise,
        exerciseTimeRemaining: exercise.duration,
      };
    }

    case ACTIONS.ADD_ERROR: {
      const {error, exerciseId} = action.payload;
      const newError = {
        error,
        exerciseId,
        timestamp: Date.now(),
      };

      if (error.disqualify) {
        return {
          ...state,
          errors: [...state.errors, newError],
          isDisqualified: true,
          disqualifyReason: error.name,
          testResult: {
            score: 0,
            errors: [...state.errors, newError],
            isDisqualified: true,
            disqualifyReason: error.name,
            completedExercises: state.completedExercises,
          },
        };
      }

      const newScore = Math.max(0, state.score + error.points);
      
      return {
        ...state,
        score: newScore,
        errors: [...state.errors, newError],
      };
    }

    case ACTIONS.COMPLETE_EXERCISE: {
      const {isLast, overtimePenalty} = action.payload;
      const exerciseResult = {
        exerciseId: state.currentExercise?.id,
        timeRemaining: state.exerciseTimeRemaining,
        overtimePenalty: overtimePenalty || 0,
      };
      
      const newScore = Math.max(0, state.score + (overtimePenalty || 0));
      const newCompletedExercises = [...state.completedExercises, exerciseResult];

      if (isLast) {
        const finalScore = newScore;
        const passed = finalScore >= PASS_SCORE;
        return {
          ...state,
          score: finalScore,
          completedExercises: newCompletedExercises,
          currentExercise: null,
          testResult: {
            score: finalScore,
            errors: state.errors,
            isDisqualified: false,
            disqualifyReason: null,
            completedExercises: newCompletedExercises,
            passed,
          },
        };
      }

      return {
        ...state,
        score: newScore,
        completedExercises: newCompletedExercises,
        currentExercise: null,
      };
    }

    case ACTIONS.UPDATE_TIMER:
      return {
        ...state,
        exerciseTimeRemaining: action.payload.exerciseTime,
        totalTimeRemaining: action.payload.totalTime,
      };

    case ACTIONS.PAUSE:
      return {
        ...state,
        isPaused: true,
      };

    case ACTIONS.RESUME:
      return {
        ...state,
        isPaused: false,
      };

    case ACTIONS.DISQUALIFY:
      return {
        ...state,
        isDisqualified: true,
        disqualifyReason: action.payload.reason,
        testResult: {
          score: 0,
          errors: state.errors,
          isDisqualified: true,
          disqualifyReason: action.payload.reason,
          completedExercises: state.completedExercises,
        },
      };

    case ACTIONS.END_TEST: {
      const passed = state.score >= PASS_SCORE && !state.isDisqualified;
      return {
        ...state,
        testResult: {
          score: state.isDisqualified ? 0 : state.score,
          errors: state.errors,
          isDisqualified: state.isDisqualified,
          disqualifyReason: state.disqualifyReason,
          completedExercises: state.completedExercises,
          passed,
        },
      };
    }

    case ACTIONS.RESET:
      return initialState;

    default:
      return state;
  }
}

const SaHinhContext = createContext(null);

export function SaHinhProvider({children}) {
  const [state, dispatch] = useReducer(saHinhReducer, initialState);
  const totalTimerRef = useRef(null);
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    return () => {
      if (totalTimerRef.current) clearInterval(totalTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (totalTimerRef.current) clearInterval(totalTimerRef.current);

    if (!state.isTestStarted || state.isPaused || state.isDisqualified || state.testResult) {
      return;
    }

    const timerInterval = setInterval(() => {
      const current = stateRef.current;
      if (current.isPaused || current.isDisqualified || current.testResult) {
        return;
      }

      const newExerciseTime = Math.max(0, current.exerciseTimeRemaining - 1);
      const newTotalTime = Math.max(0, current.totalTimeRemaining - 1);

      if (newTotalTime <= 0 && current.totalTimeRemaining > 0) {
        dispatch({
          type: ACTIONS.DISQUALIFY,
          payload: {reason: 'Hết tổng thời gian quy định'},
        });
        return;
      }

      if (newExerciseTime <= 0 && current.exerciseTimeRemaining > 0) {
        const exercise = current.currentExercise;
        if (exercise?.timerType === TIMER_TYPE.STRICT) {
          dispatch({
            type: ACTIONS.DISQUALIFY,
            payload: {reason: `Hết thời gian bài ${exercise.id}: ${exercise.name}`},
          });
          return;
        }
      }

      dispatch({
        type: ACTIONS.UPDATE_TIMER,
        payload: {
          exerciseTime: newExerciseTime,
          totalTime: newTotalTime,
        },
      });
    }, 1000);

    totalTimerRef.current = timerInterval;

    return () => {
      if (timerInterval) clearInterval(timerInterval);
    };
  }, [state.isTestStarted, state.isPaused, state.isDisqualified, state.testResult, state.currentExercise?.id]);

  const startTest = useCallback((exercises, totalTime) => {
    dispatch({
      type: ACTIONS.START_TEST,
      payload: {exercises, totalTime},
    });
  }, []);

  const startExercise = useCallback((exercise) => {
    dispatch({
      type: ACTIONS.START_EXERCISE,
      payload: {exercise},
    });
  }, []);

  const addError = useCallback((error, exerciseId) => {
    dispatch({
      type: ACTIONS.ADD_ERROR,
      payload: {error, exerciseId},
    });
  }, []);

  const completeExercise = useCallback((isLast = false) => {
    const current = stateRef.current;
    const exercise = current.currentExercise;
    let overtimePenalty = 0;

    if (exercise && exercise.timerType === TIMER_TYPE.PENALTY && current.exerciseTimeRemaining <= 0) {
      const overtime = Math.abs(current.exerciseTimeRemaining);
      const penalties = exercise.penalties || [];
      
      for (const penalty of penalties) {
        if (overtime >= penalty.seconds) {
          overtimePenalty = penalty.points;
        }
      }
    }

    dispatch({
      type: ACTIONS.COMPLETE_EXERCISE,
      payload: {isLast, overtimePenalty},
    });
  }, []);

  const pauseTest = useCallback(() => {
    dispatch({type: ACTIONS.PAUSE});
  }, []);

  const resumeTest = useCallback(() => {
    dispatch({type: ACTIONS.RESUME});
  }, []);

  const endTest = useCallback(() => {
    dispatch({type: ACTIONS.END_TEST});
  }, []);

  const resetTest = useCallback(() => {
    dispatch({type: ACTIONS.RESET});
  }, []);

  const value = {
    state,
    startTest,
    startExercise,
    addError,
    completeExercise,
    pauseTest,
    resumeTest,
    endTest,
    resetTest,
  };

  return (
    <SaHinhContext.Provider value={value}>
      {children}
    </SaHinhContext.Provider>
  );
}

export function useSaHinh() {
  const context = useContext(SaHinhContext);
  if (!context) {
    throw new Error('useSaHinh must be used within SaHinhProvider');
  }
  return context;
}

export default SaHinhContext;
