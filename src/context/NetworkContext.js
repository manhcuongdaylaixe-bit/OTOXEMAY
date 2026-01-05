import React, {createContext, useContext, useState, useEffect, useCallback} from 'react';
import NetworkService from '@utils/networkService';
import NoNetworkModal from '@components/NoNetworkModal';

const NetworkContext = createContext({
  isConnected: true,
  checkNetwork: () => Promise.resolve(true),
});

export const NetworkProvider = ({children}) => {
  const [isConnected, setIsConnected] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [retryCallback, setRetryCallback] = useState(null);

  useEffect(() => {
    // Init network service
    NetworkService.init();
    
    // Set callback để show modal
    NetworkService.setNetworkModalCallback((show, onRetry) => {
      setShowModal(show);
      if (onRetry) {
        setRetryCallback(() => onRetry);
      }
    });

    // Listen to network changes
    const unsubscribe = NetworkService.addListener(connected => {
      setIsConnected(connected);
      // Auto hide modal khi có mạng lại
      if (connected && showModal) {
        setShowModal(false);
      }
    });

    return () => {
      unsubscribe();
    };
  }, [showModal]);

  const checkNetwork = useCallback(async () => {
    return await NetworkService.checkNetwork();
  }, []);

  const handleRetry = useCallback(() => {
    if (retryCallback) {
      retryCallback();
      setRetryCallback(null);
    }
  }, [retryCallback]);

  return (
    <NetworkContext.Provider value={{isConnected, checkNetwork}}>
      {children}
      <NoNetworkModal 
        visible={showModal} 
        onRetry={handleRetry}
      />
    </NetworkContext.Provider>
  );
};

export const useNetwork = () => {
  const context = useContext(NetworkContext);
  if (!context) {
    throw new Error('useNetwork must be used within NetworkProvider');
  }
  return context;
};

export default NetworkContext;
