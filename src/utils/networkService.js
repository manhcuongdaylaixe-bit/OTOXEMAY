import NetInfo from '@react-native-community/netinfo';

class NetworkService {
  static instance = null;
  listeners = [];
  isConnected = true;
  networkModalCallback = null;
  silentMode = false; // Khi true, không show modal

  static getInstance() {
    if (!NetworkService.instance) {
      NetworkService.instance = new NetworkService();
    }
    return NetworkService.instance;
  }

  init() {
    // Subscribe to network state updates
    NetInfo.addEventListener(state => {
      this.isConnected = state.isConnected && state.isInternetReachable !== false;
      this.notifyListeners(this.isConnected);
    });
  }

  /**
   * Set callback để show modal khi mất mạng
   * @param {Function} callback - Function để show/hide modal
   */
  setNetworkModalCallback(callback) {
    this.networkModalCallback = callback;
  }

  /**
   * Enable/disable silent mode
   * Khi silent mode = true, network errors sẽ không show modal
   */
  setSilentMode(silent) {
    this.silentMode = silent;
  }

  /**
   * Check network trước khi call API
   * @param {boolean} showModal - Có show modal không (default: true)
   * @returns {Promise<boolean>} - true nếu có mạng, false nếu mất mạng
   */
  async checkNetwork(showModal = true) {
    try {
      const state = await NetInfo.fetch();
      const connected = state.isConnected && state.isInternetReachable !== false;
      
      if (!connected && showModal && !this.silentMode && this.networkModalCallback) {
        this.networkModalCallback(true); // Show modal
      }
      
      return connected;
    } catch (error) {
      console.error('Network check error:', error);
      return false;
    }
  }

  /**
   * Check network và throw error nếu không có mạng
   * Dùng trong axios interceptor
   * @param {boolean} showModal - Có show modal không (default: true)
   */
  async requireNetwork(showModal = true) {
    const hasNetwork = await this.checkNetwork(showModal);
    if (!hasNetwork) {
      const error = new Error('Không có kết nối mạng');
      error.isNetworkError = true;
      error.code = 'NO_NETWORK';
      throw error;
    }
    return true;
  }

  /**
   * Get current network status (sync)
   */
  getConnectionStatus() {
    return this.isConnected;
  }

  /**
   * Add listener for network changes
   */
  addListener(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  notifyListeners(isConnected) {
    this.listeners.forEach(listener => listener(isConnected));
  }

  /**
   * Hide network modal
   */
  hideNetworkModal() {
    if (this.networkModalCallback) {
      this.networkModalCallback(false);
    }
  }
}

export default NetworkService.getInstance();
