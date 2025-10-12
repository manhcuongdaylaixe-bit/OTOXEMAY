import {Platform} from 'react-native';

const APP_CONFIG = {
  android: {
    packageName: 'com.otoxemay',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.otoxemay',
  },
  ios: {
    bundleId: 'com.otoxemay',
    // You'll need to replace this with actual App Store ID when app is published
    appStoreId: '6747442381',
    appStoreUrl: 'https://apps.apple.com/app/id6747442381',
  },
};

export class AppRatingService {
  /**
   * Get app rating information from store
   * Returns rating data or null if not available
   */
  static async getAppRatingFromStore() {
    try {
      if (Platform.OS === 'android') {
        return await this.getAndroidRating();
      } else if (Platform.OS === 'ios') {
        return await this.getIOSRating();
      }
    } catch (error) {
      console.error('Error fetching app rating:', error);
      return null;
    }
  }

  /**
   * Get Android app rating from Google Play Store
   */
  static async getAndroidRating() {
    try {
      const packageName = APP_CONFIG.android.packageName;
      // Note: Google Play Store doesn't provide a direct API to get ratings
      // This would need to be implemented via web scraping or a backend service
      // For now, we return a placeholder
      return {
        rating: 4.5, // Placeholder - replace with actual API call
        reviewCount: 1250,
        platform: 'android',
        storeUrl: APP_CONFIG.android.playStoreUrl,
      };
    } catch (error) {
      console.error('Error fetching Android rating:', error);
      return null;
    }
  }

  /**
   * Get iOS app rating from App Store
   */
  static async getIOSRating() {
    try {
      const appId = APP_CONFIG.ios.appStoreId;
      const response = await fetch(
        `https://itunes.apple.com/lookup?id=${appId}`
      );
      const data = await response.json();

      if (data.results && data.results.length > 0) {
        const appData = data.results[0];
        return {
          rating: appData.averageUserRating || 0,
          reviewCount: appData.userRatingCount || 0,
          platform: 'ios',
          storeUrl: APP_CONFIG.ios.appStoreUrl,
          version: appData.version,
        };
      }
    } catch (error) {
      console.error('Error fetching iOS rating:', error);
      return null;
    }
  }

  /**
   * Get store URL for current platform
   */
  static getStoreUrl() {
    if (Platform.OS === 'android') {
      return APP_CONFIG.android.playStoreUrl;
    } else if (Platform.OS === 'ios') {
      return APP_CONFIG.ios.appStoreUrl;
    }
    return null;
  }

  /**
   * Format rating display text
   */
  static formatRating(rating, reviewCount) {
    if (!rating || rating === 0) {
      return 'Chưa có đánh giá';
    }

    const formattedRating = rating.toFixed(1);
    const formattedCount = reviewCount ? this.formatNumber(reviewCount) : 0;

    return `${formattedRating} ⭐ (${formattedCount} đánh giá)`;
  }

  /**
   * Format number with K, M suffix
   */
  static formatNumber(num) {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  }

  /**
   * Check if app rating should be prompted
   * Based on usage patterns, app sessions, etc.
   */
  static shouldPromptForRating() {
    // Implementation logic for when to show rating prompt
    // Could be based on:
    // - Number of app sessions
    // - Time since install
    // - Successful exam completions
    // - User engagement metrics

    // For now, return true (can be customized based on app usage)
    return true;
  }
}

export default AppRatingService;