/**
 * Navigation Service
 * Deep linking và điều hướng từ notifications
 */

import {NavigationTarget, DeepLinkParams} from '../models/notification';

// Navigation reference (sẽ được set từ App.tsx)
let navigationRef: any = null;

export class NavigationService {
  private static instance: NavigationService;

  private constructor() {}

  static getInstance(): NavigationService {
    if (!NavigationService.instance) {
      NavigationService.instance = new NavigationService();
    }
    return NavigationService.instance;
  }

  /**
   * Set navigation reference từ NavigationContainer
   */
  setNavigationRef(ref: any): void {
    navigationRef = ref;
    console.log('[Navigation] ✓ Navigation ref set');
  }

  /**
   * Navigate to screen
   */
  navigate(screen: string, params?: Record<string, any>): void {
    if (!navigationRef) {
      console.error('[Navigation] Navigation ref not set');
      return;
    }

    try {
      console.log(`[Navigation] Navigating to: ${screen}`, params);
      navigationRef.navigate(screen, params);
    } catch (error) {
      console.error('[Navigation] Navigation failed:', error);
    }
  }

  /**
   * Map NavigationTarget to screen name & params
   */
  getScreenMapping(
    target: NavigationTarget,
    deepLinkParams?: DeepLinkParams,
  ): {screen: string; params?: Record<string, any>} {
    const mapping: Record<
      NavigationTarget,
      {screen: string; params?: Record<string, any>}
    > = {
      Home: {
        screen: 'StudentTabs',
        params: {screen: 'HomeScreen'},
      },
      PracticeSelect: {
        screen: 'StudyScreen',
      },
      ExamScreen: {
        screen: 'ExamScreen',
        params: deepLinkParams?.params,
      },
      HardQuestions: {
        screen: 'HardScreen',
      },
      Booking: {
        screen: 'ScheduleBookScreen',
        params: deepLinkParams?.params,
      },
      CourseDetail: {
        screen: 'LessonScreen',
        params: deepLinkParams?.params,
      },
      Settings: {
        screen: 'StudentTabs',
        params: {screen: 'SettingsScreen'},
      },
    };

    return mapping[target] || {screen: 'StudentTabs'};
  }

  /**
   * Navigate from notification
   */
  navigateFromNotification(
    target: NavigationTarget,
    deepLinkParams?: DeepLinkParams,
  ): void {
    const {screen, params} = this.getScreenMapping(target, deepLinkParams);
    this.navigate(screen, params);
  }

  /**
   * Go back
   */
  goBack(): void {
    if (navigationRef) {
      navigationRef.goBack();
    }
  }

  /**
   * Reset navigation
   */
  reset(routeName: string, params?: Record<string, any>): void {
    if (navigationRef) {
      navigationRef.reset({
        index: 0,
        routes: [{name: routeName, params}],
      });
    }
  }

  /**
   * Check if navigation is ready
   */
  isReady(): boolean {
    return navigationRef !== null;
  }
}
