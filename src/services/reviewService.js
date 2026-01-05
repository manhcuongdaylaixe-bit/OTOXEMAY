/**
 * In-App Review Service
 * Handles triggering app store review prompts based on user actions
 */
import InAppReview from 'react-native-in-app-review';
import {storage} from '@storage';

// Storage keys
const STUDENT_EXAM_COUNT_KEY = 'student_exam_completed_count';
const STUDENT_APP_OPEN_COUNT_KEY = 'student_app_open_count';
const TEACHER_GRADING_COUNT_KEY = 'teacher_grading_count';
const REVIEW_SHOWN_KEY = 'review_shown_milestones';

// Milestones for showing review
const STUDENT_EXAM_MILESTONES = [1, 5]; // After 1st exam, after 5th exam
const STUDENT_APP_OPEN_MILESTONE = 3; // After 3rd app open
const TEACHER_GRADING_MILESTONES = [1, 5, 10]; // After 1st, 5th, 10th grading

/**
 * Check if review is available and show if conditions are met
 */
const showReviewIfAvailable = async () => {
  try {
    const isAvailable = InAppReview.isAvailable();
    if (isAvailable) {
      const result = await InAppReview.RequestInAppReview();
      console.log('In-app review result:', result);
      return result;
    }
    console.log('In-app review not available on this device');
    return false;
  } catch (error) {
    console.error('Error showing in-app review:', error);
    return false;
  }
};

/**
 * Get shown milestones from storage
 */
const getShownMilestones = () => {
  const data = storage.getString(REVIEW_SHOWN_KEY);
  return data ? JSON.parse(data) : {
    studentExam: [],
    studentAppOpen: false,
    teacherGrading: [],
  };
};

/**
 * Save shown milestone
 */
const saveShownMilestone = (type, value) => {
  const milestones = getShownMilestones();
  
  if (type === 'studentExam') {
    if (!milestones.studentExam.includes(value)) {
      milestones.studentExam.push(value);
    }
  } else if (type === 'studentAppOpen') {
    milestones.studentAppOpen = true;
  } else if (type === 'teacherGrading') {
    if (!milestones.teacherGrading.includes(value)) {
      milestones.teacherGrading.push(value);
    }
  }
  
  storage.set(REVIEW_SHOWN_KEY, JSON.stringify(milestones));
};

/**
 * Track student exam completion and show review if milestone reached
 */
export const trackStudentExamCompletion = async () => {
  try {
    const currentCount = storage.getNumber(STUDENT_EXAM_COUNT_KEY) || 0;
    const newCount = currentCount + 1;
    storage.set(STUDENT_EXAM_COUNT_KEY, newCount);
    
    const milestones = getShownMilestones();
    
    // Check if this count is a milestone that hasn't been shown
    if (STUDENT_EXAM_MILESTONES.includes(newCount) && 
        !milestones.studentExam.includes(newCount)) {
      console.log(`Student exam milestone reached: ${newCount}`);
      saveShownMilestone('studentExam', newCount);
      await showReviewIfAvailable();
    }
    
    return newCount;
  } catch (error) {
    console.error('Error tracking student exam:', error);
    return 0;
  }
};

/**
 * Track student app open and show review if milestone reached
 */
export const trackStudentAppOpen = async () => {
  try {
    const currentCount = storage.getNumber(STUDENT_APP_OPEN_COUNT_KEY) || 0;
    const newCount = currentCount + 1;
    storage.set(STUDENT_APP_OPEN_COUNT_KEY, newCount);
    
    const milestones = getShownMilestones();
    
    // Check if milestone reached and not shown
    if (newCount === STUDENT_APP_OPEN_MILESTONE && !milestones.studentAppOpen) {
      console.log(`Student app open milestone reached: ${newCount}`);
      saveShownMilestone('studentAppOpen', true);
      await showReviewIfAvailable();
    }
    
    return newCount;
  } catch (error) {
    console.error('Error tracking student app open:', error);
    return 0;
  }
};

/**
 * Track teacher grading completion and show review if milestone reached
 */
export const trackTeacherGradingCompletion = async () => {
  try {
    const currentCount = storage.getNumber(TEACHER_GRADING_COUNT_KEY) || 0;
    const newCount = currentCount + 1;
    storage.set(TEACHER_GRADING_COUNT_KEY, newCount);
    
    const milestones = getShownMilestones();
    
    // Check if this count is a milestone that hasn't been shown
    if (TEACHER_GRADING_MILESTONES.includes(newCount) && 
        !milestones.teacherGrading.includes(newCount)) {
      console.log(`Teacher grading milestone reached: ${newCount}`);
      saveShownMilestone('teacherGrading', newCount);
      await showReviewIfAvailable();
    }
    
    return newCount;
  } catch (error) {
    console.error('Error tracking teacher grading:', error);
    return 0;
  }
};

/**
 * Get current counts (for debugging)
 */
export const getReviewCounts = () => {
  return {
    studentExamCount: storage.getNumber(STUDENT_EXAM_COUNT_KEY) || 0,
    studentAppOpenCount: storage.getNumber(STUDENT_APP_OPEN_COUNT_KEY) || 0,
    teacherGradingCount: storage.getNumber(TEACHER_GRADING_COUNT_KEY) || 0,
    shownMilestones: getShownMilestones(),
  };
};

/**
 * Reset all review tracking (for debugging)
 */
export const resetReviewTracking = () => {
  storage.delete(STUDENT_EXAM_COUNT_KEY);
  storage.delete(STUDENT_APP_OPEN_COUNT_KEY);
  storage.delete(TEACHER_GRADING_COUNT_KEY);
  storage.delete(REVIEW_SHOWN_KEY);
};

export default {
  trackStudentExamCompletion,
  trackStudentAppOpen,
  trackTeacherGradingCompletion,
  getReviewCounts,
  resetReviewTracking,
};
